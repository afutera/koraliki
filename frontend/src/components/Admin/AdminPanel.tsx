import { useState, type MouseEvent } from "react"
import ErrorScreen from "../ErrorScreen";
import TokenCookie from "../../utils/TokenCookie";
import { useLoaderData, useNavigate } from "react-router";
import RolesTab from "./RolesTab";
import type { UserRow } from "../../services/AdminPrivilegeService";
import AdminPrivilegeService from "../../services/AdminPrivilegeService";
import { isBackendError } from "../../interfaces/errors";
import { PaletteViewer, type AdminPaletteLoaderResult } from "./PaletteViewer";
import { type Palette } from "../../interfaces/palette";
import AdminPaletteService from "../../services/AdminPaletteService";


export function AdminPanel(){
    const loaded=useLoaderData<AdminPaletteLoaderResult>()
    const user = TokenCookie.getUser()
    const navigate=useNavigate()
    const [rolesTab, setRolesTab]=useState(false)
    const [admins,setAdmins]=useState<UserRow[]>([])
    const [palettes,setPalettes]=useState<Palette[]>(loaded.palettes)
    const [err,setErr]=useState(loaded.error)
    

    const switchTab = async (e:MouseEvent<HTMLButtonElement>)=>{
        if(e.currentTarget.id==="rolesBtn"){
            await loadAdmins()
            setRolesTab(true)
        }else{
            await LoadPalettes()
            setRolesTab(false)
        }
    }
    const loadAdmins = async()=>{
        const res=await AdminPrivilegeService.GetAdmins()
        if(isBackendError(res)){
            setErr(res.message)
            setAdmins([])
        }else{
            setErr("")
            setAdmins(res)
        }
    }
    const LoadPalettes=async(name?:string)=>{
        const res= await AdminPaletteService.GetPalettes(name)
        if(isBackendError(res)){
            setErr(res.message)
            setPalettes([])
        }else{
            setErr("")
            setPalettes(res)
        }
    }

    return(<>{(user===undefined||!user.isAdmin) ? <ErrorScreen onTryAgain={async ()=>{navigate("/login")}} 
    action="otwieraniu panalu administratora" errorMsg={user===undefined? "Nie jesteś zalogowany":"Nie jesteś administratorem"}/>
    :<div>
        <h2 className="text-center">Panel administratora</h2>
        <div><button className={"mx-1 btn btn-"+(rolesTab? "secondary":"primary")} id="palettesBtn" onClick={switchTab}>Palety</button>
        <button id="rolesBtn" className={"mx-1 btn btn-"+(rolesTab? "primary":"secondary")} onClick={switchTab}>Administratorzy</button></div>
        {rolesTab? <RolesTab canRevoke={user.isMainAdmin} userList={admins} refresh={loadAdmins}/>:<PaletteViewer palettes={palettes} onSearch={LoadPalettes}/>}
    </div>}
    <p className="error">{err}</p></>)
}