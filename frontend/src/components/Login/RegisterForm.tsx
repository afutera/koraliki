import LoginService from "../../services/LoginService"
import TokenCookie from "../../utils/TokenCookie"
import { useState, type ChangeEvent } from "react"
import { Link, useNavigate } from "react-router"
import AlreadyLoggedIn from "./AlreadyLoggedIn"
import validatePasswordComplexity from "../../utils/ValidatePasswordComplexity"

const NO_ERRORS= {general:"", email:"", username:"", password:"", repeatPassword:""}
const RegisterForm = ()=>{

    const loggedIn  = TokenCookie.getToken()
    const [errors, setErrors] = useState({...NO_ERRORS})
    const [email, setEmail] = useState("")
    const [name, setName] = useState("")
    const [pass, setPass] = useState("")
    const [pass2, setPass2] = useState("")
    const [passwordCorrect, setPasswordCorrect] = useState(false)
    const nav = useNavigate()

    const onChangePassword = (e: ChangeEvent<HTMLInputElement>) =>{
        const value = e.currentTarget.value
        const newErrors = {...errors}
        const valid = validatePasswordComplexity(value)
        if(valid.ok){
            newErrors.password=""
            setPasswordCorrect(true)
            newErrors.repeatPassword= value===pass2 ? "":"Hasła są różne"
        } else {
            setPasswordCorrect(false)
            newErrors.password=valid.msg
        }
        setPass(value)
        setErrors(newErrors)
    }
    const onChangePassword2 = (e: ChangeEvent<HTMLInputElement>) =>{
        const value = e.currentTarget.value
        const newErrors = {...errors}
        newErrors.repeatPassword= value===pass ? "":"Hasła są różne"
        setPass2(value)
        setErrors(newErrors)
    }

    const register = async ()=>{
        if(passwordCorrect && pass===pass2){
            const result = await LoginService.register(email,name,pass,pass2)
            if(typeof(result)=="string") {
                nav("/")
            }else{
                const newErrors = {...NO_ERRORS}
                switch(result.field){
                    case "email": newErrors.email = result.message; break;
                    case "username": newErrors.username = result.message; break;
                    case "password": newErrors.password = result.message; break;
                    case "repeatPassword": newErrors.repeatPassword = result.message; break;
                    default: newErrors.general = result.message
                }
                setErrors(newErrors)
            }
        }
    }

    return( 
        <>{ loggedIn ? <AlreadyLoggedIn/>
        :<div className="container">
            <h2 className="text-center">Zarejestruj się</h2>
            <div className="row">
            <label htmlFor="email" className="col-12 col-md-4">E-mail (używany przy logowaniu):</label>
            <input type="email" required id="email" value={email} onChange={e=>setEmail(e.currentTarget.value)} className="col-12 col-md-8"/>
            <p className="error">{errors.email}</p>
            </div>
            <div className="row">
            <label htmlFor="username" className="col-12 col-md-4">Nick (widoczny dla innych użytkowników):</label>
            <input type="text" required id="username" value={name} onChange={e=>setName(e.currentTarget.value)} className="col-12 col-md-8"/>
            <p className="error">{errors.username}</p>
            </div>
            <div className="row">
            <label htmlFor="pass" className="col-12 col-md-4">Hasło:</label>
            <input type="password" required id="pass" value={pass} onChange={onChangePassword} className="col-12 col-md-8"/>
            <p className="error">{errors.password}</p>
            </div>
            <div className="row">
            <label htmlFor="pass2" className="col-12 col-md-4">Powtórz hasło:</label>
            <input type="password" required id="pass2" value={pass2} onChange={onChangePassword2} className="col-12 col-md-8"/>
            <p className="error">{errors.repeatPassword}</p>
            </div>
            <p>Reguły haseł:
                <ul><li>Długość co najmniej 10 znaków</li>
                <li>Co najmniej 1 duża litera</li>
                <li>Co najmniej 1 cyfra</li>
                <li>Co najmniej 1 znak specjalny</li></ul>
            </p>
            <p className="error">{errors.general}</p>
            <div className="row"><button className="btn btn-primary col-6 offset-3" onClick={register}>Zarejestruj się</button></div>
            <p className="text-center">Masz już konto? <Link to="/login">Zaloguj się.</Link></p>
        </div>}</>
    )
}
export default RegisterForm