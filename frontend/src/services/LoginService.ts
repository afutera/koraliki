import TokenCookie from "../utils/TokenCookie";
import axios from "axios";
import { type LoginRequest, type RegisterRequest } from "../../../shared/interfaces/user";


interface Token {token:string}


export default class LoginService{
    static async register(email: string, username: string, password: string, password2: string):Promise<string|{field:string,message:string}>{
        const request:RegisterRequest = {email, username, password, repeatPassword:password2}
        const currentUser = TokenCookie.getToken() 
        if(!(currentUser===undefined)) return {field: "general", message:"Już jesteś zalogowany"}
        try{
            let p= await axios.post<Token>(import.meta.env.VITE_API_URL+"/register",request)
            if(p.status===201) {
                TokenCookie.setToken(p.data.token)
                return p.data.token
            }
            else return {field: "general", message:"Nieznany status"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response){
                if(e.response.data.field) return {field: e.response.data.field, message: e.response.data.message}
                if(e.response.data.message){
                    const msg = e.response.data.message
                    if(typeof(msg)=="string"){
                        if(msg.startsWith("Pole")&&msg.indexOf(":")>-1){
                            return {
                                field: msg.substring(5, msg.indexOf(":")),
                                message: msg.substring(msg.indexOf(":")+1)
                            }
                        }else return {field: "general", message: msg}
                    }
                }
            }
            return {field: "general", message: "Nieznany błąd"}
        }
    }
    static async login(email: string, password: string){
        const request:LoginRequest = {email, password}
        const currentUser = TokenCookie.getToken() 
        if(!(currentUser===undefined)) return {success: false, message:"Już jesteś zalogowany"}
        try{
            let p= await axios.post<Token>(import.meta.env.VITE_API_URL+"/login",request)
            if(p.status===200) {
                TokenCookie.setToken(p.data.token)
                return {success: true, message: p.data.token}
            }
            else return {success: false, message:"Nieznany status"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response){
                if(e.response.data.message) return {success: false, message: e.response.data.message}
            }
            return {success: false, message: "Nieznany błąd"}
        }
    }
    static async logout(){
        TokenCookie.removeToken()
    }


}