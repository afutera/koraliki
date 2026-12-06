import { FastifyInstance, FastifyPluginOptions, FastifyError, FastifyPluginCallback } from "fastify";
import fastifyPlugin from "fastify-plugin";
import AuthService, { type AuthUserInfo } from "@services/AuthService.js";
import auth from "@fastify/auth"
import jwt from "@fastify/jwt"

declare module 'fastify' {
  interface FastifyInstance {
    jwtCheckButAllow: (request: any, reply: any) => void,
    jwtIsLoggedIn: (request: any, reply: any) => void,
    jwtIsNotLoggedIn: (request: any, reply: any) => void,
    jwtIsAdmin: (request: any, reply: any) => void,
  }
  interface FastifyRequest {
    currentUser? : AuthUserInfo| undefined
  }
}

const authPlugin: FastifyPluginCallback = (fastify: FastifyInstance, opt: FastifyPluginOptions, done: (error?: FastifyError) => void) => {
    if(process.env.JWT_SECRET===undefined){
        fastify.log.error("Brak JWT_SECRET w pliku .env, nie mozna generować kluczy JWT do autoryzacji.")
        process.exit(1)
    }
    fastify.decorateRequest("currentUser",undefined)
    fastify.register(jwt, {secret: process.env.JWT_SECRET!})
    fastify.decorate('jwtCheckButAllow', async function (request, reply) {
        if (!request.raw.headers.auth) return
        const service=new AuthService(fastify.mongooseModels["users"], fastify.jwt)
        var valid=await service.GetUserFromToken(request.raw.headers.auth)
        if(Error.isError(valid)) return
        else{
            request.currentUser=valid
        }
    })
    fastify.decorate('jwtIsLoggedIn', async function (request, reply) {
        if (!request.raw.headers.auth) {
            reply.code(401).send({error: 'Brak nagłówka'})
        }
        const service=new AuthService(fastify.mongooseModels["users"], fastify.jwt)
        var valid=await service.GetUserFromToken(request.raw.headers.auth)
        if(Error.isError(valid)) reply.code(401).send(valid.message)
        else{
            request.currentUser=valid
        }
    })
    fastify.decorate('jwtIsNotLoggedIn', async function (request, reply) {
        if (request.raw.headers.auth!=undefined) {
            reply.code(403).send({error: 'Już jesteś zalogowany'})
        }
    })
    fastify.decorate('jwtIsAdmin', async function (request, reply) {
        if(request.currentUser===undefined){
            if (!request.raw.headers.auth) {
                reply.code(401).send({error: 'Brak nagłówka'})
            }
            const service=new AuthService(fastify.mongooseModels["users"], fastify.jwt)
            var valid=await service.GetUserFromToken(request.raw.headers.auth)
            if(Error.isError(valid)) reply.code(401).send({error: valid.message})
            else request.currentUser=valid
        }
        if(!request.currentUser.isAdmin) reply.code(403).send({error: 'Użytkownik nie jest administratorem'})
    })
    fastify.register(auth)
    fastify.log.info("Autentykacja JWT wlaczona")
    done()
}

export default fastifyPlugin(authPlugin)