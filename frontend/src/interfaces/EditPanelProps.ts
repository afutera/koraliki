import type { ShortColor, BgPicture, Pattern } from "./pattern"
import { type EditorTools, type EditorLayers } from "./enums"


export default interface EditPanelProps{
    pattern: Pattern,
    activeColor: ShortColor,
    activeTool: EditorTools,
    activeLayer: EditorLayers,
    saveStatus: string
    onColorChange: (color: ShortColor)=>void, 
    onToolChange: (tool: EditorTools)=>void,
    onNewColor: (color: ShortColor) =>void,
    onRename: (name: string)=>Error|undefined,
    onSetPublic: (isPublic: boolean) => void,
    onAddPicture: (file: File) => void,
    onDeletePicture: (file: BgPicture) => void,
    onChangeLayer : (layer: EditorLayers) => void,
    onSaveBtnClicked: ()=>Promise<Error|undefined>
}