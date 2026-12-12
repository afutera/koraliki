import Fastify from "fastify";
import fastifyPlugin from "fastify-plugin";
import PaletteService from "@services/PaletteService.js";
import PatternService from "@services/PatternService.js";
import {idSchema, type IdParams} from "../schemas/RequestSchemaId.js"
import {addUserSchema, loginSchema, ShowUsersRequest, usersRequestSchema, SetAdmin, setAdminSchema, PalettesRequest, palettesSchema, paletteBody, EditUserRequest, editUserSchema, NewPasswordRequest, newPasswordSchema} from "@schemas/RequestSchemas.js"
import AuthService from "@services/AuthService.js";
import { type RegisterRequest, type LoginRequest } from "@shared/interfaces/user.js";
import UserProfileService from "@services/UserProfileService.js";
import { PaletteType } from "@schemas/Palette.js";

async function routes (fastify: Fastify.FastifyInstance, opt: Object) {
  const models=fastify.mongooseModels;
  //LOGOWANIE
  fastify.post<{Body: RegisterRequest}>("/register",{schema:addUserSchema,preHandler:fastify.auth([fastify.jwtIsNotLoggedIn])},async (req, res)=>{
      const result = await new AuthService(models["users"],fastify.jwt).register(req.body)
      if(typeof(result)=="string") res.code(201).send({token:result})
      else res.code(400).send(result)
  })
  fastify.post<{Body: LoginRequest}>("/login",{schema:loginSchema,preHandler:fastify.auth([fastify.jwtIsNotLoggedIn])},async (req, res)=>{
      const result = await new AuthService(models["users"],fastify.jwt).login(req.body)
      if(typeof(result)=="string") res.code(200).send({token:result})
      else res.code(400).send({message:"Niepoprawne dane logowania."})
  })
  //PROFILE UZYTKOWNIKA
  fastify.get<IdParams>("/user/:id",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req, res)=>{
      const userService = new UserProfileService(models["users"])
      userService.setHelpPatternService(new PatternService(models["patterns"]))
      try{
          const profile = await userService.getUserForView(req.params.id,req.currentUser===undefined ? undefined:req.currentUser!._id)
          if(profile==undefined) res.code(404).send({message: "Nie znaleziono użytkownika"})
          else res.send(profile)
      }catch(e){
        res.code(500).send({message: Error.isError(e) ? e.message:"Nieznany błąd serwera"})
      }
  })
  fastify.get("/users/admins",{preHandler:fastify.auth([fastify.jwtIsAdmin])},async (req,res)=>{
    const result = await new UserProfileService(models["users"]).getAllAdmins()
    res.send(result)
  })
  fastify.get<ShowUsersRequest>("/users/nonadmins",{schema:usersRequestSchema ,preHandler:fastify.auth([fastify.jwtIsAdmin])},async (req,res)=>{
    if(typeof(req.query.page)=="string") req.query.page=parseInt(req.query.page)
    const result = await new UserProfileService(models["users"]).getNonAdmins(req.query.page, req.query.name)
    res.send(result)
  })
  fastify.patch<SetAdmin>("/users/setadmin",{schema:setAdminSchema,preHandler:fastify.auth([fastify.jwtIsAdmin])},async(req, res)=>{
    const result=await new AuthService(models["users"],fastify.jwt).setIsAdmin(req.body.userId,req.body.isAdmin,req.currentUser!._id)
    if(result==undefined) res.send()
    else res.status(result.code).send({message: result.message})
  })
  fastify.get("/user/foredit",{preHandler:fastify.auth([fastify.jwtIsLoggedIn])},async(req,res)=>{
      const user = await new UserProfileService(models["users"]).getForEdit(req.currentUser!._id)
      if(user===null) res.status(404).send({message:"Brak użytkownika"})
      else res.send(user)
  })
  fastify.patch<EditUserRequest>("/user",{schema:editUserSchema, preHandler:fastify.auth([fastify.jwtIsLoggedIn])},async(req,res)=>{
      const ok = await new UserProfileService(models["users"]).updateUser(req.currentUser!._id,req.body.username,req.body.desc)
      if(ok) res.status(204).send()
      else res.status(404).send({message:"Nie znaleziono użytkownika"})
  })
  fastify.patch<NewPasswordRequest>("/user/password",{schema:newPasswordSchema, preHandler:fastify.auth([fastify.jwtIsLoggedIn])},async(req,res)=>{
      const ok = await new AuthService(models["users"],fastify.jwt).ChangePassword(req.currentUser!._id,req.body)
      if(ok===undefined) res.status(204).send()
      else res.status(ok.code).send({message:ok.message})
  })
  //PALETY
  fastify.get('/palettes', async (req, res) => {
        const palettes=await new PaletteService(models["palettes"]).GetPaletteNames()
        if(palettes.length==0) res.code(400).send({message:"Brak zdefiniowanych palet!"})
        else res.send(palettes)
  })
  fastify.get<PalettesRequest>('/palettes/firstcolors',{schema:palettesSchema}, async (req, res) => {
        const palettes=await new PaletteService(models["palettes"]).getPalettesWithFirstColors(req.query.name)
        if(palettes.length==0) res.code(400).send({message:"Brak zdefiniowanych palet!"})
        else res.send(palettes)
  })
  fastify.get<IdParams>('/palettes/:id', idSchema, async (req, res) => {
        const colors=await new PaletteService(models["palettes"]).GetShortColorsFormPalette(req.params.id)
        if(colors.length==0) res.code(400).send({message:"Brak kolorów w palecie!"})
        else res.send(colors)
  })
  fastify.get<IdParams>('/palettes/:id/foredit', {schema: idSchema.schema,preHandler:fastify.auth([fastify.jwtIsAdmin])}, async (req, res) => {
        const pal=await new PaletteService(models["palettes"]).getPaletteForEdit(req.params.id)
        if(pal===null) res.code(404).send({message:"Brak palety!"})
        else res.send(pal)
  })
  fastify.post<{Body:PaletteType}>("/palettes",{schema:{body:paletteBody}, preHandler:fastify.auth([fastify.jwtIsAdmin])}, async(req,res)=>{
    const result=await new PaletteService(models["palettes"]).addPalette(req.body)
    if(result==true) res.status(201).send()
    else res.status(400).send(result)
  })
  fastify.put<{Body:PaletteType, Params: {id:string}}>("/palettes/:id",{schema:{body:paletteBody, params: idSchema.schema.params}, preHandler:fastify.auth([fastify.jwtIsAdmin])}, async(req,res)=>{
    const result=await new PaletteService(models["palettes"]).updatePalette(req.params.id,req.body)
    if(result==true) res.status(204).send()
    else if(Error.isError(result)) res.status(404).send(result.message)
    else res.status(400).send(result)
  })
}

export default fastifyPlugin(routes)