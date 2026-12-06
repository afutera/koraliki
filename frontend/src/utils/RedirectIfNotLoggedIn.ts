import TokenCookie from "./TokenCookie";
import { redirect } from "react-router";

export function RedirectIfNotLoggedIn(){
    if(TokenCookie.getToken()===undefined) throw redirect("/login")
}