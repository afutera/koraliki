import { type BackendError } from "../interfaces/errors";
import type { PatternWithBeadCount } from "../interfaces/pattern";
import axios from "axios";
import {BeadObject2Map} from "../utils/BeadObject2Map"
import TokenCookie from "../utils/TokenCookie";

//interface 

export default class PatternDetailsService{
    static async GetPatternDetails(id: string): Promise<PatternWithBeadCount|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<PatternWithBeadCount>(import.meta.env.VITE_API_URL+`/patterns/${id}/withcount`,{headers: {"auth":jwt}})
            if(p.status===200&&p.data) {
                const beads=BeadObject2Map(p.data.pattern.beads)
                if(beads===undefined) return {statusCode: -1, message: "Niepoprawna struktura koralików"}
                p.data.pattern.beads = beads
                return p.data
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzoru"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzoru"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetPatternPdf(id: string): Promise<string|BackendError>{
        return await this.GetPdfFromApi(import.meta.env.VITE_API_URL+`/patterns/${id}/pdf`)
    }
    static async GetBeadcountPdf(id: string): Promise<string|BackendError>{
        return await this.GetPdfFromApi(import.meta.env.VITE_API_URL+`/patterns/${id}/ingredients`)
    }
    private static async GetPdfFromApi(url:string): Promise<string|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get(url,{headers: {"auth":jwt,"Accept":"application/pdf"},responseType: 'blob'})
            if(p.status===200&&p.headers["content-type"]=="application/pdf") {
                return URL.createObjectURL(p.data)
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu pliku"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać pliku"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async rate(patternId: string, rating:number){
        const jwt=TokenCookie.getToken()
        if(jwt==undefined) return {message: "Nie jesteś zalogowany"}
        try{
            let p= await axios.post<{newRating:string}>(import.meta.env.VITE_API_URL+`/rate/${patternId}`,{rating},{headers: {"auth":jwt}})
            if(p.status===200&&p.data) {
                return p.data.newRating
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się ocenić"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
}