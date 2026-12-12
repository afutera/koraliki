 // @ts-nocheck //tymczasowo
import "dotenv/config"
import Fastify from "fastify"
import db from "@plugins/database.js"
import routes from "@plugins/routes.js"
import routes2 from "@plugins/routesPatterns.js"
import cors from '@fastify/cors'
import auth from "@plugins/auth.js"
import formdata from "@fastify/multipart"
import setupstatic, {setupDeleteJob} from "@plugins/setupStatic.js"
import localize from "@utils/ajv-language.js"
import ajvformats from "ajv-formats"
import { Plugin } from "ajv"
import addStrongPasswordFormat from "ajv-formats-strong-password"
import { passwordCriteria } from "@schemas/RequestSchemas.js"
import {readFileSync} from "fs"

const port = parseInt(process.env.PORT ?? "3000")
const host= process.env.HOST ?? "0.0.0.0"
const origin = process.env.FRONT_URL ?? true
const useHttps = process.env.DISABLE_HTTPS==="true" ? false:true
const formats:Plugin<any> = (ajv, opts) => ajvformats.default(ajv,opts)

let https:{key:Buffer<ArrayBufferLike>,cert:Buffer<ArrayBufferLike>}|undefined=undefined

try{
    if(useHttps){
        https = {
        key: readFileSync(process.env.HTTPS_KEY!),
        cert: readFileSync(process.env.HTTPS_CERT!)
        }
    }
}catch(e){
    console.log("Nie udało się pobrać certyfikatu HTTPS")
    process.exit(1)
}

const server=Fastify({
    logger: true,
    requestTimeout: 10000,
    ajv: {
        plugins:[[formats,{formats:["email","date"]}]],
        onCreate: ajv=>{
            addStrongPasswordFormat({ajvInstance:ajv,passwordCriteria})
        }
    },
    https
})


server.setSchemaErrorFormatter((err,data)=>{
    localize(err)
    return new Error(err.map((e)=>{
        let msg = e.message, field: any = ""
        if(e.instancePath==="" && e.keyword==="required")
        {
            field = e.params.missingProperty;
            msg = "pole wymagane"
        } else if(e.params.format==="strong-password"){
            msg="Hasło musi mieć co najmniej 1 wielka literę, 1 cyfrę i 1 znak specjalny."
        }
        else field = e.instancePath.substring(e.instancePath.lastIndexOf("/")+1)
        return `Pole ${field}: ${msg}`.trim()
    }).join(", "))
})

server.register(db)
server.register(cors,{origin,methods:"GET,HEAD,POST,PUT,PATCH,DELETE"})
server.register(formdata)
server.register(auth)

await server.after()
server.register(setupstatic)
server.register(routes)
server.register(routes2)

await server.ready().then(()=>setupDeleteJob(server))

server.listen({port, host},(err, addr)=>{
    if(err){
        server.log.error(`Blad przy uruchamianiu serwera: ${err}`)
        process.exit(1)
    }else{
        server.log.info(`Serwer w pelni uruchomiony`)
    }
})