import { Model, Types } from "mongoose"
import { type PatternTypeEdit, type PatternTypeInternal, type PatternWithBeadCount, type ShortPattern } from "@schemas/Pattern.js"
import DecodePattern, { type SavePattern} from "@utils/PatternJsonDecoder.js"
import {PictureFileExists, SavePictureFile} from "@utils/PictureSaver.js"
import {Readable} from "node:stream"
import { SizeUnitConversion } from "@utils/SizeUnitConversion.js"
import PaletteService from "./PaletteService.ts"
import { SizeUnits } from "@shared/interfaces/patternsizeunits.js"
import PdfCreator from "@utils/PdfCreator.js"
import { UserType } from "@schemas/User.js"
import {UserGallerySearchParams, PublicGallerySearchParams} from "@shared/interfaces/searchParams.js"


export interface PatternsList{
    pageNo: number
    pageCount: number,
    results: Array<ShortPattern>
}

export interface SavePatternRequest{
    patternJson: string,
    files: Map<string,{stream: Readable, type: string}>
    decoded?:SavePattern
}

class PatternService{
    static readonly PATTERNS_PER_PAGE=24
    model: Model<PatternTypeInternal>
    userModel?: Model<UserType> = undefined
    helpPaletteService?: PaletteService = undefined

    constructor(model: Model<PatternTypeInternal>){
        this.model=model
    }
    setPaletteService(service: PaletteService) {this.helpPaletteService=service}
    setUserModel(model: Model<UserType>) {this.userModel=model}
 
    async GetGalleryPatterns(page: number, searchOptions: PublicGallerySearchParams, loggedInUser: Types.ObjectId|string|undefined): Promise<PatternsList>{
        let favs: Types.ObjectId[] = []
        if(loggedInUser!=undefined){
            const favids = await this.getFavouriteIds(loggedInUser)
            if(typeof(favids)!=="number") favs = favids
        }
        if(page<1) page=1
        let findOptions: any = {isPublic: true}
        if(searchOptions.title!==undefined) findOptions.title={"$regex":new RegExp(searchOptions.title,"i")}
        const order = searchOptions.sort===undefined ? -1:1
        const sortBy: any = searchOptions.sort==='updatedAt' ? {updatedAt: order} : (searchOptions.sort==="popular" ? {ratingsCount: order}:{createdAt: order})
        if(searchOptions.author!==undefined) {
            findOptions["authorObj.username"]={"$regex":new RegExp(searchOptions.author,"i")}
        }
        if(searchOptions.withColors!==undefined && searchOptions.withColors.length>0){

            findOptions.colors={"$elemMatch":{idInPalettes:{"$in":searchOptions.withColors.map(id=> new Types.ObjectId(id))}}}
        }
         if(searchOptions.withoutColors!==undefined && searchOptions.withoutColors.length>0){
            findOptions["colors.idInPalettes"]={"$nin":searchOptions.withoutColors.map(id=> new Types.ObjectId(id))}
        }
        const beadsInBoard = SizeUnitConversion.Convert2Beads(SizeUnits.STANDARD_BOARD,1)
        const calcAreaInBoards:any = {"$multiply":[{"$ceil":{"$divide":["$height",beadsInBoard]}},{"$ceil":{"$divide":["$width",beadsInBoard]}}]}
        if(searchOptions.minBoards!==undefined){
            if(searchOptions.maxBoards!==undefined) {
                if(searchOptions.maxBoards<searchOptions.minBoards) throw new Error("Rozmiar maksymalny nie może być mniejszy od minimalnego")
                findOptions["$expr"] = {"$and":[{"$gte":[calcAreaInBoards,searchOptions.minBoards]},{"$lte":[calcAreaInBoards,searchOptions.maxBoards]}]}
            }else findOptions["$expr"] = {"$gte":[calcAreaInBoards,searchOptions.minBoards]}  
        }else if(searchOptions.maxBoards!==undefined) findOptions["$expr"] = {"$lte":[calcAreaInBoards,searchOptions.maxBoards]}
        const docCount = await this.model.aggregate().lookup({from:"users",localField: "author", foreignField: "_id", as:"authorObj", pipeline: [{$project:{username:1}}]})
        .match(findOptions).count("count").exec()
        const pageCount= docCount.length==0 ? 0:Math.ceil((docCount[0]["count"])/PatternService.PATTERNS_PER_PAGE)
        if(pageCount==0) return {pageCount, pageNo: 0, results: []}
        if(page>pageCount) page=pageCount
        const results = await this.model.aggregate().lookup({from:"users",localField: "author", foreignField: "_id", as:"authorObj", pipeline: [{$project:{username:1}}]})
        .match(findOptions).sort(sortBy).skip(PatternService.PATTERNS_PER_PAGE*(page-1)).limit(PatternService.PATTERNS_PER_PAGE).unwind("authorObj").exec()
        return {pageNo: page, pageCount, results:results.map(el=>{
            let { pictures, ratingsCount, ratingsSum, authorObj, ...el2}={...el};
            if(ratingsSum==undefined) ratingsSum=0;
            if(ratingsCount==undefined) ratingsCount=0;
            const favourite = (favs.find(x=>x.equals(el2._id))!==undefined)
            //@ts-ignore
             return {...el2, rating: ratingsCount==0 ? 0:+(ratingsSum/ratingsCount).toFixed(1), authorName: authorObj.username ?? "nieznany", favourite}})}
    }

