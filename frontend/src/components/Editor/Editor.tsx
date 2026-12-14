import EditCanvas from "./EditCanvas"
import "./Editor.css"
import type {BgPicture, Pattern, ShortColor} from "../../interfaces/pattern"
import EditPanel from "./EditPanel.tsx"
import EditPanelMobile from "./EditPanelMobile"
import { useState, useRef, useCallback, useEffect } from "react"
import { type EditorLayers, type EditorTools } from "../../interfaces/enums.ts"
import {imageDimensionsFromStream} from 'image-dimensions';
import EditorPatternService from "../../services/EditorPatternService.ts"
import { isBackendError } from "../../interfaces/errors.ts"
import { useBlocker } from "react-router"
import Modal, {type ModalArgs, ModalControl} from "../Modal.tsx"
import { type OperationProgress } from "../../interfaces/enums.ts"
import {useMedia} from "use-media"
import TokenCookie from "../../utils/TokenCookie.ts"

const Editor = ({pattern, reload}:{pattern: Pattern, reload: ()=>void})=>{
    const EMPTYMODAL={id:"modal",text:"",title:"W toku...",onConfirm: ()=>{}, onClose: ()=>{}}
    const DIRTYMODAL={id:"modal",text:"Masz niezapisane zmiany. Wyjście spowoduje ich utracenie.",title:"Czy na pewno wyjść?"}

    const [_pattern, setPattern] = useState(pattern)
    const [currentColor, setCurrentColor] = useState(pattern.colors[0])
    const [currentTool, setCurrentTool] = useState<EditorTools>("Drag")
    const [tempBeads, setTempBeads] = useState<Map<number,number>>(new Map<number,number>)
    const [lineStart, setLineStart] = useState(-1)
    const [scale, setScale] = useState({startx: 0, starty:0, scale: 1})
    const unsavedFiles= useRef(new Map<string,File>())
    const [layer,setLayer] = useState<EditorLayers>("Beads")
    const [saveProgress,setSaveProgress] = useState<OperationProgress>("Done")
    const [modal,setModal] = useState<ModalArgs>(EMPTYMODAL)
    const modalToggle=useRef<null|ModalControl>(null)
    const isSmall=useMedia({maxWidth:"767px"})
    const emergencySaveId=useRef(0)
    const emergencySavePatternCopy=useRef(pattern)

    const isUnsaved=():boolean=>{return saveProgress!=="Done"}

    const blocker = useBlocker(
        useCallback(isUnsaved,[saveProgress])
    );
    useEffect(()=>{
        if(blocker.state=="blocked") 
            ShowModal({...DIRTYMODAL, onConfirm: ()=>{blocker.proceed();}, onClose: ()=>{blocker.reset();}})
    },[blocker.state])
    useEffect(()=>{
        const beforeunload= (e:Event)=>{e.preventDefault(); return DIRTYMODAL.title+" "+DIRTYMODAL.text}
        if(isUnsaved()) {
            window.addEventListener("beforeunload",beforeunload)
            const toSessionEnd=TokenCookie.getTokenExp()
            if(toSessionEnd!==undefined){
                emergencySaveId.current=setTimeout(emergencySave,toSessionEnd.getTime()-Date.now()-15000)
            }
        }
        return ()=>{
            window.removeEventListener("beforeunload",beforeunload)
            clearTimeout(emergencySaveId.current)
        }
    },[saveProgress])
    const emergencySave=()=>{
        EditorPatternService.EmergencySave(emergencySavePatternCopy,unsavedFiles.current)
    }
    useEffect(()=>{emergencySavePatternCopy.current=_pattern},[_pattern])

    const PlaceNewBead = (a: number) =>{
        _pattern.beads.set(a,currentColor.index)
        setSaveProgress("NotStarted")
        setPattern({..._pattern, beads:new Map(_pattern.beads)}) //odswiez obiekt
    }
    const EraseBead = (a: number) =>{
        _pattern.beads.delete(a)
        setSaveProgress("NotStarted")
        setPattern({..._pattern, beads:new Map(_pattern.beads)})
    }
    const DrawLine = (from: number, to: number)=>{
        let beads=new Map(tempBeads)
        if(from>to){
            const temp=from
            from=to
            to=temp
        }
        const fromx=from%_pattern.width, fromy=Math.floor(from/_pattern.width), tox=to%_pattern.width, toy=Math.floor(to/_pattern.width)
        let coords = [from, to]
        if(fromy==toy)
        {
            for(let i=from+1; i<=to-1; i++) coords.push(i)
        }else{
            if(toy-fromy>=(tox>fromx ? tox-fromx:fromx-tox)){
                const tan=(fromx-tox)/(fromy-toy)
                let x=fromx
                for(let i=fromy+1; i<=toy-1; i++){
                    x+=tan
                    coords.push(i*_pattern.width+Math.round(x))
                }
            }else{
                const tan=(fromy-toy)/(fromx-tox)
                let y=fromy, start=fromx, end=tox
                if(fromx>tox){
                    y=toy
                    start=tox
                    end=fromx
                }
                for(let i=start+1; i<=end-1; i++){
                    y+=tan
                    coords.push(i+_pattern.width*Math.round(y))
                }
            }
        }
        coords.forEach((c)=>{
            beads.set(c,currentColor.index)
        })
        setSaveProgress("NotStarted")
        setPattern({..._pattern, beads})
    }
    const Fill = (a: number) =>{
        let current= _pattern.beads.get(a)
        if(current===undefined) current=-1
        FillRecursive(a,_pattern.beads, current,a,a)
        setSaveProgress("NotStarted")
        setPattern({..._pattern, beads:new Map(_pattern.beads)})
    }   
    const FillRecursive = (a: number, beads: Map<number,number>, bgcolor: number, prevstart: number, prevend: number) =>{
        const firstinrow=a-a%_pattern.width
        let start=a, end=a
        if(bgcolor===-1)
        {
            if(beads.has(a)) return a+1
           while(start-1>=firstinrow && !beads.has(start-1)) start--;
           while(end+1<firstinrow+_pattern.width && !beads.has(end+1)) end++;
        }else{
            if(beads.get(a)!=bgcolor) return a+1
            while(start-1>=firstinrow && beads.get(start-1)===bgcolor) start--;
           while(end+1<firstinrow+_pattern.width && beads.get(end+1)===bgcolor) end++;
        }
        for(let i=start; i<=end;i++) beads.set(i,currentColor.index);
        if(a>=_pattern.width){
            for(let i= prevstart===start-_pattern.width ? prevend+1:start-_pattern.width; i<=end-_pattern.width;) {
                i=FillRecursive(i, beads, bgcolor,start,end)
                if(i>=prevstart&&i<=prevend) {
                    i=prevend+1
                }
            }
        }
        if(a<_pattern.width*(_pattern.height-1)){
            for(let i=prevstart===start+_pattern.width ? prevend+1:start+_pattern.width; i<=end+_pattern.width;) {
                i=FillRecursive(i, beads, bgcolor,start,end)
                if(i>=prevstart&&i<=prevend) {
                    i=prevend+1
                }
            }
        }
        return end+1
    }
    const Rescale = (multiplier: number, centerBead: number) =>{
        let newscale=scale.scale*multiplier
        if(newscale>_pattern.height&&newscale>_pattern.width) return
        if(newscale<1){
            setScale({scale: 1, startx: 0, starty:0})
            return
        }
        let y=Math.floor(centerBead/_pattern.width)+0.5,
            x=centerBead%_pattern.width+0.5
        const startx=scale.startx + (x-scale.startx)*(1-1/multiplier), 
            starty=scale.starty + (y-scale.starty)*(1-1/multiplier)
        setScale({scale: newscale, 
            startx: Math.max(Math.min(startx,_pattern.width-_pattern.width/newscale), 0), 
            starty: Math.max(Math.min(starty,_pattern.height-_pattern.height/newscale), 0)})
    }
    const SetNewStartPoint = (x: number, y: number)=>{
        setScale({...scale, startx: x, starty:y})
    }
    const AddPicture = async (f: File)=>{
        if(f.type!=".png"&&f.type!=".jpg"&&f.type!=".jpeg"&&f.type!="image/png"&&f.type!="image/jpeg"){
                return;
        }
        let dims= await imageDimensionsFromStream(f.stream())
        if(dims===undefined) return
        const url=URL.createObjectURL(f)
        _pattern.pictures.push({
            x: 0,
            y: 0,
            isLocal: true,
            name: f.name,
            scale: Math.min(pattern.height/dims.height,pattern.width/dims.width),
            url
        })
        unsavedFiles.current.set(url,f)
        setSaveProgress("NotStarted")
        setPattern({..._pattern})
    }
    const DeletePicture = (f: BgPicture)=>{
        if(f.isLocal){
            if(_pattern.pictures.reduce((cnt: number, p: BgPicture)=>p.url===f.url ? cnt+1:cnt,0)<=1){
                unsavedFiles.current.delete(f.url)
            }
        }
        _pattern.pictures.splice(_pattern.pictures.indexOf(f),1)
        setSaveProgress("NotStarted")
        setPattern({..._pattern})
    }
    const ImgMoved = (f: BgPicture, x: number, y: number, scale: number) =>{
        f.x=x;
        f.y=y;
        f.scale=scale;
        setSaveProgress("NotStarted")
        setPattern({..._pattern})
    }
    const onSave = async ()=>{
        setSaveProgress("InProgress")
        const res=await EditorPatternService.SavePattern(_pattern,unsavedFiles.current);
        if(res===true){
            unsavedFiles.current.clear()
            setSaveProgress("Done")
            reload()
            return undefined
        }
        if(isBackendError(res)) return new Error("Błąd przy zapisie: "+res.message)
        return new Error("Niepoprawne dane: "+res.message)
    }

    const onClickBead = (a: number)=>{
        if(layer!="Beads"&&currentTool!="ZoomIn"&&currentTool!="ZoomOut") return
        switch(currentTool){
            case "Pencil":
                PlaceNewBead(a)
                break;
            case "Erase":
                EraseBead(a)
                break;
            case "Line":
                DrawLine(lineStart,a)
                break;
            case "Fill":
                Fill(a)
                break;
            case "ZoomIn":
                Rescale(2,a);
                break;
            case "ZoomOut":
                Rescale(0.5,a);
                break;
        }
    }
    const onColorChange = (c:ShortColor)=>{setCurrentColor(c)}
    const onToolChange = (c:EditorTools)=>{setCurrentTool(c)}

    const onColorAdded = (c: ShortColor)=>{
        let found=_pattern.colors.find(x=>x.idInPalettes==c.idInPalettes)
        if(found===undefined){
            c.index=_pattern.colors.reduce((prev,x)=>Math.max(prev,x.index),-1)+1
            _pattern.colors.push(c)
            setPattern({..._pattern})
            found=c
        }
        setCurrentColor(found)
    }

    const onRename = (c:string)=>{
        if(c.length<=0) {
            setPattern({..._pattern, title: c}) //Mozna tymczasowo miec pusty, zeby zmienic 1-szy znak, ale nie mozna tego wyslac
            return new Error("Tytuł nie może być pusty")
        }
        if(c.length>30) return new Error("Tytuł nie może być dłuższy niż 30 znaków")
        setPattern({..._pattern, title: c})
        return undefined
    }

    const SETPUBLICMODAL={id: "", text: "Czy na pewno chcesz, aby inni użytkownicy widzieli ten wzór?", title:"Publikacja wzoru", onClose:EMPTYMODAL.onClose, 
        onConfirm: ()=>{setPattern({..._pattern, isPublic: true})}
    }
    const onPublic = (c:boolean)=>{
        ShowModal
        if(c===true){
            ShowModal(SETPUBLICMODAL);
            //if(window.confirm("Czy na pewno chcesz, aby inni użytkownicy widzieli ten wzór?")===false) return
        }
        else setPattern({..._pattern, isPublic: false})
    }

    const onMouseUpDown = (down: boolean, bead: number)=>{
        if(down){
            switch(currentTool){
                case "Pencil":
                    PlaceNewBead(bead); break;
                case "Erase":
                    EraseBead(bead); break;
                case "Line":
                    setLineStart(bead)
                    setTempBeads(_pattern.beads)
                    PlaceNewBead(bead)
                    break;
            }

        }else{
            if(currentTool==="Line"){
                setLineStart(-1)
                setTempBeads(new Map<number,number>)
            }
        }
    }

    const onChangeLayer = (l: EditorLayers) => {
        if(l=="Images"){
            if(currentTool==="Line"||currentTool==="Erase"||currentTool==="Fill"||currentTool==="Pencil") setCurrentTool("Drag")
        }else{
            if(currentTool.startsWith("Img")) setCurrentTool("Drag")
        }
        setLayer(l)
    }

    const ShowModal=(args: ModalArgs)=>{
        const id="editmodal"
        args.id=id;
        setModal(args);
        modalToggle.current?.show()
    }

    return(<>
        <Modal id="editmodal" onConfirm={()=>{modalToggle.current?.forceClose(); modal.onConfirm(); setModal(EMPTYMODAL)}} onClose={()=>{modal.onClose(); setModal(EMPTYMODAL)}} 
        title={modal.title} text={modal.text} getToggle={(x)=>{modalToggle.current=x}}/>
        <div className="editor">
            {isSmall? <EditPanelMobile pattern={_pattern} activeColor={currentColor} activeTool={currentTool} activeLayer={layer}
            onChangeLayer={onChangeLayer} onAddPicture={AddPicture} onDeletePicture={DeletePicture} onSaveBtnClicked={onSave}
            onColorChange={onColorChange} onToolChange={onToolChange} onNewColor={onColorAdded} onRename={onRename} onSetPublic={onPublic} 
            saveStatus={saveProgress=="Done"?"Zapisano":(saveProgress=="InProgress"?"Zapisywanie...":"Niezapisane zmiany")}/>:
            <EditPanel pattern={_pattern} activeColor={currentColor} activeTool={currentTool} activeLayer={layer}
            onChangeLayer={onChangeLayer} onAddPicture={AddPicture} onDeletePicture={DeletePicture} onSaveBtnClicked={onSave}
            onColorChange={onColorChange} onToolChange={onToolChange} onNewColor={onColorAdded} onRename={onRename} onSetPublic={onPublic} 
            saveStatus={saveProgress=="Done"?"Zapisano":(saveProgress=="InProgress"?"Zapisywanie...":"Niezapisane zmiany")}/>}
            <EditCanvas pattern={_pattern} layer={layer} onClickBeadLayer={onClickBead} onMouseUpDown={onMouseUpDown} scale={scale} drag={currentTool=="Drag"} 
            imgDrag={currentTool=="ImgDrag"} imgScale={currentTool=="ImgScale"}
            onScroll={SetNewStartPoint} onImgMoved={ImgMoved}/>
        </div></>
    )
}
export default Editor