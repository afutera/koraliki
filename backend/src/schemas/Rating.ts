import {Schema, Types} from "mongoose"

export interface Rating{
    _id: Types.ObjectId,
    userId: Types.ObjectId,
    patternId: Types.ObjectId,
    rating: number
}

export const ratingSchema=new Schema({
    userId: {type: Schema.Types.ObjectId, required: true, ref: 'users'},
    patternId: {type: Schema.Types.ObjectId, required: true, ref: 'users'},
    rating: {type:Schema.Types.Double}
})