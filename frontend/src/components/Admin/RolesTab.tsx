import type { UserRow, UserListFrontend } from "../../services/AdminPrivilegeService"
import UserPickerModal from "./UserPickerModal"
import { useState, useRef } from "react"
import AdminPrivilegeService from "../../services/AdminPrivilegeService"
import { isBackendError } from "../../interfaces/errors"
import { ModalControl } from "../Modal"

export default function RolesTab({canRevoke, userList, refresh}:{canRevoke:boolean, userList: UserRow[], refresh: ()=>Promise<void>}){

    const [modalList,setModalList] = useState<UserListFrontend|null>(null)
    const [error,setError]=useState("")
    const modalRef = useRef<ModalControl|null>(null)
    const onRevoke=(id:string)=>{
        AdminPrivilegeService.SetAsAdmin(id,false).then(res=>{
            if(isBackendError(res)){
                setError("Błąd przy odbieraniu uprawnień: "+res.message)
            }else{
                setError("")
                refresh()
            }
        })
    }
    const onModalSearch=async(page: number, name?: string)=>{
        const res=await AdminPrivilegeService.GetNonAdmins(page,name)
        if(isBackendError(res)){
            setModalList(null)
            setError("Błąd przy pobieraniu użytkowników: "+res.message)
        }else{
            setError("")
            setModalList(res)
        }
    }
    const onNewAdmin=(id:string)=>{
        modalRef.current?.close()
        AdminPrivilegeService.SetAsAdmin(id,true).then(res=>{
            if(isBackendError(res)){
                setError("Błąd przy nadawaniu uprawnień: "+res.message)
            }else{
                setError("")
                refresh()
            }
        })
    }
    const onNewAdminStart=async()=>{
        await onModalSearch(1)
        modalRef.current?.show()
    }

    return(<>
        <div>
            <table className="table">
                <thead>
                    <tr>
                        <th>Nazwa użytkownika</th><th></th>
                    </tr>
                </thead>
                <tbody>
                    {userList.map(u=><tr key={"ADMIN_"+u._id}><td>{u.username}</td>
                    {canRevoke ? <td className="text-end"><button className="btn btn-danger" onClick={()=>onRevoke(u._id)}>Zablokuj</button></td>:<></>}</tr>)}
                </tbody>
            </table>
            <button className="btn btn-secondary mx-1" onClick={onNewAdminStart}>Nadaj prawa administratora</button>
        </div>
        <p className="error">{error}</p>
        <UserPickerModal users={modalList} onSearch={onModalSearch} onPicked={onNewAdmin} getToggle={t=>{modalRef.current=t}}/>
    </>)

}