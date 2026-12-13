import { useNavigate, useRouteError } from "react-router";
import ErrorScreen from "./ErrorScreen";
import { isBackendError } from "../interfaces/errors";

export function ErrorBoundary(){
    const err = useRouteError()
    const nav=useNavigate()

    return (<ErrorScreen action={"ładowania strony"} 
        errorMsg={
            isBackendError(err) ? "Błąd serwera: "+err.message:( 
                err instanceof Error ? "Błąd wyświetlania strony: "+err.message:
                "Nieznany błąd")
        }
        onTryAgain={()=>{nav(0)}}/>)
}