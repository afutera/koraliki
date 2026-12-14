import {useState, type MouseEvent} from "react"
import GalleryPatternService from "../../services/GalleryPatternsService"
import type GalleryResponse from "../../interfaces/GalleryResponse"
import MyPatternThumbnail from "../GalleryThumbnails/MyPatternThumbnail"
import {isBackendError } from "../../interfaces/errors"
import {useLoaderData, useParams} from "react-router"
import PageControl from "./PageControl"
import ProfileGallerySearchBar from "./ProfileGallerySearchBar"
import type { UserGallerySearchParams } from "../../../../shared/interfaces/searchParams"
import PublicPatternThumbnail from "../GalleryThumbnails/PublicPatternThumbnail"
import TokenCookie from "../../utils/TokenCookie"
import FavouriteService from "../../services/FavouriteService"


export type GalleryState = {isSuccess: boolean,results: GalleryResponse, error: string}


export const LoadProfileAuthorGallery=async (id: string|undefined, page: number|undefined, filter: UserGallerySearchParams): Promise<GalleryState>=>{
        if(id===undefined) return {isSuccess: false, error: "Brak parametru", results: {pageCount: 0, pageNo: 1, results: []}}
        const r=await GalleryPatternService.GetAllUserPatterns(id,page,filter)
        if(isBackendError(r)) {
            return {isSuccess: false, results: {pageCount: 0, pageNo: 1, results: []}, error: `Błąd ${r.statusCode} - ${r.message}`}
        }
        else{
            return {isSuccess: true, error: "", results: r}
        }
}
export const LoadProfileFavGallery=async (id: string|undefined, page: number|undefined, filter: UserGallerySearchParams): Promise<GalleryState>=>{
        if(id===undefined) return {isSuccess: false, error: "Brak parametru", results: {pageCount: 0, pageNo: 1, results: []}}
        const r=await GalleryPatternService.GetUserFavouritePatterns(id,page,filter)
        if(isBackendError(r)) {
            return {isSuccess: false, results: {pageCount: 0, pageNo: 1, results: []}, error: `Błąd ${r.statusCode} - ${r.message}`}
        }
        else{
            return {isSuccess: true, error: "", results: r}
        }
}


export const ProfileGallery = ()=>{
    const {authorOf: loaded, isMe} = useLoaderData<{authorOf:GalleryState, isMe: boolean}>()
    const [favTab,setFavTab] = useState(false)
    const [error, setError] = useState<string>(loaded.error)
    const [results, setResults] = useState(loaded.results)
    const [currentFilter,setCurrentFilter] = useState<UserGallerySearchParams>({})
    const me = TokenCookie.getUser()

    const params = useParams()
    const setState = (x:GalleryState)=>{
        setResults(x.results); setError(x.error)
    }

    const onDelete=(id: string)=>{
        if(!window.confirm("Czy na pewno chcesz nieodwracalnie usunąć wzór?")) return
        GalleryPatternService.DeletePattern(id).then(x=>{
            if(isBackendError(x)) setError(`Błąd usuwania ${x.statusCode} - ${x.message}`)
            else LoadCorrectTab(results.pageNo,currentFilter)
        })
    }

    const onCopy=(id: string)=>{
        GalleryPatternService.CopyPattern(id).then(x=>{
            if(isBackendError(x)) setError(`Błąd kopiowania ${x.statusCode} - ${x.message}`)
            else LoadCorrectTab(results.pageNo,currentFilter)
        })
    }

    const onChangePage=async (page: number)=>{
        await LoadCorrectTab(page,currentFilter)
    }
    const onSearch=(filter: UserGallerySearchParams)=>{
        setCurrentFilter(filter)
        LoadCorrectTab(1,filter)
    }
    const changeTab = (e: MouseEvent<HTMLButtonElement>)=>{
        const fav = e.currentTarget.id=="favtabbtn"
        setFavTab(fav)
        if(fav) LoadProfileFavGallery(params.id,1,currentFilter).then(y=>{setState(y)})
        else LoadProfileAuthorGallery(params.id,1,currentFilter).then(y=>{setState(y)})
    }
    const onFav =(id: string, fav: boolean)=>{
        FavouriteService.setFavourite(id,fav).then(res=>{
            if(res===true){
                const pattern = results.results.find(p=>p._id===id)
                if(pattern!==undefined) {
                    pattern.favourite = fav
                    setResults({...results})
                }
            } else setError(res.message)
        })
    }

    const LoadCorrectTab = (page: number|undefined, filter: UserGallerySearchParams)=>{
        if(favTab) return LoadProfileFavGallery(params.id,page,filter).then(y=>{setState(y)})
        else return LoadProfileAuthorGallery(params.id,page,filter).then(y=>{setState(y)})
    }

    return (<div className="Gallery">
        <button className={"btn mx-1 "+(favTab?" btn-secondary":"btn-primary")} 
            onClick={changeTab} id="authortabbtn">Dzieła użytkownika</button>
        <button className={"btn mx-1 "+(favTab?" btn-primary":"btn-secondary")} 
            id="favtabbtn" onClick={changeTab}>Ulubione</button>
        <h2 className="text-center">{favTab ? "Ulubione użytkownika":"Wzory użytkownika"}</h2>
        <ProfileGallerySearchBar allowPrivate={isMe && !favTab} onSearch={onSearch}/>
        <PageControl current={results.pageNo} pageCount={results.pageCount} onChangePage={onChangePage}/>
        <div className="row justify-content-start">{
            results.results.length==0 && error==="" ? <p>Nic tu jeszcze nie ma.</p>:
            results.results.map(x=> (isMe && !favTab)? 
                <MyPatternThumbnail key={"pattern_"+x._id} pattern={x} onDelete={onDelete} onCopy={onCopy}/>
                :<PublicPatternThumbnail key={"pattern_"+x._id} pattern={x} 
                    currentUserId={me===undefined ? undefined:me._id} onFav={onFav}/>
            )
        }
        </div>
        <p>{error}</p>
    </div>)
}
