import { type BackendError } from "../interfaces/errors";
import axios from "axios";
import {GalleryResponse2Map, type UnmappedShortPattern} from "../utils/BeadObject2Map"
import TokenCookie from "../utils/TokenCookie";
import type { PublicUser, Profile, EditProfile } from "../interfaces/user";

interface TempProfile {
    user: PublicUser,
    authorOf: {pageNo: number, pageCount: number,results: [UnmappedShortPattern]},
    favouritePatterns: {pageNo: number, pageCount: number,results: [UnmappedShortPattern]},
    patternCount: number
}

export default class UserProfileService{
    static async GetProfile(id: string): Promise<Profile|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<TempProfile>(import.meta.env.VITE_API_URL+`/user/${id}`,{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                const me=TokenCookie.getUser()
                const date: any = p.data.user.createdAt
                if(typeof(date)=="string") p.data.user.createdAt = new Date(date)
                return {user: p.data.user, authorOf: GalleryResponse2Map(p.data.authorOf), favouritePatterns:GalleryResponse2Map(p.data.favouritePatterns), isMe: me!==undefined && me._id===p.data.user._id, patternCount: p.data.patternCount}
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu użytkownika"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetForEdit(): Promise<EditProfile|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<EditProfile>(import.meta.env.VITE_API_URL+`/user/foredit`,{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return p.data
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy pobieraniu użytkownika"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async SaveProfileData(data:EditProfile){
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.patch(import.meta.env.VITE_API_URL+`/user`,{username:data.username,desc:data.description},{headers: {"auth":jwt}})
            if(p.status===204) return true
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy zapisie"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async ChangePassword(oldPassword:string, newPassword:string, newPassword2: string){
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.patch(import.meta.env.VITE_API_URL+`/user/password`,{oldPassword,newPassword,newPassword2},{headers: {"auth":jwt}})
            if(p.status===204) return true
            else return {statusCode: p.status, message: "Nieprzewidziany błąd przy zapisie"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać wzorów"}
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
}