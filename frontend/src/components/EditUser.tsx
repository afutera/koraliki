import { isBackendError } from "../interfaces/errors";
import UserProfileService from "../services/UserProfileService";
import { useLoaderData } from "react-router";
import { useState } from "react";
import { type EditProfile } from "../interfaces/user";
import validatePasswordComplexity from "../utils/ValidatePasswordComplexity";

interface UserProfileResponse{
    isSuccess: boolean, error:string, user: EditProfile
}

export async function ProfileEditLoader():Promise<UserProfileResponse>{
    const result=await UserProfileService.GetForEdit()
    if(isBackendError(result)) return {isSuccess:false, error:result.message, user:{_id:"", username:"", description:""}};
    return {isSuccess:true, error:"", user:result}
}
export function ProfileEdit(){
    const loaded=useLoaderData<UserProfileResponse>()
    const [name,setName]=useState(loaded.user.username)
    const [desc,setDesc]=useState(loaded.user.description)
    const [pass1,setPass1]=useState("")
    const [pass2,setPass2]=useState("")
    const [newPass,setNewPass]=useState("")
    const [profileError,setProfileError]=useState(loaded.error)
    const [passError,setPassError]=useState(loaded.error)

    const onSaveProfile=async ()=>{
        if(name.length<1&&name.length>30){
            setProfileError("Nazwa ma mieć od 1 do 30 znaków"); return;
        }
        if(desc.length<1&&desc.length>150){
            setProfileError("Opis ma mieć od 1 do 150 znaków"); return;
        }
        const ok = await UserProfileService.SaveProfileData({username:name,description:desc,_id:""})
        if(isBackendError(ok)) setProfileError(ok.message)
        else setProfileError("Zmienono.")
    }
    const onSavePassword=async ()=>{
        if(pass2!==newPass){
            setPassError("Hasła są różne")
        }
        const ok = validatePasswordComplexity(newPass)
        if(!ok.ok) {
            setPassError(ok.msg); return;
        }
        const res = await UserProfileService.ChangePassword(pass1,newPass,pass2)
        if(isBackendError(res)) setPassError(res.message)
        else setPassError("Zmieniono.")
    }

    return(
    <div className="container-fluid">
        <h2 className="text-center">Edycja profilu</h2>
        <div className="box row my-1 p-1">
            <h4>Dane profilu</h4>
            <label className="col-11 col-lg-3" htmlFor="username">Nazwa użytkownika:</label>
            <input className="col-11 col-lg-8" id="username" value={name} onChange={(e)=>setName(e.currentTarget.value)}/>
            <label className="col-11 col-lg-3" htmlFor="desc">Opis (max 150 zn.):</label>
            <input className="col-11 col-lg-8" id="desc" value={desc} onChange={(e)=>setDesc(e.currentTarget.value)}/>
            <p className="error col-11">{profileError}</p><button className="btn btn-secondary col-1" onClick={onSaveProfile}>Zapisz</button>
        </div>
        <div className="box row my-1 p-1">
            <h4>Zmiana hasła</h4>
            <label className="col-11 col-lg-3" htmlFor="pass1">Obecne hasło:</label>
            <input className="col-11 col-lg-8" id="pass1" value={pass1} onChange={(e)=>setPass1(e.currentTarget.value)} type="password"/>
            <label className="col-11 col-lg-3" htmlFor="newpass">Nowe hasło:</label>
            <input className="col-11 col-lg-8" id="newpass" value={newPass} onChange={(e)=>setNewPass(e.currentTarget.value)} type="password"/>
            <label className="col-11 col-lg-3" htmlFor="pass2">Nowe hasło:</label>
            <input className="col-11 col-lg-8" id="pass2" value={pass2} onChange={(e)=>setPass2(e.currentTarget.value)} type="password"/>
            <p className="error col-11">{passError}</p><button className="btn btn-secondary col-1" onClick={onSavePassword}>Zapisz</button>
        </div>
    </div>
    )
}
