
import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import {createBrowserRouter} from "react-router"

import {MainLayout, AuthLayout} from './components/Layout/MainLayout'

import TokenCookie from './utils/TokenCookie';

import { ErrorBoundary } from './components/ErrorBoundary';


const router=createBrowserRouter([{
  Component: MainLayout, loader: TokenCookie.getUser, ErrorBoundary: ErrorBoundary,
  children:[
    {index:true, lazy:()=>import("./routes/PublicGallery")},
    {path:"/galeria", lazy:()=>import("./routes/PublicGallery")},
    {path:"/user/:id", lazy:()=>import("./routes/UserProfile")},
    {path:"/galeria/:id", lazy:()=>import("./routes/PatternDetail")},
    {path:"/edytor/:id", lazy:()=>import("./routes/EditPage")},
    {path:"/edytor", lazy:()=>import("./routes/NewImageCreator")},
    {path:"/admin", lazy:()=>import("./routes/Admin")},
    {path:"/edycjapalet",lazy:()=>import("./routes/PaletteEdit")},
    {path:"/edycjapalet/:id",lazy:()=>import("./routes/PaletteEdit")},
    {path:"/edycjaprofilu",lazy:()=>import("./routes/EditProfile")},
    {path:"/poradnik", lazy:async()=>{const Component= (await import("./components/Docs")).default; return {Component}}}
  ]
},{
  Component: AuthLayout, ErrorBoundary: ErrorBoundary,
  children:[
    { path: "/register", lazy: async()=>{const Component=(await import("./components/Login/RegisterForm")).default; return {Component}}},
    { path: "/login", lazy: async()=>{const Component=(await import("./components/Login/LoginForm")).default; return {Component}}}
  ]
},
])

export default router
