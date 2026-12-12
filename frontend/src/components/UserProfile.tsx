import { useLoaderData, useParams, useNavigate, type LoaderFunctionArgs, Link } from "react-router"
import type { PublicUser } from "@interfaces/user"
import { ProfileGallery, type GalleryState } from "./Galleries/ProfileGallery"
import UserProfileService from "@services/UserProfileService"
import { isBackendError } from "@interfaces/errors"
import ErrorScreen from "./ErrorScreen"

export const UserProfileLoader = async({params}:LoaderFunctionArgs):Promise<{isSuccess: boolean, error: string, user: PublicUser|undefined, authorOf: GalleryState, favouritePatterns: GalleryState, isMe: boolean, patternCount: number}>=>{
    if(params.id===undefined){
        const msg = {isSuccess: false, error: "Brak parametru ID użytkowika"}
        const gallery = {...msg, results: {pageNo: 0, pageCount: 0, results:[]}}
        return {...msg, user:undefined, authorOf: gallery, favouritePatterns: gallery, isMe: false, patternCount:0}
    }
    const result = await UserProfileService.GetProfile(params.id)
    if(isBackendError(result)) {
        const msg = {isSuccess: false, error:result.statusCode+" - "+result.message}
        const gallery = {...msg, results: {pageNo: 0, pageCount: 0, results:[]}}
        return {...msg, user:undefined, authorOf: gallery, favouritePatterns: gallery, isMe: false, patternCount:0}
    }
    const msg = {isSuccess: true, error:""}
    return {...msg, user: result.user, authorOf: {...msg, results: result.authorOf}, favouritePatterns: {...msg, results: result.favouritePatterns}, isMe: result.isMe, patternCount: result.patternCount}
}

export function UserProfile(){
    const {error, user, isMe, patternCount} = useLoaderData<{isSuccess: boolean, error: string, user: PublicUser|undefined, isMe: boolean, patternCount: number}>()
    const nav=useNavigate()

    return(
        <>{
            user ? <div className="container-fluid">
                <div className="row box m-1">
                    <h2 className="col-10">{user.username}</h2>
                    {isMe ? <Link to="/edycjaprofilu" className="btn btn-secondary col-1 m-1 ms-auto">Edytuj</Link>:<></> }
                    <p>{user.description}</p>
                    <p><strong>Dołączył dnia:</strong> {user.createdAt.toLocaleDateString()}</p>
                    <p><strong>Liczba stworzonych wzorów publicznych:</strong> {patternCount}</p>
                </div>
                <ProfileGallery />
            </div>:<ErrorScreen action="ładowaniu profilu" errorMsg={error} onTryAgain={()=>nav(0)}/>
        }</>
    )
}