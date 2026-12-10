import {type UserGallerySearchParams} from "@shared/interfaces/searchParams.js"
import { useState, type ChangeEvent } from "react"

export default function SearchBar({ onSearch}:{onSearch: (params: UserGallerySearchParams)=>any}){

    const searchTypes = new Map<string,string>([["createdAt", "data dodania"],["updatedAt", "data aktualizacji"],["popular", "popularne"]])

    const [title, setTitle]=useState("")
    const [orderBy, setOrderBy]=useState("createdAt")
    const [direction, setDirection]=useState<1|-1>(-1)

    const onChangeOrderBy = (e:ChangeEvent<HTMLSelectElement>) =>{
        setOrderBy(searchTypes.has(e.currentTarget.value) ? e.currentTarget.value:"createdAt")
    }
    const onChangeSortOrder = (e:ChangeEvent<HTMLSelectElement>) =>{
        setDirection(e.currentTarget.value=="1" ? 1:-1)
    }

    const onClickSearch = ()=>{
        const criteria:UserGallerySearchParams = {sortOrder: direction, sort: orderBy}
        if(title.length>0) criteria.title=title
        onSearch(criteria)
    }

    return (<div className="row justify-content-center my-1 searchBar text-center m-1">
        <div className="col-12 col-md-4 align-middle"><label htmlFor="titleSearch" className="col-3 d-inline-block">Szukaj:</label>
        <input id="titleSearch" className="col-8 p-1 m-1" value={title} onChange={(e)=>setTitle(e.currentTarget.value)} /></div>
        <div className="col-12 col-md-5 align-middle"><label htmlFor="orderBy" className="col-3">Sortuj wg:</label>
        <select id="orderBy" className="col-4 my-1 p-1" value={orderBy} onChange={onChangeOrderBy}>
            {[...searchTypes].map(t => <option key={"orderBy"+t[0]} value={t[0]}>{t[1]}</option>)}
        </select><select className="col-4 my-1 p-1" value={direction} onChange={onChangeSortOrder}>
            <option value="1">Rosnąco</option><option value="-1">Malejąco</option>
        </select>
        <button className="btn btn-secondary m-1" aria-label="szukaj" onClick={onClickSearch}>&#x2315;</button></div>
        <div className="col-12 col-md-3">
        <button className="btn btn-secondary m-1" aria-label="zaawansowane" onClick={onClickSearch}>Zaawansowane &#x23F7;</button></div>
    </div>)
}