    async GetProfilePatterns(profileUser: Types.ObjectId | string, loggedInUser: Types.ObjectId|string|undefined, page: number, searchOptions: UserGallerySearchParams): Promise<PatternsList>{
        if(typeof profileUser==="string") profileUser=new Types.ObjectId(profileUser)
        if(typeof loggedInUser==="string") loggedInUser=new Types.ObjectId(loggedInUser)
        let favs: Types.ObjectId[] = []
        if(loggedInUser!=undefined){
            const favids = await this.getFavouriteIds(loggedInUser)
            if(typeof(favids)!=="number") favs = favids
        }
        if(page<1) page=1
        let findOptions: any = {author: profileUser}
        if(loggedInUser!==undefined && loggedInUser.equals(profileUser)){
            if(searchOptions.isPublic!==undefined) findOptions.isPublic=searchOptions.isPublic
        }
        else findOptions.isPublic=true
        if(searchOptions.title!==undefined) findOptions.title={"$regex":new RegExp(searchOptions.title,"i")}
        const order = searchOptions.sortOrder===undefined ? -1:searchOptions.sortOrder
        const sortBy = searchOptions.sort==='updatedAt' ? {updatedAt: order} : (searchOptions.sort==="popular" ? {ratingsCount: order}:{createdAt: order})
        const pageCount= Math.ceil((await this.model.countDocuments(findOptions))/PatternService.PATTERNS_PER_PAGE)
        if(pageCount==0) return {pageCount, pageNo: 0, results: []}
        if(page>pageCount) page=pageCount
        const results= await this.model.find(findOptions,null,{sort: sortBy,skip: PatternService.PATTERNS_PER_PAGE*(page-1), limit:PatternService.PATTERNS_PER_PAGE})
        .populate([{path:'author',select:'username'}]).lean()
        .transform(x=>({pageNo: page, pageCount, results: [...x].map(el=>{
            let { pictures, ratingsCount, ratingsSum, author, ...el2}={...el};
            if(ratingsSum==undefined) ratingsSum=0;
            if(ratingsCount==undefined) ratingsCount=0;
            const favourite = (favs.find(x=>x.equals(el2._id))!==undefined)
            //@ts-ignore
             return {...el2, rating: ratingsCount==0 ? 0:+(ratingsSum/ratingsCount).toFixed(1), author: author._id, authorName: author.username ?? "nieznany", favourite}})}));
        return results
    }
    async CountPatterns(profileUser: Types.ObjectId | string){
        if(typeof profileUser==="string") profileUser=new Types.ObjectId(profileUser)
        return await this.model.countDocuments({author: profileUser, isPublic: true})
    }
    async GetFavouritePatterns(profileUser: Types.ObjectId|string, loggedInUser: Types.ObjectId|string|undefined, page: number, searchOptions: UserGallerySearchParams): Promise<PatternsList|number>{
        if(page<1) page=1
        let myfavs: Types.ObjectId[] = []
        if(loggedInUser!=undefined){
            const favids = await this.getFavouriteIds(loggedInUser)
            if(typeof(favids)!=="number") myfavs = favids
        }
        const favs = await this.getFavouriteIds(profileUser)
        if(typeof(favs)==="number") return favs
        let findOptions: any = {isPublic:true, _id:{"$in":favs}}
        if(searchOptions.title!==undefined) findOptions.title={"$regex":new RegExp(searchOptions.title,"i")}
        const order = searchOptions.sort===undefined ? -1:1
        const sortBy = searchOptions.sort==='updatedAt' ? {updatedAt: order} : (searchOptions.sort==="popular" ? {ratingsCount: order}:{createdAt: order})
        const pageCount= Math.ceil((await this.model.countDocuments(findOptions))/PatternService.PATTERNS_PER_PAGE)
        if(pageCount==0) return {pageCount, pageNo: 0, results: []}
        if(page>pageCount) page=pageCount
        const results= await this.model.find(findOptions,null,{sort: sortBy,skip: PatternService.PATTERNS_PER_PAGE*(page-1), limit:PatternService.PATTERNS_PER_PAGE})
        .populate([{path:'author',select:'username'}]).lean()
        .transform(x=>({pageNo: page, pageCount, results: [...x].map(el=>{
            let { pictures, ratingsCount, ratingsSum, author, ...el2}={...el};
            if(ratingsSum==undefined) ratingsSum=0;
            if(ratingsCount==undefined) ratingsCount=0;
            const favourite = (favs.find(x=>x.equals(el2._id))!==undefined)
            //@ts-ignore
             return {...el2, rating: ratingsCount==0 ? 0:+(ratingsSum/ratingsCount).toFixed(1), author: author._id, authorName: author.username ?? "nieznany", favourite}})}));
        return results
    }

