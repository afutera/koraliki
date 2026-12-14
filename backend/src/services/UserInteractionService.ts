import { Model, Types } from "mongoose"
import { type UserType } from "@schemas/User.js"
import { PatternTypeInternal } from "@schemas/Pattern.js"
import { Rating } from "@schemas/Rating.js"

export default class UserInteractionService{

    userModel: Model<UserType>
    patternModel: Model<PatternTypeInternal>
    ratingModel?: Model<Rating>

    constructor(userModel: Model<UserType>, patternModel: Model<PatternTypeInternal>, ratingModel?: Model<Rating>){
        this.userModel=userModel
        this.patternModel=patternModel
        this.ratingModel = ratingModel
    }

    async addToFavourites(patternId: Types.ObjectId|string, userId: Types.ObjectId|string){
        if(typeof(userId)=="string") userId=new Types.ObjectId(userId)
        const user = await this.userModel.findById(userId)
        if(user===null) return {msg:"Brak użytkownika",errorType:404}
        if(typeof(patternId)=="string") patternId=new Types.ObjectId(patternId)
        if(!(await this.patternModel.exists({_id:patternId, isPublic:true}))) 
            return {msg:"Brak wzoru",errorType:404}
        const alreadyExists=user.favouritePatterns.find(x=>x.equals(patternId))
        if(alreadyExists!==undefined) return {msg:"Wzór już jest w ulubionych",errorType:400}
        user.favouritePatterns.push(patternId)
        await user.save()
    }
    async removeFromFavourites(patternId: Types.ObjectId|string, userId: Types.ObjectId|string){
        if(typeof(userId)=="string") userId=new Types.ObjectId(userId)
        const user = await this.userModel.findById(userId)
        if(user===null) return {msg:"Brak użytkownika",errorType:404}
        const index=user.favouritePatterns.findIndex(x=>x.equals(patternId))
        if(index===-1) return {msg:"Brak wzoru w ulubionych",errorType:400}
        user.favouritePatterns.splice(index,1)
        await user.save()
    }
    async rate(patternId: Types.ObjectId|string, userId: Types.ObjectId|string, rating: number){
        if(rating<0 && rating>5) return {msg:"Dozwolone oceny 0-5",errorType:400}
        if(this.ratingModel===undefined) return {msg:"Nie dostarczono ocen",errorType:500}
        if(typeof(userId)=="string") userId=new Types.ObjectId(userId)
        if(!(await this.userModel.exists({_id:userId}))) return {msg:"Brak użytkownika",errorType:404}
        if(typeof(patternId)=="string") patternId=new Types.ObjectId(patternId)
        const pattern = await this.patternModel.findById(patternId)
        if(pattern==null) return {msg:"Brak wzoru",errorType:404}
        let ratingDoc = await this.ratingModel.findOne({userId, patternId})
        if(ratingDoc==null){
            ratingDoc= new this.ratingModel()
            ratingDoc.userId=userId
            ratingDoc.patternId=patternId
            ratingDoc.rating=0
            pattern.ratingsCount++
        }
        pattern.ratingsSum+=rating-ratingDoc.rating
        ratingDoc.rating=rating
        await pattern.save()
        await ratingDoc.save()
        return (pattern.ratingsSum/pattern.ratingsCount).toFixed(1)
    }
}