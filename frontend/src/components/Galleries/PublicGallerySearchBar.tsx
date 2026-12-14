import {type PublicGallerySearchParams} from "../../../../shared/interfaces/searchParams.js"
import { useState, type ChangeEvent, useRef } from "react"
import { Collapse } from "bootstrap"
import { ColorPickerLoader, PaletteColorsLoader } from "../Editor/EditorPaletteLoaders"
import Modal, {ModalControl} from "../Modal"
import { type PaletteHeader, type PaletteColor } from "../../interfaces/palette"

export default function SearchBar({ onSearch}:{onSearch: (params: PublicGallerySearchParams)=>any}){

    const searchTypes = new Map<string,string>([["createdAt", "data dodania"],["updatedAt", "data aktualizacji"],["popular", "popularne"]])

    const [title, setTitle]=useState("")
    const [author, setAuthor]=useState("")
    const [minBoards,setMinBoards]=useState(0)
    const [maxBoards,setMaxBoards]=useState(0)
    const [orderBy, setOrderBy]=useState("createdAt")
    const [direction, setDirection]=useState<1|-1>(-1)
    const advancedSearch=useRef<HTMLDivElement|null>(null)
    const [advOpen, setAdvOpen]=useState(false)
    const [palettes,setPalettes] = useState<PaletteHeader[]|null>(null)
    const [colors,setColors] = useState<PaletteColor[]|null>(null)
    const [currentPalette, setCurrentPalette] = useState<string|null>(null)
    const [currentColor, setCurrentColor] = useState<string|null>(null)
    const [chosenColors,setChosenColors] = useState<PaletteColor[]>([])
    const [excludedColors,setExcludedColors] = useState<PaletteColor[]>([])
    const modalToggle=useRef<null|ModalControl>(null)
    const modalModeIsExclude=useRef(false)

    const onChangeOrderBy = (e:ChangeEvent<HTMLSelectElement>) =>{
        setOrderBy(searchTypes.has(e.currentTarget.value) ? e.currentTarget.value:"createdAt")
    }
    const onChangeSortOrder = (e:ChangeEvent<HTMLSelectElement>) =>{
        setDirection(e.currentTarget.value=="1" ? 1:-1)
    }

    const onClickSearch = ()=>{
        const criteria:PublicGallerySearchParams = {sortOrder: direction, sort: orderBy, withColors: chosenColors.map(x=>x._id!), withoutColors: excludedColors.map(x=>x._id!)}
        if(title.length>0) criteria.title=title
        if(author.length>0) criteria.author=author
        if(minBoards>0) criteria.minBoards=minBoards
        if(maxBoards>0) criteria.maxBoards=maxBoards

        onSearch(criteria)
    }
    const onDropdown = ()=>{
        var bsCollapse = new Collapse(advancedSearch.current!, {toggle: advOpen})
        advOpen ? bsCollapse.hide() : bsCollapse.show()
        setAdvOpen(!advOpen)
    }
    const onSetMinSize =(e:ChangeEvent<HTMLInputElement>)=>{
        const asint=parseInt(e.currentTarget.value)
        setMinBoards(Math.max((maxBoards>0 ? Math.min(maxBoards,asint):asint),0))
    }
    const onSetMaxSize =(e:ChangeEvent<HTMLInputElement>)=>{
        const asint=parseInt(e.currentTarget.value)
        setMaxBoards(Math.max(Math.max(asint,minBoards),0))
    }
    const loadPalettes = async ()=>{
        if(palettes==null){
            const result=await ColorPickerLoader()
            if(result.isSuccess && result.colors.length>0){
                setCurrentColor(result.colors[0]._id!)
                setCurrentPalette(result.palettes[0]._id!)
                setPalettes(result.palettes)
                setColors(result.colors)
                return true
            }
            setCurrentColor(null)
            setCurrentPalette(null)
            setPalettes(null)
            setColors(null)
            alert("Błąd przy ładowaniu kolorów: "+result.error+". Filtrowanie po kolorze chwilowo niedostępne.")
            return false
        }
        if(colors==null){
            const result = await PaletteColorsLoader(palettes[0]._id!)
            if(result.isSuccess && result.colors.length>0){
                setCurrentColor(result.colors[0]._id!)
                setColors(result.colors)
                return true
            }
            setCurrentColor(null)
            setColors(null)
            alert("Błąd przy ładowaniu kolorów: "+result.error+". Filtrowanie po kolorze chwilowo niedostępne.")
            return false
        }
        return true
    }
    const onFilterWithColors=async ()=>{
        if(!(await loadPalettes())) return
        modalModeIsExclude.current=false
        modalToggle.current?.show()
    }
    const onFilterWitoutColors=async ()=>{
        if(!(await loadPalettes())) return
        modalModeIsExclude.current=true
        modalToggle.current?.show()
    }
    const onModalConfirm=()=>{
        const color = colors?.find(x=>x._id==currentColor)
        if(color!==undefined){
            if(modalModeIsExclude.current){
                if(excludedColors.find(x=>x._id==currentColor)==undefined)  setExcludedColors([...excludedColors, color])
            }else if(chosenColors.find(x=>x._id==currentColor)==undefined)  setChosenColors([...chosenColors, color])
        }
        modalToggle.current?.close()
    }
    const onChangePalette=async(e:ChangeEvent<HTMLSelectElement>)=>{
        setCurrentPalette(e.currentTarget.value)
         const result = await PaletteColorsLoader(e.currentTarget.value)
            if(result.isSuccess && result.colors.length>0){
                setCurrentColor(result.colors[0]._id!)
                setColors(result.colors)
                return true
            }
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
        <button className="btn btn-secondary m-1" onClick={onDropdown} aria-expanded="false" aria-controls="advancedSearch">Zaawansowane &#x23F7;</button></div>
        <div className="collapse row justify-content-start box" id="advancedSearch" ref={advancedSearch}>
            <div className="col-12 col-md-6 my-1">
            <label className="col-3" htmlFor="minsize">Rozmiar: od</label><input type="number" id="minsize" value={minBoards>0 ? minBoards.toString():""} onChange={onSetMinSize}/>
            <label htmlFor="maxsize">do</label><input type="number" id="maxsize" value={maxBoards>0 ? maxBoards.toString():""} onChange={onSetMaxSize}/>
            </div>
            <div className="col-12 col-md-6 my-1">
            <label className="col-3" htmlFor="author">Autor:</label><input id="author" className="col-9" value={author} onChange={(e)=>setAuthor(e.currentTarget.value)}/>
            </div>
            <div className="col-12 col-md-6 my-1">
            <label className="col-3">Zawierające kolory:</label>{
                chosenColors.map(x=><span className="colorTag mx-1" key={"WITH_"+x._id}><span style={{backgroundColor:x.rgb, border:x.needsBorder?"1px solid black":"none"}}>&nbsp;&nbsp;</span> {x.name}</span>)
            }<button className="btn btn-secondary" onClick={onFilterWithColors}>+</button>
            </div>
            <div className="col-12 col-md-6 my-1">
            <label className="col-3">Niezawierające kolorów:</label>{
                excludedColors.map(x=><span className="colorTag mx-1" key={"WITH_"+x._id}><span style={{backgroundColor:x.rgb, border:x.needsBorder?"1px solid black":"none"}}>&nbsp;&nbsp;</span> {x.name}</span>)
            }<button className="btn btn-secondary" onClick={onFilterWitoutColors}>+</button>
            </div>
        </div>
        <Modal id="paletteModal" title="Dodaj kolor" text={
            <div>
                <div><label htmlFor="colorFilterPalette" className="col-2">Paleta:</label><select id="colorFilterPalette" value={currentPalette??""} onChange={onChangePalette}>
                {
                    palettes?.map(p=><option value={p._id} key={"PALETTE_"+p._id}>{p.name}</option>)
                }
                </select></div>
                <div><label htmlFor="colorFilterColor" className="col-2">Kolor:</label><select id="colorFilterColor" value={currentColor ?? ""} onChange={(e)=>setCurrentColor(e.currentTarget.value)}>
                {
                    colors?.map(c=><option value={c._id} key={"COLOR_"+c._id}>{c.name}</option>)
                }
                </select><span style={{color:colors?.find(x=>x._id==currentColor)?.rgb, border:colors?.find(x=>x._id==currentColor)?.needsBorder?"1px solid black":"none"}}>&#9632;</span></div>
            </div>
        }  onClose={()=>{}} onConfirm={onModalConfirm} getToggle={(m)=>{modalToggle.current=m}}/>
        </div>)
}
