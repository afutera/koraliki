import {jwtDecode} from "jwt-decode"
import { type JwtUser } from "../interfaces/user"

const TOKEN_COOKIE_NAME='koraliki_token'
const EXP_COOKIE_NAME='koraliki_token_exp'

export default class TokenCookie{
    static async setToken(token: string){
        const decodedToken=jwtDecode(token)
        const expires = decodedToken.exp!=undefined ? new Date(decodedToken.exp*1000).toUTCString():""
        document.cookie = TOKEN_COOKIE_NAME+`=${token}`+(decodedToken.exp!=undefined ? `; expires=${expires}`:"")+"; path=/;"
        if(decodedToken.exp) document.cookie = EXP_COOKIE_NAME+`=${decodedToken.exp}; expires=${expires}; path=/;`
        else document.cookie = EXP_COOKIE_NAME+`=; expires=${new Date(0).toUTCString()};`
    }
    static removeToken(){
        document.cookie = TOKEN_COOKIE_NAME+`=; expires=${new Date(0).toUTCString()}`
        document.cookie = EXP_COOKIE_NAME+`=; expires=${new Date(0).toUTCString()}`
    }
    private static getCookie(name: string):string|undefined{
        const cookies=decodeURIComponent(document.cookie).split(";")
        for(const c of cookies){
            if(c.includes(name+"=")) return c.substring(c.indexOf(name+"=")+name.length+1)
        }
        return undefined
    }
    static getToken():string|undefined{
        return TokenCookie.getCookie(TOKEN_COOKIE_NAME)
    }
    static getUser():JwtUser|undefined{
        const token = TokenCookie.getToken()
        if(!token) return undefined
        return jwtDecode<JwtUser>(token)
    }
    static getTokenExp():Date|undefined{
        const utc=TokenCookie.getCookie(EXP_COOKIE_NAME)
        if(utc===undefined) return undefined
        return new Date(parseInt(utc)*1000)
    }
} 
