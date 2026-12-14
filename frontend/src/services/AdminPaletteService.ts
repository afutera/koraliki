import { type BackendError } from "../interfaces/errors";
import axios, { type AxiosResponse } from "axios";
import TokenCookie from "../utils/TokenCookie";
import type { Palette } from "../interfaces/palette";


export default class AdminPaletteService{
    static async GetPalettes(name?: string): Promise<Palette[]|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<Palette[]>(import.meta.env.VITE_API_URL+"/palettes/firstcolors"+(name===undefined? "":"?name="+encodeURI(name)),{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return p.data
            } else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) {
                return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać palet"}
            }
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async GetForEdit(id: string): Promise<Palette|BackendError>{
        const jwt=TokenCookie.getToken()
        try{
            let p= await axios.get<Palette>(import.meta.env.VITE_API_URL+`/palettes/${id}/foredit`,{headers: {"auth":jwt}})
            if(p.status===200&&p.data){
                return {...p.data, colors:p.data.colors.map(c=>{
                        if(typeof(c.fromTime)=="string") c.fromTime=new Date(c.fromTime)
                        if(typeof(c.toTime)=="string") c.toTime=new Date(c.toTime)
                            return c
                    })
                }
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) {
                return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się pobrać palety"}
            }
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }
    static async SavePalette(palette: Palette): Promise<true|BackendError>{
        const toSave = {...palette, colors: palette.colors.map(c=>({...c, fromTime: c.fromTime?.toISOString().substring(0,10), toTime: c.toTime?.toISOString().substring(0,10)}))}
        const jwt=TokenCookie.getToken()
        const options={headers: {"auth":jwt}}
        try{
            let p: AxiosResponse
            let expectedStatus: number
            if(palette._id===undefined){
                expectedStatus=201
                p=await axios.post(import.meta.env.VITE_API_URL+"/palettes",toSave,options)
            }else{
                expectedStatus=204
                p= await axios.put(import.meta.env.VITE_API_URL+"/palettes/"+palette._id,toSave,options)
            }
            if(p.status===expectedStatus){
                return true
            }
            else return {statusCode: p.status, message: "Nieprzewidziany błąd"}
        }catch(e){
            if(axios.isAxiosError(e) && e.response) {
                return {statusCode: e.response.status, message: e.response.data.message ?? e.response.data.error  ?? "Nie udało się zapisać palety"}
            }
            else return {statusCode: 500, message: "Nieznany błąd"}
        }
    }

}