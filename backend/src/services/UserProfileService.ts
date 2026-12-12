import { Model, Types } from "mongoose"
import { type PublicUserType, type UserType } from "@schemas/User.js"
import type PatternsService from "./PatternService.ts"
import {type PatternsList} from "./PatternService.ts"
import { UserList, UserListElem } from "@shared/interfaces/user.js"

interface UserProfile {
    user: PublicUserType,
    authorOf: PatternsList,
    favouritePatterns: PatternsList,
    patternCount: number
}
interface UserListBackend extends UserList<Types.ObjectId>{}
const USERS_PER_PAGE=10
export default class UserProfileService{

    model: Model<UserType>
    helpPatternService?: PatternsService = undefined

    constructor(model: Model<UserType>){
        this.model=model
    }
    setHelpPatternService(service: PatternsService){
        service.setUserModel(this.model)
        this.helpPatternService = service
    }

    async getUserForView(id: Types.ObjectId|string, currentUser: Types.ObjectId|string|undefined): Promise<UserProfile|undefined>{
        if(this.helpPatternService===undefined) throw new Error("Nie dostarczono dostępu do wzorów")
        if(typeof id ==="string") id=new Types.ObjectId(id)
        if(typeof currentUser ==="string") currentUser=new Types.ObjectId(currentUser)
        const user = await this.model.findById(id)
        if(user===null) return undefined
        const profile = {_id: user._id, username: user.username, description: user.description, createdAt: user.createdAt}
        const authorOf = await this.helpPatternService.GetProfilePatterns(id,currentUser,1,{})
        const favouritePatterns = await this.helpPatternService.GetFavouritePatterns(id, currentUser, 1, {})
        const patternCount = await this.helpPatternService.CountPatterns(id);
        if(typeof(favouritePatterns)==="number"){
            if(favouritePatterns==500) throw new Error("Odłączono dostęp do uzytkownika")
            if(favouritePatterns==404) throw new Error("Użytkownika usunięto w trakcie")
            throw new Error("Nieznany błąd serwera")
        }
        return {user: profile, authorOf, favouritePatterns, patternCount}
    }
    async getAllAdmins(): Promise<UserListElem<Types.ObjectId>[]>{
        return await this.model.find({isAdmin:true},{_id:1, username:1}).lean()
    }
    async getNonAdmins(page?:number, name?:string):Promise<UserListBackend>{
        if(page===undefined) page=1
        const filter: any= {isAdmin:false}
        if(name!==undefined) filter.username={"$regex":new RegExp(name,"i")}
        const pageCount=Math.ceil(await this.model.countDocuments(filter)/USERS_PER_PAGE)
        if(pageCount==0) return{pageNo:0, pageCount: 0, users:[]}
        else if(pageCount<page) page=pageCount
        const users=await this.model.find(filter,{_id:1, username:1},{skip:USERS_PER_PAGE*(page-1), limit:USERS_PER_PAGE})
        return {pageNo:page, pageCount, users}
    }
    async updateUser(userId: Types.ObjectId|string,username:string,description:string){
        if(typeof userId ==="string") userId=new Types.ObjectId(userId)
        const user = await this.model.findById(userId)
        if(user===null) return false
        user.username=username
        user.description=description
        await user.save()
        return true
    }
    async getForEdit(userId: Types.ObjectId|string){
        if(typeof userId ==="string") userId=new Types.ObjectId(userId)
        return await this.model.findById(userId, {_id:1, username:1, description:1})
    }

}