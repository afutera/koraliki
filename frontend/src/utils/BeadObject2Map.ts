import { type ShortPattern, type ShortColor } from "../interfaces/pattern"

export interface UnmappedShortPattern{
    _id: string,
    title: string,
    author: string,
    authorName: string,
    height: number,
    width: number,
    createdAt: Date,
    updatedAt: Date,
    rating: number,
    colors: Array<ShortColor>,
    beads: any,
    isPublic: boolean,
    favourite?: boolean
}
import type GalleryResponse from "../interfaces/GalleryResponse";

export function BeadObject2Map(beads: any): Map<number,number>|undefined{
    const map=new Map<number,number>();
    for(let key in beads){
        let nr = parseInt(key)
        if(isNaN(nr)) return undefined
        if(typeof beads[key]!=="number") return undefined
        map.set(nr,beads[key])
    }
    return map
}
export function ShortPattern2Map(x: UnmappedShortPattern): ShortPattern|undefined{
        const map=BeadObject2Map(x.beads);
        if(map===undefined) return undefined;
        return {...x, beads: map}
    }
export function GalleryResponse2Map(res: {pageNo: number, pageCount: number,results: [UnmappedShortPattern]}): GalleryResponse{
         const {pageNo, pageCount, results} = res;
         const resmapped=results.map((x:UnmappedShortPattern)=>ShortPattern2Map(x)).filter(x=>x!==undefined)
         return {pageNo, pageCount, results: resmapped}
    }