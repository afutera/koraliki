import { useNavigate } from "react-router"
import LoginService from "../../services/LoginService"

export default function AlreadyLoggedIn () {
    const nav = useNavigate()
    const logout = ()=>{
            LoginService.logout()
            nav(0)
        }

    return (<div className="d-flex flex-column h-100 align-items-center justify-content-center">
        <p className="text-center">Już jesteś zalogowany.</p><button className="btn btn-primary" onClick={logout}>Wyloguj się</button></div>)
}