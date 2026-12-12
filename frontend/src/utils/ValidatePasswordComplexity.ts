const INCLUDES_DIGITS = new RegExp("[0-9]"), INCLUDES_UPPER=new RegExp("[A-Z]"), INCLUDES_SPECIAL=new RegExp("\\W")

export default function validatePasswordComplexity(password:string){
        if(password.length<10) return {ok: false, msg:"Minimalna długość hasła: 10 znaków"}
        if(password.length>60) return {ok: false, msg:"Maksymalna długość hasła: 60 znaków"}
        if(!INCLUDES_DIGITS.test(password)) return {ok: false, msg:"Hasło musi zawierać co najmniej 1 cyfrę"}
        if(!INCLUDES_UPPER.test(password)) return {ok: false, msg:"Hasło musi zawierać co najmniej 1 wielka literę"}
        if(!INCLUDES_SPECIAL.test(password)) return {ok: false, msg:"Hasło musi zawierać co najmniej 1 znak specjalny"}
        return {ok:true, msg:""}
    }