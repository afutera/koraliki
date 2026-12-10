import {useState} from "react"
import GalleryPatternService from "../../services/GalleryPatternsService"
import type GalleryResponse from "@interfaces/GalleryResponse"
import {isBackendError } from "@interfaces/errors"
import {useLoaderData, useParams} from "react-router"
import PageControl from "./PageControl"
import PublicPatternThumbnail from "@components/GalleryThumbnails/PublicPatternThumbnail"
import PublicGallerySearchBar from "./PublicGallerySearchBar"
import TokenCookie from "../../utils/TokenCookie"

export type GalleryState = {isSuccess: boolean,results: GalleryResponse, error: string}

export const PublicPatternsLoader=(): Promise<GalleryState>=>{
    return LoadPublicGallery()
}

const LoadPublicGallery=async (): Promise<GalleryState>=>{
        const r=await GalleryPatternService.GetAllPatterns()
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

    const params = useParams()
    const setState = (x:GalleryState)=>{
        setResults(x.results); setError(x.error)
    }

    const onFav=(id: string)=>{
        console.log("fav")
    }

    return (<div className="Gallery container-fluid">
        <h2 className="text-center">Galeria</h2>
        <PublicGallerySearchBar onSearch={()=>{}}/>
        <PageControl current={results.pageNo} pageCount={results.pageCount} onChangePage={async (a: number)=>{}}/>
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
