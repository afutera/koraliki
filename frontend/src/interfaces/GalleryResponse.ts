import { type ShortPattern } from "../interfaces/pattern"
export default interface GalleryResponse{
    pageNo: number,
    pageCount: number,
    results: Array<ShortPattern>
}