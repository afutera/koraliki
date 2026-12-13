import {useState} from "react"
import GalleryPatternService from "../../services/GalleryPatternsService"
import type GalleryResponse from "../../interfaces/GalleryResponse"
import {isBackendError, type BackendError } from "../../interfaces/errors"
import {useLoaderData} from "react-router"
import PageControl from "./PageControl"
import PublicPatternThumbnail from "../GalleryThumbnails/PublicPatternThumbnail"
import PublicGallerySearchBar from "./PublicGallerySearchBar"
import TokenCookie from "../../utils/TokenCookie"
import { type PublicGallerySearchParams } from "../../../../shared/interfaces/searchParams"
import FavouriteService from "../../services/FavouriteService"

export type GalleryState = {isSuccess: boolean,results: GalleryResponse, error: string}

export const PublicPatternsLoader=(): Promise<GalleryState>=>{
    return LoadPublicGallery()
}

const LoadPublicGallery=async (): Promise<GalleryState>=>{
        const r=await GalleryPatternService.GetAllPatterns(undefined,{})
        if(isBackendError(r)) {
            return {isSuccess: false, results: {pageCount: 0, pageNo: 1, results: []}, error: `Błąd ${r.statusCode} - ${r.message}`}
        }
        else{
            return {isSuccess: true, error: "", results: r}
        }
}


export const PublicGallery = ()=>{
    const loaded = useLoaderData<GalleryState>()
    const [error, setError] = useState<string>(loaded.error)
    const [results, setResults] = useState(loaded.results)
    const user = TokenCookie.getUser()
    const [currentFilter,setCurrentFilter] = useState<PublicGallerySearchParams>({})

    const setState = (x:GalleryResponse|BackendError)=>{
        if(isBackendError(x)){
            setResults({results:[],pageCount:0,pageNo:0}); setError(x.message)
        }
        else{
            setResults(x); setError("")
        }
    }

    const onFav =(id: string, fav: boolean)=>{
            FavouriteService.setFavourite(id,fav).then(res=>{
                if(res===true){
                    const pattern = results.results.findIndex(p=>p._id===id)
                    if(pattern!==-1) {
                        results.results[pattern] = {...results.results[pattern], favourite: fav}
                        setResults({...results})
                    }
                } else setError(res.message)
            })
        }

    const onSearch=async (params:PublicGallerySearchParams)=>{
        setCurrentFilter(params)
        setState(await GalleryPatternService.GetAllPatterns(1,params))
    }
    const onChangePage = async (page:number) =>{
        setState(await GalleryPatternService.GetAllPatterns(page,currentFilter))
    }

    return (<div className="Gallery container-fluid">
        <h2 className="text-center">Galeria</h2>
        <PublicGallerySearchBar onSearch={onSearch}/>
        <PageControl current={results.pageNo} pageCount={results.pageCount} onChangePage={onChangePage}/>
        <div className="row justify-content-start">{
            results.results.length==0 && error==="" ? <p>Nic tu jeszcze nie ma.</p>:
            results.results.map(x=>
                <PublicPatternThumbnail key={"pattern_"+x._id} pattern={x} onFav={onFav} currentUserId={user===undefined? undefined:user._id}/>
            )
        }
        </div>
        <p>{error}</p>
    </div>)
}
