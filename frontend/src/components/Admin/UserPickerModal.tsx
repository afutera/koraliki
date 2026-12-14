import type { UserListFrontend } from "../../services/AdminPrivilegeService";
import Modal, { ModalControl } from "../Modal";
import {useRef, useState} from "react"
import PageControl from "../Galleries/PageControl";

export default function UserPickerModal({users,onSearch,onPicked, getToggle}
    :{users: UserListFrontend|null,onSearch:(page:number,name?:string)=>Promise<void>,onPicked:(id:string)=>void, getToggle:(t:ModalControl)=>void}){
    const onUserPicked=()=>{
        if(current==="") return
        onPicked(current)
    }
    const onSearchBtnClicked=()=>{
        nameForSearch.current=name===""?undefined:name
        onSearch(users!.pageNo,nameForSearch.current)
    }
    const [current,setCurrent]=useState("")
    const [name,setName]=useState("")
    const nameForSearch=useRef<string|undefined>(undefined)

    return(<Modal id="userPickerModal" title="Komu nadać prawa administratora?" onClose={()=>{}} onConfirm={onUserPicked} text={
            <div className="container"><div className="searchBar p-1 row align-middle"><label htmlFor="name" className="col-3 d-inline-block">Szukaj:</label>
            <input value={name} onChange={e=>setName(e.currentTarget.value)} id="name" className="col-8"/>
                <button className="btn btn-secondary col-1" onClick={onSearchBtnClicked}>&#x2315;</button></div>
            {users==null? <>Błąd przy pobieraniu</>:<>
            <PageControl current={users.pageNo} pageCount={users.pageCount} onChangePage={async page=>{onSearch(page,nameForSearch.current)}}/>
            <div className="overflow-auto">
                {users.users.length==0? <>Brak użytkowników</>:users.users.map(u=>
                    <button className="btn btn-light d-block w-100" key={"USER_"+u._id} 
                        style={current===u._id?{backgroundColor:"#bea6ff"}:{}} onClick={()=>setCurrent(u._id)}>{u.username}</button>
                )}
            </div>
            </>}</div>
            } getToggle={getToggle}/>)
}
