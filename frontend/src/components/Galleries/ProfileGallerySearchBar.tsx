import {type UserGallerySearchParams} from "@shared/interfaces/searchParams.js"
import { useState, type ChangeEvent } from "react"

export default function SearchBar({allowPrivate, onSearch}:{allowPrivate: boolean, onSearch: (params: UserGallerySearchParams)=>any}){

    const searchTypes = new Map<string,string>([["createdAt", "data dodania"],["updatedAt", "data aktualizacji"],["popular", "popularne"]])
    const publicTypes = new Map<string,string>([["*", "wszystkie"],["true", "publiczne"],["false", "prywatne"]])

    const [title, setTitle]=useState("")
    const [orderBy, setOrderBy]=useState("createdAt")
    const [direction, setDirection]=useState<1|-1>(-1)
    const [publicVal, setPublic]=useState("*")

    const onChangeOrderBy = (e:ChangeEvent<HTMLSelectElement>) =>{
        setOrderBy(searchTypes.has(e.currentTarget.value) ? e.currentTarget.value:"createdAt")
    }
    const onChangeSortOrder = (e:ChangeEvent<HTMLSelectElement>) =>{
        setDirection(e.currentTarget.value=="1" ? 1:-1)
    }
    const onChangePublic = (e:ChangeEvent<HTMLSelectElement>) =>{
        setPublic(publicTypes.has(e.currentTarget.value) ? e.currentTarget.value:"*")
    }

    const onClickSearch = ()=>{
        const criteria:UserGallerySearchParams = {sortOrder: direction, sort: orderBy}
        if(title.length>0) criteria.title=title
        if(allowPrivate && publicVal!="*") criteria.isPublic = publicVal==="true"
        console.log(criteria)
        onSearch(criteria)
    }

    return (<div className="row justify-content-center my-1 searchBar text-center">
        <div className="col-12 col-lg-4 align-middle"><label htmlFor="titleSearch" className="col-3 d-inline-block">Szukaj:</label>
        <input id="titleSearch" className="col-8 my-1" value={title} onChange={(e)=>setTitle(e.currentTarget.value)}/></div>
        <div className="col-12 col-lg-3 align-middle"><label htmlFor="orderBy" className="col-3 d-inline-block">Sortuj wg:</label>
        <select id="orderBy" className="col-4 my-1" value={orderBy} onChange={onChangeOrderBy}>
            {[...searchTypes].map(t => <option key={"orderBy"+t[0]} value={t[0]}>{t[1]}</option>)}
        </select><select className="col-4 my-1" value={direction} onChange={onChangeSortOrder}>
            <option value="1">Rosnąco</option><option value="-1">Malejąco</option>
        </select></div>
        {
            allowPrivate ? <div  className="col-10 col-lg-3 align-middle"><label htmlFor="public" className="col-3 col-lg-4 d-inline-block">Dostępność:</label>
        <select id="public" className="col-6 my-1" value={publicVal} onChange={onChangePublic}>
            {[...publicTypes].map(t => <option key={"orderBy"+t[0]} value={t[0]}>{t[1]}</option>)}
        </select></div>:<></>
        }
        <button className="btn btn-secondary col-1 my-1 p-0" aria-label="szukaj" onClick={onClickSearch}>&#x2315;</button>
    </div>)
}