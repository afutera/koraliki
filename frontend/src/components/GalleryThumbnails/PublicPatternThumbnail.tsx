import ReadOnlyCanvas from "../../components/ReadOnlyCanvas"
import type { ShortPattern } from "../../interfaces/pattern"
import "./GalleryThumbnails.css"
import { useNavigate } from "react-router"

interface PublicPatternThumbnailProps{
    pattern: ShortPattern, 
    onFav: (id: string, setTo: boolean)=>void, 
    currentUserId: string|undefined
}

const PublicPatternThumbnail = ({pattern, onFav, currentUserId}: PublicPatternThumbnailProps)=>{

    const nav=useNavigate()

    const onClickFav=()=>{
        if(pattern._id!==undefined) onFav(pattern._id,!pattern.favourite)
    }
    const onClickOpen=()=>{
        if(pattern._id!==undefined) nav("/galeria/"+pattern._id)
    }

    return (<div className="col-4 col-md-3 col-lg-2 text-center"><div className="PatternThumbnail">
        <ReadOnlyCanvas pattern={pattern}/>
        <p className="title">{pattern.title}</p>
        <span>Autor: {pattern.authorName}</span>
        <span>&#9734;{pattern.rating}</span>
        <p>
            <button onClick={onClickOpen}>Otwórz</button><button onClick={onClickFav} 
            title={currentUserId===pattern.author? "Nie możesz dodać własnego wzoru do ulubionych":""}
            disabled={currentUserId===pattern.author||currentUserId===undefined}>
                {pattern.favourite ? "Usuń z ulubionych":"Do ulubionych"}</button>
        </p>
    </div></div>)
}

export default PublicPatternThumbnail
