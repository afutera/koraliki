import { isBackendError } from "../../interfaces/errors";
import type { Palette } from "../../interfaces/palette";
import AdminPaletteService from "../../services/AdminPaletteService";
import { Link } from "react-router";
import { useState } from "react";

export interface AdminPaletteLoaderResult {
    isSuccess: boolean, error: string, palettes: Palette[]
}

export async function AdminPaletteLoader(): Promise<AdminPaletteLoaderResult>{
    const res= await AdminPaletteService.GetPalettes()
    if(isBackendError(res)) return {isSuccess: false, error:res.message, palettes:[]}
    return {isSuccess:true,error:"",palettes:res}
}

export function PaletteViewer({palettes, onSearch}:{palettes:Palette[], onSearch: (name:string|undefined)=>Promise<void>}){
    const [name,setName]=useState("")

    const onSearchBtnClicked=()=>{
        onSearch(name===""?undefined:name)
    }

    return(
        <div>
            <div className="searchBar m-1 p-1">
                <label htmlFor="paletteSearch" className="col-2">Szukaj:</label>
                <input value={name} onChange={e=>setName(e.currentTarget.value)} id="name" className="col-8"/><button className="btn btn-secondary mx-1" onClick={onSearchBtnClicked}>&#x2315;</button>
            </div>
            <table className="table">
                <thead>
                    <tr>
                        <th>Nazwa</th><th>Pierwsze kolory</th><th></th>
                    </tr>
                </thead>
                <tbody>
                    {palettes.map(p=><tr key={"PAL_"+p._id}><td>{p.name}</td><td>{
                        p.colors.map(c=><button className="btn" disabled style={{backgroundColor: c.rgb, border:(c.needsBorder? "1px solid black":"none")}}></button>)
                    }</td><td className="text-end"><Link to={"/edycjapalet/"+p._id} className="btn btn-secondary">Edytuj</Link></td></tr>)}
                </tbody>
            </table>
            <Link to="/edycjapalet" className="btn btn-secondary">Nowa paleta</Link>
        </div>
    )
}