    async GetPatternForView(pattern: Types.ObjectId|string, user: Types.ObjectId|string|undefined)
    :Promise<ShortPattern|404|403>{
        if(typeof pattern ==="string") pattern=new Types.ObjectId(pattern)
        if(typeof user ==="string") user=new Types.ObjectId(user)
        let p = await this.model.findById(pattern);
        if(p===null) return 404
        if(p.isPublic || p.author.equals(user)){
            p=await p.populate([{path:'author',select:'username'}]);
            //@ts-ignore
            let{ pictures, ratingsCount, ratingsSum, author, ...el}={...p._doc}
            if(ratingsSum==undefined) ratingsSum=0;
            if(ratingsCount==undefined) ratingsCount=0;
            return {...el, rating: ratingsCount==0 ? 0:+(ratingsSum/ratingsCount).toFixed(1), 
                author: author._id, authorName: author.username}
        }else return 403
    }
    async GetPatternForEdit(pattern: Types.ObjectId|string, user: Types.ObjectId|string)
    :Promise<PatternTypeEdit|404|403>{
        if(typeof pattern ==="string") pattern=new Types.ObjectId(pattern)
        if(typeof user ==="string") user=new Types.ObjectId(user)
        let p = await this.model.findById(pattern,{ratingsCount:0,ratingsSum:0});
        if(p===null) return 404
        if(p.author.equals(user)){
            return p
        }else return 403
    }
    async GetPatternPdf(patternId: Types.ObjectId|string, user: Types.ObjectId|string|undefined)
    :Promise<Uint8Array|404|403|Error>{
        const pattern = await this.GetPatternForView(patternId,user)
        if(typeof(pattern)=="number") return pattern
        const helper = new PdfCreator(pattern)
        const pdf= await helper.Pattern2TemplatePdf();
        if(typeof(pdf)==="string") return new Error(pdf)
        return pdf
    }
    async GetPatternIngredientsPdf(patternId: Types.ObjectId|string, user: Types.ObjectId|string|undefined){
        const pattern = await this.getPatternWithBeadCount(patternId,user)
        if(typeof(pattern)=="number") return pattern
        const helper = new PdfCreator(pattern)
        const pdf = await helper.Pattern2IngredientsPdf();
        if(typeof(pdf)==="string") return new Error(pdf)
        return pdf
    }
    async getPatternWithBeadCount(pattern: Types.ObjectId|string, user: Types.ObjectId|string|undefined)
    :Promise<PatternWithBeadCount|number>{
        if(this.helpPaletteService===undefined) return 500
        let result=await this.GetPatternForView(pattern,user)
        if(typeof result == "number") return result
        const heightBoards=SizeUnitConversion.ConvertFromBeads(result.height, SizeUnits.STANDARD_BOARD)
        const widthBoards=SizeUnitConversion.ConvertFromBeads(result.width, SizeUnits.STANDARD_BOARD)
        let colorStats = new Map<number,number>()
        result.beads.forEach((x)=>{
            colorStats.set(x, (colorStats.get(x) ?? 0)+1)
        })
        let withcolordata: {index:number,count:number, rgb: string, desc:string, needsBorder: boolean}[] = []
        for(let col of result.colors){
            let info=await this.helpPaletteService?.getColorDataWithPalette(col.idInPalettes)
            withcolordata.push({index: col.index, count:colorStats.get(col.index)??0, rgb: col.rgb, 
                needsBorder: col.needsBorder, desc: info===undefined ? col.name:(info.name+" - "+info.colors.name)})
        }
        return {pattern: result, colorStats: withcolordata, sizeStats: {heightBoards, widthBoards}}
    }
    async CopyPattern(pattern: Types.ObjectId|string, user: Types.ObjectId|string): Promise<Types.ObjectId|404|403>{
        if(typeof pattern ==="string") pattern=new Types.ObjectId(pattern)
        if(typeof user ==="string") user=new Types.ObjectId(user)
        let p = await this.model.findById(pattern);
        if(p===null) return 404
        if(p.author.equals(user)){
            let copy=p.$clone()
            copy.title = (copy.title.length>22 ? (copy.title.substring(0,19)+"..."):copy.title) + " - kopia"
            copy.isPublic=false
            copy.ratingsCount=0
            copy.ratingsSum=0
            copy.createdAt = copy.updatedAt = new Date()
            copy.isNew=true
            copy._id=new Types.ObjectId()
            copy = await copy.save()
            return copy._id
        }else return 403
    }
    async AddPattern(title: string, author: Types.ObjectId|string, height: number, width: number, unit: string, palette: Types.ObjectId|string) 
    : Promise<Types.ObjectId|Error>{
        if(this.helpPaletteService===undefined) return new Error("Nie dostarczono palet")
        if(!SizeUnitConversion.UnitExists(unit)) return new Error("Nieznana jednostka.")
        width=SizeUnitConversion.Convert2Beads(unit,width)
        if(width>256) return new Error("Szerokość w koralikach nie może być większa od 256.")
        height=SizeUnitConversion.Convert2Beads(unit,height)
        if(height>256) return new Error("Wysokość w koralikach nie może być większa od 256.")
        const now = new Date()
        let pattern=new this.model()
        pattern.title=title
        pattern.author=new Types.ObjectId(author)
        pattern.height=height
        pattern.width=width
        pattern.createdAt=pattern.updatedAt=now
        pattern.isPublic=false
        pattern.ratingsCount=pattern.ratingsSum=0
        let colors = await this.helpPaletteService.getFirstFew(palette, 5);
        pattern.colors=colors;
        await pattern.save()
        return pattern._id
    }
    async UpdatePattern(id: Types.ObjectId|string, user: Types.ObjectId|string, req: SavePatternRequest)
    : Promise<true|{code:number,err:string}>{
        if(this.helpPaletteService===undefined) return {code:500, err:"Nie dostarczono palet"}
        for (let f of req.files.entries()) {
            if(f[1].type!=="image/png"&&f[1].type!="image/jpeg") return {code:400,err:`Plik ${f[0]} musi być .png lub .jpg`}
        }
        const reqpattern=DecodePattern(req.patternJson)
        if(Error.isError(reqpattern)) return {code:400,err:reqpattern.message}
        req.decoded=reqpattern
        let found=await this.model.findById(id)
        if(found===null) return {code:404,err:"Nie znaleziono obrazu"}
        if(!found.author.equals(user)) return {code:403,err:"Użytkownik nie jest autorem"}
        //usunac nieistniejace indeksy i kolory z palety
        const beadmapforfilter=[...reqpattern.beads]
        const remove: number[]=[]
        for(const x of reqpattern.colors){
            if(!beadmapforfilter.some(y=>y[1]===x.index)) remove.push(x.index)
            else if(!(await this.helpPaletteService.CheckIfColorExists(x.idInPalettes))) 
                return {code:400,err:`Brak koloru ${x.name} w paletach`}
        }
        reqpattern.colors=reqpattern.colors.filter(x=>!remove.includes(x.index))
        const translate=reqpattern.colors.map(x=>x.index)
        reqpattern.beads.forEach((v,k)=>reqpattern.beads.set(k,translate.indexOf(v)))
        reqpattern.colors=reqpattern.colors.map(x=>({...x, index:translate.indexOf(x.index)}))
        //ogarnac pliki
        for(let x of reqpattern.pictures){
            if(x.isLocal){
                const number=x.url;
                const tosave=req.files.get(number)
                if(tosave===undefined){
                    return{code:400, err:`Nie dołączono pliku dla obrazu ${x.name}`}
                }
                else {
                    const saved=await SavePictureFile(tosave.stream, tosave.type)
                    if(Error.isError(saved)) {
                        return {err:`Plik ${x.name}: ${saved.message}`, code:500}
                    }
                    else reqpattern.pictures=reqpattern.pictures.map(y=>(y.url===number ? {...y,isLocal:false,url:saved}:y))
                }
            }else{
                if(!PictureFileExists(x.url)) {
                    return {err:`Wcześniej zapisany plik ${x.name} nie istnieje na serwerze`, code:400}
                }
            }
        }
        found.title=reqpattern.title
        found.isPublic=reqpattern.isPublic
        found.beads=reqpattern.beads
        found.colors=reqpattern.colors.map(x=>({...x, _id: x._id===undefined?undefined:new Types.ObjectId(x._id), 
            idInPalettes: new Types.ObjectId(x.idInPalettes)}))
        found.pictures=reqpattern.pictures.map(x=>({...x, _id: x._id===undefined?undefined:new Types.ObjectId(x._id)}))
        await found.save()
        return true
    }
    async DeletePattern(pattern: Types.ObjectId|string, user: Types.ObjectId|string): Promise<404|403|204>{
        if(typeof pattern ==="string") pattern=new Types.ObjectId(pattern)
        let p = await this.model.findById(pattern);
        if(p===null) return 404
        if(p.author.equals(user)){
            await p.deleteOne()
            return 204
        }else return 403
    }
    private async getFavouriteIds(userId: Types.ObjectId|string): Promise<number|Types.ObjectId[]>{
        if(this.userModel===undefined) return 500
        if(typeof userId ==="string") userId=new Types.ObjectId(userId)
        const user = await this.userModel.findById(userId)
        if(user===null) return 404
        return user.favouritePatterns
    }
}


export default PatternService