import LoginService from "../../services/LoginService"
import TokenCookie from "../../utils/TokenCookie"
import { useState } from "react"
import { Link, useNavigate } from "react-router"
import AlreadyLoggedIn from "./AlreadyLoggedIn"

const LoginForm = ()=>{

    const loggedIn  = TokenCookie.getToken()
    const [error, setError] = useState("")
    const [email, setEmail] = useState("")
    const [pass, setPass] = useState("")
    const nav = useNavigate()

    const login = async ()=>{
        if(email.length>0 && pass.length>0){
            const result = await LoginService.login(email,pass)
            if(result.success) {
                nav("/")
            }else{
                setError(result.message)
            }
        } else setError("Dane logowania są wymagane")
    }

    return( 
        <>{ loggedIn ? <AlreadyLoggedIn/>
        :<div className="container">
            <h2 className="text-center">Zaloguj się</h2>
            <div className="row my-1">
            <label htmlFor="email" className="col-12 col-md-4">E-mail:</label>
            <input type="email" required id="email" value={email} onChange={e=>setEmail(e.currentTarget.value)} className="col-12 col-md-8"/>
            </div>
            <div className="row">
            <label htmlFor="pass" className="col-12 col-md-4">Hasło:</label>
            <input type="password" required id="pass" value={pass} onChange={e=>setPass(e.currentTarget.value)} className="col-12 col-md-8"/>
            </div>
            <p className="error">{error}</p>
            <div className="row"><button className="btn btn-primary col-6 offset-3" onClick={login}>Zaloguj się</button></div>
            <p className="text-center">Nie masz jeszcze konta? <Link to="/register">Zarejestruj się.</Link></p>
        </div>}</>
    )
}
export default LoginForm