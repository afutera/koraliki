
import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css';
import {createBrowserRouter} from "react-router"
import {PublicGallery, PublicPatternsLoader} from '@components/Galleries/PublicGallery'
import {EditPage, EditPageLoader} from '@components/EditPage'
import {NewImageCreator} from '@components/Editor/NewImageCreator'
import { PaletteLoader } from '@components/Editor/EditorPaletteLoaders';
import {MainLayout, AuthLayout} from '@components/Layout/MainLayout'
import { PatternDetail, PatternDetailLoader } from '@components/PatternDetail/PatternDetails';
import RegisterForm  from '@components/Login/RegisterForm';
import LoginForm  from '@components/Login/LoginForm';
import TokenCookie from './utils/TokenCookie';
import { RedirectIfNotLoggedIn } from './utils/RedirectIfNotLoggedIn';
import { UserProfile, UserProfileLoader } from '@components/UserProfile';
import { ErrorBoundary } from '@components/ErrorBoundary';
import {AdminPanel} from '@components/Admin/AdminPanel'
import { AdminPaletteLoader } from '@components/Admin/PaletteViewer';
import { PaletteEdit, PaletteEditLoader } from '@components/Admin/PaletteEdit';

const router=createBrowserRouter([{
  Component: MainLayout, loader: TokenCookie.getUser, ErrorBoundary: ErrorBoundary,
  children:[
    {index:true, Component: PublicGallery, loader: PublicPatternsLoader},
    {path:"/galeria", Component: PublicGallery, loader: PublicPatternsLoader},
    {path:"/user/:id", Component: UserProfile, loader: UserProfileLoader},
    {path:"/galeria/:id", Component: PatternDetail, loader: PatternDetailLoader},
    {path:"/edytor/:id", Component: EditPage, loader: async (req)=>{RedirectIfNotLoggedIn();  return await EditPageLoader(req)},},
    {path:"/edytor", Component: NewImageCreator, loader: async () => {RedirectIfNotLoggedIn(); return await PaletteLoader()}},
    {path:"/admin", Component: AdminPanel, loader: AdminPaletteLoader},
    {path:"/edycjapalet",Component: PaletteEdit, loader: PaletteEditLoader},
    {path:"/edycjapalet/:id",Component: PaletteEdit, loader: PaletteEditLoader}
  ]
},{
  Component: AuthLayout, ErrorBoundary: ErrorBoundary,
  children:[
    { path: "/register", Component: RegisterForm},
    { path: "/login", Component: LoginForm}
  ]
},
])

export default router
