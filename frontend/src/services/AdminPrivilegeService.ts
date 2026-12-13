import { type BackendError } from "../interfaces/errors";
import axios from "axios";
import TokenCookie from "../utils/TokenCookie";
import type { UserListElem, UserList } from "../../../shared/interfaces/user";

export interface UserRow extends UserListElem<string> {}
export interface UserListFrontend extends UserList<string> {}


export default class AdminPrivilegeService{
    static async GetAdmins(): Promise<UserRow[]|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<UserRow[]>(import.meta.env.VITE_API_URL+"/users/admins",{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return p.data
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) {
                return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać użytkowników"}
            }
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetNonAdmins(page?:number, name?:string): Promise<UserListFrontend|BackendError>{
        const jwt=TokenCookie.getToken()
        const querystring = (page===undefined? "":"&page="+page)+(name===undefined? "":"&name="+encodeURI(name))
        try{
            let p= await axios.get<UserListFrontend>(import.meta.env.VITE_API_URL+"/users/nonadmins"+(querystring.length==0?"":("?"+querystring.substring(1))),{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return p.data
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) {
                return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać użytkowników"}
            }
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async SetAsAdmin(userId:string, isAdmin:boolean): Promise<true|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.patch(import.meta.env.VITE_API_URL+"/users/setadmin",{userId,isAdmin},{headers: {"auth":jwt}})
            if(p.status===200){
                return true
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) {
                return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać użytkowników"}
            }
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
}