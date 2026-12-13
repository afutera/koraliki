import { useState, type ChangeEvent, useRef } from "react";
import { type LoaderFunctionArgs, useLoaderData, useNavigate } from "react-router";
import {type Palette, type PaletteColor } from "../../interfaces/palette";
import AdminPaletteService from "../../services/AdminPaletteService";
import { isBackendError } from "../../interfaces/errors";
import ErrorScreen from "../ErrorScreen";

interface PaletteResult{
    isSuccess: boolean,
    error: string,
    palette?: Palette
}

export async function PaletteEditLoader({params}:LoaderFunctionArgs):Promise<PaletteResult>{
    if(params.id===undefined) return {isSuccess:true, error:"", palette:{name:"",colors:[]}}
    const res = await AdminPaletteService.GetForEdit(params.id)
    if(isBackendError(res)) return {isSuccess: false, error: res.message}
    return {isSuccess:true, error:"", palette:res}
}

export function PaletteEdit(){
    const loaded=useLoaderData<PaletteResult>()
    const [palette,setPalette]=useState<Palette|undefined>(loaded.palette)
    const [err,setErr] = useState(loaded.error)
    const nav=useNavigate()
    const [edited,setEdited]=useState<string|null>(null)
    const [editColorName,setEditColorName]=useState("")
    const [dateStart,setDateStart]=useState("")
    const [dateEnd,setDateEnd]=useState("")
    const [rgb,setRgb]=useState("")
    const [needsBorder, setNeedsBorder]=useState(false)
    const editor=useRef<HTMLDivElement|null>(null)
    const rgbRegexp=new RegExp('#[0-9a-fA-F]{6}')

    const setName=(e:ChangeEvent<HTMLInputElement>)=>{
        palette!.name=e.currentTarget.value
        setPalette({...palette!})
    }
    const setColorName=(e:ChangeEvent<HTMLInputElement>)=>{
        if(edited!==null) setEditColorName(e.currentTarget.value)
    }
    const setDateFrom=(e:ChangeEvent<HTMLInputElement>)=>{
        if(edited!==null) setDateStart(e.currentTarget.value)
    }
    const setDateTo=(e:ChangeEvent<HTMLInputElement>)=>{
        if(edited!==null) setDateEnd(e.currentTarget.value)
    }
    const setColor=(e:ChangeEvent<HTMLInputElement>)=>{
        if(edited!==null) setRgb(e.currentTarget.value)
    }
    const setBorder=(e:ChangeEvent<HTMLInputElement>)=>{
        if(edited!==null) setNeedsBorder(e.currentTarget.checked)
    }
    const lock=(id: string)=>{
        if(palette==undefined) return 
        const now=new Date()
        const color=palette.colors.findIndex(x=>x._id==id)
        if(color!=-1 && (palette.colors[color].toTime===undefined || palette.colors[color].toTime>now)){
            palette.colors[color] = {...palette.colors[color], toTime: now}
            setPalette({...palette})
        }
    }
    const dateToString=(d:Date)=>{
        const month="0"+d.getMonth().toString(), day="0"+d.getDate().toString()
        return d.getFullYear().toString()+"-"+(month).substring(month.length-2,month.length)+"-"+(day).substring(day.length-2,day.length)
    }
    const onEditColor=(id: string)=>{
        const color=palette?.colors.find(x=>x._id==id)
        if(color==null){
            setEdited(null); setEditColorName(""), setDateStart(""); setDateEnd(""); setRgb(""); setNeedsBorder(false)
        }else{
            setEdited(color._id!); setEditColorName(color.name); setRgb(color.rgb); setNeedsBorder(color.needsBorder)
            setDateStart(color.fromTime===undefined ? "":dateToString(color.fromTime)); setDateEnd(color.toTime===undefined ? "":dateToString(color.toTime))
            editor.current?.scrollIntoView()
        }
    }
    const onAddColor=()=>{
        setEdited("NOWY"); setEditColorName(""), setDateStart(""); setDateEnd(""); setRgb(""); setNeedsBorder(false)
        editor.current?.scrollIntoView()
    }
    const onSaveColor=()=>{
        if(edited===null) return
        const newColor:PaletteColor={name:"", rgb:"", needsBorder}
        if(editColorName.length==0 && editColorName.length>50) {
            setErr("Nazwa ma mieć od 1 do 50 znaków"); return
        }else newColor.name=editColorName
        if(!rgbRegexp.test(rgb)){
            setErr("Nieprawidłowy format koloru"); return
        }else newColor.rgb=rgb
        if(dateStart!==""){
            const fromAsDate=Date.parse(dateStart)
            if(isNaN(fromAsDate)){
                setErr("Nieprawidłowy format daty rozpoczęcia"); return
            }else newColor.fromTime=new Date(fromAsDate)
        }
        if(dateEnd!==""){
            const toAsDate=Date.parse(dateEnd)
            if(isNaN(toAsDate)){
                setErr("Nieprawidłowy format daty zakończenia"); return
            }else newColor.toTime=new Date(toAsDate)
        }
        if(edited=="NOWY"){
            newColor._id="TEMP_"+palette?.colors.filter(c=>c._id?.startsWith('TEMP_')).reduce((prev,c)=>Math.max(prev,parseInt(c._id!.substring(7))),0)
            palette?.colors.push(newColor)
        }else {
            newColor._id=edited
            const index=palette!.colors.findIndex(x=>x._id===edited)
            if(index==-1) palette?.colors.push(newColor)
            else palette!.colors[index]=newColor
        }
        setErr("")
        setEdited(null); setEditColorName(""), setDateStart(""); setDateEnd(""); setRgb(""); setNeedsBorder(false)

    }
    const onSavePalette=async ()=>{
        if(palette!.name.length<0 ||palette!.name.length>30){
            setErr("Nazwa ma mieć od 1 do 30 znaków"); return
        }
        palette?.colors.map(x=>{if(x._id?.startsWith('TEMP_')) x._id=undefined; return x;})
        const ok = await AdminPaletteService.SavePalette(palette!)
        if(ok===true) nav("/admin")
        else setErr(ok.message)
    }
    return(<>{loaded.isSuccess ? <div className="container-fluid">
        <h2 className="text-center">Edycja palety</h2>
        <div className="box my-1">
        <h4>Dane ogólne</h4>
        <div className="row p-1">
            <label htmlFor="nameEdit" className="col-12 col-md-2">Nazwa:</label>
            <input id="nameEdit" className="col-10 col-md-9 offset-1 offset-md-0" value={palette!.name} onChange={setName}/>
        </div>
        </div>
        <div className="box my-1">
        <h4>Kolory</h4>
        <table className="table">
            <thead><tr><th className="col-1">Kolor</th><th className="col-6 col-md-4">Nazwa</th><th className="d-none d-lg-table-cell col-md-4">Dostępny w dniach</th><th className="col-5 col-md-3"></th></tr></thead>
            <tbody>
                {
                    palette?.colors.map(c=><tr key={"COLOR_"+c._id}><td><span style={{backgroundColor:c.rgb,border:(c.needsBorder? "2px solid black":"none")}}>&nbsp;&nbsp;&nbsp;&nbsp;</span></td>
                    <td>{c.name}</td>
                    <td className="d-none d-lg-table-cell">{c.fromTime===undefined? "???":c.fromTime.toLocaleDateString()} - {c.toTime===undefined? "???":c.toTime.toLocaleDateString()}</td>
                    <td className="text-end"><button className="btn btn-secondary mx-1" onClick={()=>onEditColor(c._id!)}>Edytuj</button>
                    <button className="btn btn-danger mx-1" onClick={()=>lock(c._id!)}>Zablokuj</button></td></tr>)
                }
            </tbody>
        </table>
        <button className="btn btn-secondary m-1" onClick={onAddColor}>Nowy kolor</button></div>
        <div className="box my-1 p-1" ref={editor}>
            <div className="row">
                <label htmlFor="colorName" className="form-label col-2">Nazwa:</label><input id="colorName" className="col-9" disabled={edited==null} value={editColorName} onChange={setColorName}/>
                <label htmlFor="rgb" className="form-label col-2">Kolor:</label><span className="col-9 col-lg-4">
                    <input type="color" id="rgb" disabled={edited==null} value={rgb} onChange={setColor}/><input value={rgb} disabled /></span>
                <span className="col-12 col-lg-6"><input type="checkbox" id="needsBorder" className="mx-1" disabled={edited==null} checked={needsBorder} onChange={setBorder}/>
                <label htmlFor="needsBorder">z krawędzią</label></span>
                <label htmlFor="from" className="form-label col-2" >Dostępny od:</label>
                <input id="from" className="col-10 col-lg-3" disabled={edited==null} type="date" value={dateStart} onChange={setDateFrom}/>
                <label htmlFor="to" className="form-label col-2 col-lg-1">do:</label>
                <input id="to" className="col-10 col-lg-3" disabled={edited==null} type="date" value={dateEnd} onChange={setDateTo}/>
                <button className="btn btn-secondary col-12 col-lg-1 mx-1" disabled={edited==null} onClick={onSaveColor}>Zapisz</button>
            </div>
        </div>
        <button className="btn btn-secondary col-12 col-lg-6 offset-lg-3" onClick={onSavePalette}>Zapisz paletę</button> <p className="error">{err}</p>
    </div>:<ErrorScreen action="ładowaniu palety" errorMsg={err} onTryAgain={()=>nav(0)}/>}</>)
}