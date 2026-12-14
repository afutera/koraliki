import bcrypt from "bcrypt"
import {type UserType } from "@schemas/User.js"
import { Model, Types } from "mongoose"
import { type JwtDecorator } from "@fastify/jwt"
import {type RegisterRequest, type LoginRequest, type SharedJwtUser} from "@shared/interfaces/user.js"

interface AuthUserInfo extends SharedJwtUser<Types.ObjectId|string> {}


class AuthService{
    model: Model<UserType>
    jwt: JwtDecorator
    constructor(users: Model<UserType>, jwt: JwtDecorator){
        this.model=users
        this.jwt=jwt
    }
    //jedna funkcja do haszowania do użycia tutaj i w seed.ts
    static async hashPassword(pass: string){
        return await bcrypt.hash(pass, parseInt(process.env.SALT_ROUNDS ?? "10"))
    }
    async verifyHash(plaintext: string, hash: string){
        return await bcrypt.compare(plaintext,hash)
    }
    encodeJwt(user:UserType){
        const payload={_id:user._id,username:user.username,isAdmin:user.isAdmin,isMainAdmin:user.isMainAdmin??false}
        return this.jwt.sign(payload,{expiresIn:"180s"})
    }

    async GetUserFromToken(jwtToken: string): Promise<AuthUserInfo|Error>{
        try{
            const decoded=this.jwt.verify<string|AuthUserInfo>(jwtToken);
            if(typeof(decoded)==="string") return new Error(decoded)
            decoded._id=new Types.ObjectId(decoded._id)
            const found=await this.model.findById(decoded._id,{_id:1, username: 1, isAdmin: 1, isMainAdmin:1})
            if(found===null) return new Error("Nie znaleziono użytkownika");
            return {_id: found._id, username: found.username, isAdmin: found.isAdmin, isMainAdmin: found.isMainAdmin===undefined ? false:found.isMainAdmin};
        }catch(e){
            if(Error.isError(e)) return e
            return new Error("Nieznany błąd walidacji")
        }

    }
    async register(request: RegisterRequest): Promise<string|{field:string,message:string}>{
        if(request.password!==request.repeatPassword) return {field:"password",message:"Hasła są różne"}
        const sameEmail = await this.model.exists({email: request.email})
        if(sameEmail!==null) return {field:"email",message:"Już istnieje konto z podanym adresem"}
        const sameName = await this.model.exists({username: request.username})
        if(sameName!==null) return {field:"username",message:"Już istnieje konto z podaną nazwą użytkownika"}
        const hashed= await AuthService.hashPassword(request.password)
        let user = new this.model()
        user.email=request.email
        user.username=request.username
        user.password=hashed
        user.createdAt = new Date()
        user.isAdmin=false
        user.description=" "
        user = await user.save()
        return this.encodeJwt(user)
    }
    async login(request: LoginRequest){
        const user = await this.model.findOne({email: request.email})
        if(user==null) return false
        if(!(await this.verifyHash(request.password,user.password))) return false
        return this.encodeJwt(user)
    }
    async setIsAdmin(editedUserId:Types.ObjectId|string, isAdmin:boolean, editingUserId: Types.ObjectId|string)
    :Promise<{code:number,message:string}|undefined>
    {
        if(typeof(editedUserId)=="string") editedUserId=new Types.ObjectId(editedUserId);
        if(editedUserId.equals(editingUserId)) 
            return {code:400, message:"Użytkownik nie może zmieniać własnych uprawnień"}
        const editedUser = await this.model.findById(editedUserId)
        if(editedUser==null) return {code:404, message:"Edytowany użytkownik nie istnieje"}
        if(typeof(editingUserId)=="string") editingUserId=new Types.ObjectId(editingUserId);
        const editingUser = await this.model.findById(editingUserId)
        if(editingUser==null) return {code:404, message:"Edytujący użytkownik nie istnieje"}
        if(isAdmin){
            if(!editingUser.isAdmin) 
                return {code:403, message:"Brak uprawnień do nadawania administratora"}
        }
        else{
            if(!editingUser.isMainAdmin) 
                return {code:403, message:"Brak uprawnień do odbierania administratora"}
            if(editedUser.isMainAdmin) 
                return {code:400, message:"Nie można odebrać uprawnień administratora głównemu administratorowi"}
        }
        editedUser.isAdmin=isAdmin
        await editedUser.save();
    }
    async ChangePassword(userId:Types.ObjectId|string, req:{oldPassword:string,newPassword:string, newPassword2:string}){
        if(req.newPassword!==req.newPassword2) return {code:400, message:"Hasła nie są równe"}
        if(typeof(userId)=="string") userId=new Types.ObjectId(userId)
        const user=await this.model.findById(userId)
        if(user===null) return {code:404, message:"Nie znaleziono użytkownika"}
        if(!(await this.verifyHash(req.oldPassword,user.password))) return {code:401, message:"Błędne hasło"}
        user.password=await AuthService.hashPassword(req.newPassword)
        await user.save()
    }
}

export default AuthService
export {type AuthUserInfo}