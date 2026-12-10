import { Model, Types } from "mongoose"
import { type PublicUserType, type UserType } from "@schemas/User.js"
import type PatternsService from "./PatternService.ts"
import {type PatternsList} from "./PatternService.ts"

interface UserProfile {
    user: PublicUserType,
    authorOf: PatternsList,
    favouritePatterns: PatternsList,
    patternCount: number
}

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

}