import type EditPanelProps from "../../interfaces/EditPanelProps"
import { type EditorTools, isEditorTool} from "../../interfaces/enums"
import { useRef, useState, type ChangeEvent, type MouseEvent,  } from "react"
import { useLoaderData } from "react-router"
import {LayerTypeIcon, LayerIcon, ToolTypeIcon, BigDeleteImgIcon, BigAddImgIcon, BigAddColorIcon } from "./Icons"
import { type LoaderDataWithPicker,PaletteColorsLoader} from "./EditorPaletteLoaders"
import Modal, {ModalControl} from "../Modal"


const toolBtns: EditorTools[] = ["Drag","ZoomIn","ZoomOut","Save","Pencil","Line","Fill","Erase","ImgDrag","ImgScale","ImgDelete"]

const EditPanel = ({pattern, activeColor, activeTool, activeLayer, onColorChange, onToolChange, onNewColor, onRename, onSetPublic, onAddPicture, onDeletePicture, onChangeLayer, onSaveBtnClicked, saveStatus}:EditPanelProps) =>{

    const {colorpicker} = useLoaderData<LoaderDataWithPicker>()

    const colorIndex = Math.max(pattern.colors.findIndex(x=>x.index==activeColor.index),0)
    const [activePalette, setActivePalette] = useState(colorpicker.palettes.length>0? colorpicker.palettes[0]._id:"")
    const [paletteColors, setPaletteColors] = useState(colorpicker.colors)
    const [activePaletteColor, setActivePaletteColor] = useState(colorpicker.isSuccess && colorpicker.colors.length>0? colorpicker.colors[0]._id:"")
    const [error, setError] = useState(colorpicker.error)
    const [file, setFile] = useState<File|null>(null)
    const fileinputref=useRef<HTMLInputElement>(null)
    const modalToggle=useRef<null|ModalControl>(null)

    const onColorArrowsClick = (e:MouseEvent<HTMLButtonElement>)=>{
        e.preventDefault();
        if(e.currentTarget.id=="kolorWstecz") onColorChange(pattern.colors[Math.max(0,colorIndex-1)])
        else onColorChange(pattern.colors[Math.min(pattern.colors.length-1,colorIndex+1)])
    }

    const onColorClicked = (e:MouseEvent<HTMLButtonElement>)=>{
        e.preventDefault();
        const color = pattern.colors.findIndex(x=>x.idInPalettes!.toString()===e.currentTarget.id)
        if(color!=-1) {
            onColorChange(pattern.colors[color])
        }
    }

    const onToolClicked = (e:MouseEvent<HTMLButtonElement>)=>{
        e.preventDefault();
        if(e.currentTarget.id==="Save") onToolClickedSave()
        else if(isEditorTool(e.currentTarget.id)){
            onToolChange(e.currentTarget.id)
            if(e.currentTarget.id=="ImgDrag"||e.currentTarget.id=="ImgScale"||e.currentTarget.id=="ImgDelete") onChangeLayer("Images")
            else if(e.currentTarget.id=="Pencil"||e.currentTarget.id=="Drag"||e.currentTarget.id=="Fill"||e.currentTarget.id=="Erase") onChangeLayer("Beads")
        }
    }
    const onToolClickedSave= async()=>{
        const res=await onSaveBtnClicked()
        if(res===undefined) setError("")
        else setError(res.message)
    }
    const onPaletteChanged = async (e:ChangeEvent<HTMLSelectElement>) =>{
        e.preventDefault();
        setActivePalette(e.currentTarget.value)
        const pal = colorpicker.palettes.find(x=>x._id===e.currentTarget.value)
        if(pal===undefined){
            setError("Brak palety")
            setPaletteColors([])
            setActivePaletteColor("")
        }else{
            const p = await PaletteColorsLoader(pal!._id!);
            setError(p.error)
            setPaletteColors(p.colors)
            setActivePaletteColor(p.colors.length>0? p.colors[0]._id:"")
        }
    }
    const onPaletteColorChanged = (e:ChangeEvent<HTMLSelectElement>) =>{
        e.preventDefault();
        setActivePaletteColor(e.currentTarget.value)
    }
    const onAddColorModal=()=>{
        modalToggle.current?.show()
    }
    const onNewColorAdded=()=>{
        modalToggle.current?.close()
        const color = paletteColors.find(x=>x._id==activePaletteColor)
        if(color!==undefined){
            onNewColor(color);
        }
    }
    const onNameChanged=(e:ChangeEvent<HTMLInputElement>)=>{
        e.preventDefault();
        const res=onRename(e.currentTarget.value)
        if(res===undefined) setError("")
        else setError(res.message)
    }
    const onPublicChanged=(e:ChangeEvent<HTMLInputElement>)=>{
        //e.preventDefault(); //Problemy z rerenderowaniem po zmianie stanu
        const c=e.currentTarget.checked
        onSetPublic(c)
    }
    const ReadLoadedFile=(e: ChangeEvent<HTMLInputElement>)=>{
        if(e.target.files===null||e.target.files.length===0) setFile(null)
        else setFile(e.target.files[0])
    }
    const onClickAddFile=()=>{
        if(file===null) return
        else {
            if(pattern.pictures.length>=3){
                setError("Maksymalnie 3 obrazy.")
                return
            }
            if(file.type!=".png"&&file.type!=".jpg"&&file.type!=".jpeg"&&file.type!="image/png"&&file.type!="image/jpeg"){
                setError("Nieprawidłowy typ (dozwolone: PNG i JPG)!")
                return;
            }
            setError("");
            onAddPicture(file)
            setFile(null)
            fileinputref.current!.value=""
        }
    }
    const OnClickDeleteFile = (e: MouseEvent<HTMLButtonElement>) =>{
        if(e.currentTarget.id.substring(0,3)==="pic"){
            const nr=Number.parseInt(e.currentTarget.id.substring(3))
            if(pattern.pictures.length>nr) onDeletePicture(pattern.pictures[nr])
        }
    }
    const onClickLayerChange = (e: MouseEvent<HTMLButtonElement>) =>{
        onChangeLayer(e.currentTarget.id=="imgLayerBtn" ? "Images":"Beads")
    }

    return (<div className="editPanel container-fluid">
        <p><LayerIcon/> Warstwy: <button id="imgLayerBtn" className={"btn "+(activeLayer=="Images"?"activeToolBtn":"btn-secondary")} onClick={onClickLayerChange}><LayerTypeIcon forButton="Images"/></button>
        <button id="beadLayerBtn" className={"btn "+(activeLayer=="Beads"?"activeToolBtn":"btn-secondary")} onClick={onClickLayerChange}><LayerTypeIcon forButton="Beads"/></button></p>
        <div className="row"><label className="col-3" htmlFor="title">Tytuł:</label><input type="text" value={pattern.title} onChange={onNameChanged} id="title" className="col-8 form-input"/></div>
        <div className="row"><label className="col-3" htmlFor="isPublic">Publiczny:</label><div className="form-check form-switch col-3" style={{paddingLeft:0}}>
        <input type="checkbox" checked={pattern.isPublic} onChange={onPublicChanged} className="form-check-input" id="isPublic" style={{marginLeft:"2px"}}/></div>
        <label className="col-2">Stan:</label><div className="col-3">{saveStatus}</div>
        </div>
        <div className="row">
        <div className="col-6">{
            toolBtns.slice(0,4).map(x=><button id={x} key={"btn"+x} onClick={onToolClicked} className={"btn "+(activeTool==x?"activeToolBtn":"btn-secondary")}><ToolTypeIcon forButton={x}/></button>)
        }</div>
        <div className="col-6">{
            (activeLayer=="Images" ? toolBtns.slice(8,11):toolBtns.slice(4,8))
            .map(x=><button id={x} key={"btn"+x} onClick={onToolClicked} className={"btn "+(activeTool==x?"activeToolBtn":"btn-secondary")}><ToolTypeIcon forButton={x}/></button>)
        }</div>
        </div>
        {
            activeLayer=="Images" ? <div>
                <h3>Obrazy:</h3>
                <div className="row"><input type={"file"} onChange={ReadLoadedFile} ref={fileinputref} accept={".png,.jpg,.jpeg,image/jpeg,image/png"} className="form-input col-8"/> 
                <button onClick={onClickAddFile} disabled={pattern.pictures.length>=3} className="btn btn-primary col-3 "><BigAddImgIcon/></button></div>
                {
                    pattern.pictures.map((x,i)=><div className="row">
                        <span key={i+"name"} className="col-8">{x.name}</span><button id={"pic"+i} onClick={OnClickDeleteFile} className="btn btn-secondary col-3"><BigDeleteImgIcon/></button>
                    </div>)
                }
            </div>:<div>
                <h3>Kolory:</h3>
                <div><button disabled={colorIndex<=0} onClick={onColorArrowsClick} id="kolorWstecz" className="btn btn-secondary">&larr;</button>
                {
                    pattern.colors.slice(Math.floor(colorIndex/5)*5,Math.min((Math.floor(colorIndex/5)+1)*5,pattern.colors.length)).map((x)=><button id={x.idInPalettes.toString()} className="btn" key={x.idInPalettes!.toString()} style={{backgroundColor:x.rgb, border: x.idInPalettes==activeColor.idInPalettes?"2px solid black":"none"}} onClick={onColorClicked}>&nbsp;&nbsp;</button>)
                }
                <button className="btn btn-secondary" disabled={colorIndex>=pattern.colors.length-1} onClick={onColorArrowsClick}>&rarr;</button>
                <button disabled={colorpicker.palettes.length==0 || paletteColors.length==0} onClick={onAddColorModal} className="btn btn-secondary col-3"><BigAddColorIcon/></button>
                </div>
            </div>
        }
        <Modal id="paletteModal" title="Dodaj kolor" text={
            <div>
                <div><label htmlFor="colorFilterPalette" className="col-2">Paleta:</label><select id="colorFilterPalette" disabled={colorpicker.palettes.length==0} value={activePalette} onChange={onPaletteChanged} title="wybór palety nowego koloru">
                {
                    colorpicker.palettes.map(p=><option value={p._id} key={"PALETTE_"+p._id}>{p.name}</option>)
                }
                </select></div>
                <div><label htmlFor="colorFilterColor" className="col-2">Kolor:</label><select id="colorFilterColor" disabled={paletteColors.length==0} value={activePaletteColor} onChange={onPaletteColorChanged}>
                {
                    paletteColors.map(c=><option value={c._id} key={"COLOR_"+c._id}><span style={{backgroundColor:c.rgb, border:c.needsBorder?"1px solid black":"none"}}>&nbsp;</span>{c.name}</option>)
                }
                </select></div>
            </div>
        }  onClose={()=>{}} onConfirm={onNewColorAdded} getToggle={(m)=>{modalToggle.current=m}}/>        
        <p className="error">{error}</p>

    </div>)
}

export default EditPanel