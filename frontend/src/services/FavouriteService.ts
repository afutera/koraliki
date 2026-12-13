import { type BackendError } from "../interfaces/errors";
import axios from "axios";
import TokenCookie from "../utils/TokenCookie";


export default class FavouriteService{
    static async addToFavourites(patternId: string):Promise<true|BackendError>{
        const jwt = TokenCookie.getToken()
        try{
            let p= await axios.put(import.meta.env.VITE_API_URL+`/fav/${patternId}`,{},{headers: {"auth":jwt}})
            if(p.status===200){
                return true
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async removeFromFavourites(patternId: string):Promise<true|BackendError>{
        const jwt = TokenCookie.getToken()
        try{
            let p= await axios.put(import.meta.env.VITE_API_URL+`/unfav/${patternId}`,{},{headers: {"auth":jwt}})
            if(p.status===200){
                return true
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu wzorów"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async setFavourite(patternId: string, fav: boolean):Promise<true|BackendError>{
        if(fav) return await this.addToFavourites(patternId)
        return await this.removeFromFavourites(patternId)
    }
}