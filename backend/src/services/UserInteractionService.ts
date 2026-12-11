import { Model, Types } from "mongoose"
import { type PublicUserType, type UserType } from "@schemas/User.js"
import { PatternTypeInternal } from "@schemas/Pattern.js"
import type PatternsService from "./PatternService.ts"
import {type PatternsList} from "./PatternService.ts"

interface UserProfile {
    user: PublicUserType,
    authorOf: PatternsList,
    favouritePatterns: PatternsList,
    patternCount: number
}

export default class UserInteractionService{

    userModel: Model<UserType>
    patternModel: Model<PatternTypeInternal>

    constructor(userModel: Model<UserType>, patternModel: Model<PatternTypeInternal>){
        this.userModel=userModel
        this.patternModel=patternModel
    }

    async addToFavourites(patternId: Types.ObjectId|string, userId: Types.ObjectId|string|undefined){
        if(typeof(userId)=="string") userId=new Types.ObjectId(userId)
        const user = await this.userModel.findById(userId)
        if(user===null) return {msg:"Brak użytkownika",errorType:404}
        if(typeof(patternId)=="string") patternId=new Types.ObjectId(patternId)
        if(!(await this.patternExists(patternId))) return {msg:"Brak wzoru",errorType:404}
        const alreadyExists=user.favouritePatterns.find(x=>x.equals(patternId))
        if(alreadyExists!==undefined) return {msg:"Wzór już jest w ulubionych",errorType:400}
        user.favouritePatterns.push(patternId)
        await user.save()
    }
    async removeFromFavourites(patternId: Types.ObjectId|string, userId: Types.ObjectId|string|undefined){
        if(typeof(userId)=="string") userId=new Types.ObjectId(userId)
        const user = await this.userModel.findById(userId)
        if(user===null) return {msg:"Brak użytkownika",errorType:404}
        const index=user.favouritePatterns.findIndex(x=>x.equals(patternId))
        if(index===-1) return {msg:"Brak wzoru w ulubionych",errorType:400}
        user.favouritePatterns.splice(index,1)
        await user.save()
    }
    private patternExists(id: Types.ObjectId){
        return this.patternModel.exists({_id:id})
    }
}