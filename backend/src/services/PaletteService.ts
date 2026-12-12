import {ObjectId} from "mongodb"
import { Model} from "mongoose"
import { type PaletteType, type PaletteColorType, type ColorWithPalette } from "@schemas/Palette.js"
import { type PatternColorType } from "@schemas/Pattern.js"
import { PalettesRequest } from "@schemas/RequestSchemas.js"


class PaletteService{
    model: Model<PaletteType>
    constructor(palettes: Model<PaletteType>){
        this.model=palettes
    }
    async GetPaletteNames(){
        return await this.model.find({},{_id: 1, name: 1})
    }
    async GetShortColorsFormPalette(id: ObjectId | string) : Promise<Array<PaletteColorType>>{
        if(typeof id==="string"){
            id=new ObjectId(id)
        }
        const now=new Date()
        let palette= await this.model.aggregate([{"$match":{_id:id}},{"$project":{colors:1}}]).unwind("colors")
        .match({"$and":[{"$or":[{"colors.fromTime":{"$exists":false}},{"colors.fromTime":{"$lte":now}}]},{"$or":[{"colors.toTime":{"$exists":false}},{"colors.toTime":{"$gte":now}}]}]})
        .project({"colors.fromTime":0,"colors.toTime":0}).exec()
        if(palette===null) return new Array<PaletteColorType>()
        return palette.map(x=>x.colors)
    }
    static Color2ShortColor (c: PaletteColorType, index: number):PatternColorType {
        return {
            idInPalettes: c._id!,
            name: c.name,
            rgb: c.rgb,
            needsBorder: c.needsBorder,
            index
        }
    }
    async CheckIfColorExists(id: ObjectId | string): Promise<boolean>{
        const found = await this.model.findOne({colors:{"$elemMatch":{_id:id}}})
        return !(found===null)
    }
    async getFirstFew(id: ObjectId | string, amt: number): Promise<PatternColorType[]>{
        const now=new Date()
        if(typeof id==="string"){
            id=new ObjectId(id)
        }
        const res = await this.model.aggregate([{"$match":{_id:id}},{"$project":{colors:1}}]).unwind("colors")
        .match({"$and":[{"$or":[{"colors.fromTime":{"$exists":false}},{"colors.fromTime":{"$lte":now}}]},{"$or":[{"colors.toTime":{"$exists":false}},{"colors.toTime":{"$gte":now}}]}]})
        .limit(amt).project({"colors.fromTime":0,"colors.toTime":0}).exec()
        return res.map((x,index)=>{const {_id, ...c} = x.colors; return {...c, idInPalettes: _id, index}})
    }
    async getColorDataWithPalette(id: ObjectId | string): Promise<ColorWithPalette|undefined>{
        if(typeof id==="string"){
            id=new ObjectId(id)
        }
        let res= await this.model.aggregate<ColorWithPalette>().match({"colors._id":id}).unwind("colors").match({"colors._id":id}).limit(1).exec()
        if(res.length>0) return res[0]
    }
    async getPalettesWithFirstColors(name?: string):Promise<PaletteType[]>{
        const filter= name===undefined ? {}:{name:{"$regex":new RegExp(name,"i")}}
        return await this.model.find(filter,{colors:{"$slice":5}})
    }
    async getPaletteForEdit(id:string|ObjectId){
        return await this.model.findById(id)
    }
    async addPalette(palette: PaletteType):Promise<true|{field:string,message:string}>{
        const pal2= new this.model()
        pal2.name=palette.name
        for(let x=0; x<palette.colors.length;x++){
            if(palette.colors[x]._id!==undefined) return {message:`Dodawany kolor ${palette.colors[x].name} nie jest nowy`,field:x.toString()}
            const datevalid=this.validateDates(palette.colors[x])
            if(Error.isError(datevalid)) return {field:x.toString(), message:datevalid.message}
        }
        pal2.colors=palette.colors.map(c=>({name:c.name, rgb:c.rgb, needsBorder: c.needsBorder,fromTime: c.fromTime, toTime:c.toTime}))
        await pal2.save()
        return true
    }
    async updatePalette(id: ObjectId|string, palette: PaletteType):Promise<true|{field:string,message:string}|Error>{
        if(typeof(id)=="string") id=new ObjectId(id)
        const edited = await this.model.findById(id)
        if(edited===null) return new Error("Nie znaleziono palety")
        edited.name=palette.name
        for(let x=0; x<palette.colors.length;x++){
            const datevalid=this.validateDates(palette.colors[x])
            if(Error.isError(datevalid)) return {field:x.toString(), message:datevalid.message}
            if(palette.colors[x]._id!==undefined && edited.colors.findIndex(y=>y._id?.equals(palette.colors[x]._id))==-1) 
                return {message:`Dodawany kolor ${palette.colors[x].name} nie jest nowy ani nie należy do palety`,field:x.toString()}
        }
        edited.colors=palette.colors.map(c=>({_id: c._id, name:c.name, rgb:c.rgb, needsBorder: c.needsBorder,fromTime: c.fromTime, toTime:c.toTime}))
        await edited.save()
        return true
    }
    private validateDates(c: PaletteColorType){
        if(typeof(c.fromTime)=="string") c.fromTime=new Date(c.fromTime)
        if(typeof(c.toTime)=="string") c.fromTime=new Date(c.toTime)
        if(c.fromTime!==undefined && c.toTime!==undefined && c.fromTime>c.toTime) return new Error("Data początkowa późniejsza od końcowej")
    }
}


export default PaletteService