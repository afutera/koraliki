import { useState, useRef } from "react"
import {Link, Outlet, useLoaderData, useNavigate } from "react-router"
import { type JwtUser } from "../../interfaces/user"
import LoginService from "../../services/LoginService"
import { Dropdown } from "bootstrap"

const Layout = ({withLogin}:{withLogin: boolean})=>{ 
    const [user,setUser] = useState(useLoaderData<JwtUser|undefined>())
    const nav = useNavigate()
    const dropdownRef=useRef<HTMLLIElement|null>(null)

    const logout = () => {
        LoginService.logout()
        setUser(undefined)
        nav(0)
    }
    
    const onDropdown=()=>{
        if(dropdownRef.current!=null){
            var dropdown=new Dropdown(dropdownRef.current)
            dropdown.toggle()
        }
    }

    return(
    <><nav className='nav navbar navbar-expand headerFooterColor navbar-dark'>
        <span className="navbar-brand">
        <Link to="/galeria" >
        <img src="/favicon.svg" className="logo"/></Link>
        <span>Koraliki</span></span>
        <ul className="navbar-nav flex-grow-1">
            <li className="nav-item"><Link className="nav-link" to="/galeria">Galeria</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/edytor">Stwórz wzór</Link></li>
            {user?.isAdmin? <li className="nav-item"><Link className="nav-link" to="/admin">Administrator</Link></li>:<></>}
            {withLogin ? 
            (user ? <li className="nav-item dropdown ms-auto" ref={dropdownRef}>
                <button className="nav-link dropdown-toggle" role="button" data-toggle="dropdown" aria-expanded="false" onClick={onDropdown}>{user.username}</button>
                <ul className="dropdown-menu dropdown-menu-end">
                    <li className="dropdown-item"><Link to={"/user/"+user._id}>Mój profil</Link></li>
                    <li className="dropdown-item" onClick={logout}>Wyloguj</li>
                </ul>
            </li>
            : <><li className="nav-item ms-auto" ><Link className="nav-link" to="/login">Zaloguj się</Link></li>
            <li className="nav-item d-none d-md-block" ><Link className="nav-link" to="/register">Zarejestruj się</Link></li></>):<></>}
        </ul>
    </nav>
    <div className="content"><Outlet/></div>
    <footer className="headerFooterColor footer border-top">Praca inżynierska - A. Futera 2027 <Link to="/poradnik" className="footerlink">Poradnik</Link></footer>
    </>)
}

const MainLayout = ()=>{return (<Layout withLogin={true}/>)}
const AuthLayout = ()=>{return (<Layout withLogin={false}/>)}

export { MainLayout, AuthLayout}