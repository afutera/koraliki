import type GalleryResponse from "../interfaces/GalleryResponse"
import axios from "axios";
import type { BackendError } from "../interfaces/errors";
import {GalleryResponse2Map, type UnmappedShortPattern} from "../utils/BeadObject2Map";
import TokenCookie from "../utils/TokenCookie";
import type { PublicGallerySearchParams, UserGallerySearchParams } from "../../../shared/interfaces/searchParams";

export default class GalleryPatternService{

    static async GetAllPatterns(page: number|undefined, filters: PublicGallerySearchParams): Promise<GalleryResponse|BackendError>{
        let queryString=page===undefined ? "":`&page=${page}`;
        if(filters.title!==undefined) queryString+=`&title=${encodeURI(filters.title)}`
        if(filters.author!==undefined) queryString+=`&author=${encodeURI(filters.author)}`
        if(filters.sort!==undefined) queryString+=`&sort=${encodeURI(filters.sort)}`
        if(filters.sortOrder!==undefined) queryString+=`&sortOrder=${filters.sortOrder}`
        if(filters.minBoards!==undefined) queryString+=`&minBoards=${filters.minBoards}`
        if(filters.maxBoards!==undefined) queryString+=`&maxBoards=${filters.maxBoards}`
        if(filters.withColors!=undefined) 
            queryString+=filters.withColors.reduce((prev,curr)=>prev+`&withColors=${encodeURI(curr)}`,"")
        if(filters.withoutColors!=undefined) 
            queryString+=filters.withoutColors.reduce((prev,curr)=>prev+`&withoutColors=${encodeURI(curr)}`,"")
        const url = import.meta.env.VITE_API_URL+"/patterns/all"+(queryString.length>0?"?"+queryString.substring(1):"")
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<{pageNo: number, pageCount: number,results: [UnmappedShortPattern]}>(url,{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return GalleryResponse2Map(p.data)
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) 
                return {statusCode: e.response.status, 
                    message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetAllMyPatterns(): Promise<GalleryResponse|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<{pageNo: number, pageCount: number,results: [UnmappedShortPattern]}>(import.meta.env.VITE_API_URL+`/patterns/user/me`,{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return GalleryResponse2Map(p.data)
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetAllUserPatterns(id:string, page: number|undefined, filters: UserGallerySearchParams): Promise<GalleryResponse|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let queryString=page===undefined ? "":`&page=${page}`;
            if(filters.title!==undefined) queryString+=`&title=${encodeURI(filters.title)}`
            if(filters.sort!==undefined) queryString+=`&sort=${encodeURI(filters.sort)}`
            if(filters.sortOrder!==undefined) queryString+=`&sortOrder=${filters.sortOrder}`
            if(filters.isPublic!==undefined) queryString+=`&isPublic=${filters.isPublic? "true":"false"}`
            let p= await axios.get<{pageNo: number, pageCount: number,results: [UnmappedShortPattern]}>(import.meta.env.VITE_API_URL+`/patterns/user/${id}`+(queryString.length>0?"?"+queryString.substring(1):""),{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return GalleryResponse2Map(p.data)
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetUserFavouritePatterns(id:string, page: number|undefined, filters: UserGallerySearchParams): Promise<GalleryResponse|BackendError>{
        const jwt=TokenCookie.getToken()
        let queryString=page===undefined ? "":`&page=${page}`;
            if(filters.title!==undefined) queryString+=`&title=${encodeURI(filters.title)}`
            if(filters.sort!==undefined) queryString+=`&sort=${encodeURI(filters.sort)}`
            if(filters.sortOrder!==undefined) queryString+=`&sortOrder=${filters.sortOrder}`
        try{
            let p= await axios.get<{pageNo: number, pageCount: number,results: [UnmappedShortPattern]}>(import.meta.env.VITE_API_URL+`/patterns/user/fav/${id}`,{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return GalleryResponse2Map(p.data)
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.status===404 ? "Użytkownik nie istnieje":"Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }

    static async CopyPattern(id: string): Promise<true|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.post<{_id: string}>(import.meta.env.VITE_API_URL+`/patterns/${id}/copy`,{},{headers: {"auth":jwt}})
            if(p.status===201&&p.data){
                return true
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async DeletePattern(id: string): Promise<true|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.delete(import.meta.env.VITE_API_URL+`/patterns/${id}`,{headers: {"auth":jwt}})
            if(p.status===204){
                return true
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetPatternPdf(id: string){
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get(import.meta.env.VITE_API_URL+`/patterns/${id}/pdf`,{headers: {"auth":jwt}})
            if(p.status===200&&p.headers["Content-Type"]=="application/pdf"){
                return URL.createObjectURL(new Blob([p.data]))
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
}

