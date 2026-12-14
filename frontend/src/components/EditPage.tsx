import Editor from "./Editor/Editor"
import { type Pattern } from "../interfaces/pattern"
import { useState } from "react"
import EditorPatternService from "../services/EditorPatternService"
import { isBackendError } from "../interfaces/errors"
import { useLoaderData, useParams, type LoaderFunctionArgs } from "react-router"
import { ColorPickerLoader, type LoaderDataWithPicker } from "./Editor/EditorPaletteLoaders"
import ErrorScreen from "./ErrorScreen"

type PatternLoaderData={isSuccess:boolean, error:string, pattern:Pattern|null}
const extLoadPattern=async(id:string|undefined):Promise<PatternLoaderData>=>{
    if(id===undefined) return {isSuccess:false, pattern: null, error: "brak ID wzoru w adresie URL"}
    const result=await EditorPatternService.GetPattern(id)
    if(isBackendError(result)) return {isSuccess:false, pattern: null, error:result.statusCode+" - "+result.message}
    if(result instanceof Error) return {isSuccess:false, pattern: null, error:result.message}
    return {isSuccess: true, pattern: result, error:""}
}
interface JoinedLoaderData extends LoaderDataWithPicker {pattern: PatternLoaderData}

export const EditPageLoader = async({params}:LoaderFunctionArgs):Promise<JoinedLoaderData>=>{
    const pattern=await extLoadPattern(params.id)
    if(pattern.isSuccess){
        const colorpicker=await ColorPickerLoader()
        return {pattern,colorpicker}
    }
    return {pattern, colorpicker:{isSuccess:false, error:"Nie ma potrzeby pobierać", palettes:[], colors:[]}}
}

export const EditPage = ()=>{
    const params = useParams()
    const loaded = useLoaderData<JoinedLoaderData>()
    const [pattern,setPattern] = useState<Pattern|null|undefined>(loaded?.pattern?.pattern)
    const [error,setError] = useState(loaded?.pattern?.error);

    const loadPattern= async ()=>{
        const loaded=await extLoadPattern(params.id)
        setPattern(loaded.pattern)
        setError(loaded.error)
    }

    return(<>
        {pattern===null||pattern===undefined? <ErrorScreen action="pobieraniu wzorów" errorMsg={error} onTryAgain={loadPattern}/>:<Editor pattern={pattern} reload={loadPattern}/>}
    </>)
}
