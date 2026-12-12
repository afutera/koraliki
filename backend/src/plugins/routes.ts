import Fastify from "fastify";
import fastifyPlugin from "fastify-plugin";
import PaletteService from "@services/PaletteService.js";
import PatternService from "@services/PatternService.js";
import { type SavePatternRequest } from "@services/PatternService.js";
import stream from "stream"
import {idSchema, addPatternSchema, type IdParams, addUserSchema, loginSchema, userFilterSchema, userFilterRequest, publicFilterRequest, publicFilterSchema, RatingRequest, ratingRequestSchema, ShowUsersRequest, usersRequestSchema, SetAdmin, setAdminSchema, PalettesRequest, palettesSchema, paletteBody} from "@schemas/RequestSchemas.js"
import { type AddPatternRequest } from "@shared/interfaces/pattern.js";
import AuthService from "@services/AuthService.js";
import { type RegisterRequest, type LoginRequest } from "@shared/interfaces/user.js";
import UserProfileService from "@services/UserProfileService.js";
import { PublicGallerySearchParams, UserGallerySearchParams } from "@shared/interfaces/searchParams.js";
import UserInteractionService from "@services/UserInteractionService.js";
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
  //WZORY
  fastify.get<publicFilterRequest>("/patterns/all", {schema: publicFilterSchema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req, res)=>{
    const {page, sortOrder, ...other} = req.query
    const filters: PublicGallerySearchParams = {...other, sortOrder: sortOrder===undefined ? undefined:(sortOrder>0?1:-1)}
    if(filters.withColors!==undefined && !Array.isArray(filters.withColors)) filters.withColors = [filters.withColors]
    if(filters.withoutColors!==undefined && !Array.isArray(filters.withoutColors)) filters.withoutColors = [filters.withoutColors]
    const service = new PatternService(models["patterns"])
    service.setUserModel(models["users"])
    try{
      const result = await service.GetGalleryPatterns(page==undefined ? 1:page,filters,req.currentUser===undefined ? undefined:req.currentUser._id);
      res.send(result)
    }catch(e){
      if(Error.isError(e)) res.code(400).send(e.message)
    }

  })
  fastify.get("/patterns/user/me",{preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req, res)=>{
    const result = await new PatternService(models["patterns"]).GetProfilePatterns(req.currentUser!._id,req.currentUser!._id,1,{});
    res.send(result)
  })
  fastify.get<userFilterRequest>("/patterns/user/:id",{schema: userFilterSchema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req, res)=>{
    const {page, isPublic, sortOrder, ...other} = req.query
    const filters: UserGallerySearchParams = {...other, sortOrder: sortOrder===undefined ? undefined:(sortOrder>0?1:-1), isPublic: isPublic==="true"?true:(isPublic==="false"?false:undefined)}
    const service = new PatternService(models["patterns"])
    service.setUserModel(models["users"])
    const result = await service.GetProfilePatterns(req.params.id,req.currentUser===undefined ? undefined:req.currentUser!._id,page ?? 1,filters);
    res.send(result)
  })
  fastify.get<userFilterRequest>("/patterns/user/fav/:id",{schema: userFilterSchema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req, res)=>{
    const {page, isPublic, sortOrder, ...other} = req.query
    const filters: UserGallerySearchParams = {...other, sortOrder: sortOrder===undefined ? undefined:(sortOrder>0?1:-1), isPublic: isPublic==="true"?true:(isPublic==="false"?false:undefined)}
    const service = new PatternService(models["patterns"])
    service.setUserModel(models["users"])
    const result = await service.GetFavouritePatterns(req.params.id,req.currentUser===undefined ? undefined:req.currentUser!._id,page ?? 1,filters);
    if(typeof(result)=="number") {res.status(result).send(); return}
    res.send(result)
  })
  fastify.post<IdParams>("/patterns/:id/copy",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req,res)=>{
      const result = await new PatternService(models["patterns"]).CopyPattern(req.params.id, req.currentUser!._id);
      if(typeof result == "number") res.code(result).send({message: result==404 ? "Nie znaleziono obrazu":"Obraz innego użytkownika"})
      else res.code(201).send({_id: result})
  })
  fastify.get<IdParams>("/patterns/:id/foredit",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req,res)=>{
      const result = await new PatternService(models["patterns"]).GetPatternForEdit(req.params.id, req.currentUser!._id);
      if(typeof result == "number") res.code(result).send({message: result==404 ? "Nie znaleziono obrazu":"Obraz innego użytkownika"})
      else res.code(200).send(result)
  })
  fastify.get<IdParams>("/patterns/:id/withcount",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req,res)=>{
      const service=new PatternService(models["patterns"])
      service.setPaletteService(new PaletteService(models["palettes"]))
      const result = await service.getPatternWithBeadCount(req.params.id, req.currentUser!._id);
      if(typeof result == "number") res.code(result).send({message: result==404 ? "Nie znaleziono obrazu":(result==403?"Obraz innego użytkownika":"Błąd serwera")})
      else res.code(200).send(result)
  })
  fastify.get<IdParams>("/patterns/:id/pdf",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req,res)=>{
      const result = await new PatternService(models["patterns"]).GetPatternPdf(req.params.id, req.currentUser===undefined ? undefined:req.currentUser!._id);
      if(typeof result == "number") res.code(result).send({message: result==404 ? "Nie znaleziono obrazu":"Obraz prywatny innego użytkownika"})
      else if(Error.isError(result)) res.code(500).send({message: result.message})
      else{
        res.code(200).type("application/pdf").send(result)
      }
  })
  fastify.get<IdParams>("/patterns/:id/ingredients",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req,res)=>{
      const service= new PatternService(models["patterns"])
      service.setPaletteService(new PaletteService(models["palettes"]))
      const result = await service.GetPatternIngredientsPdf(req.params.id, req.currentUser===undefined ? undefined:req.currentUser!._id);
      if(typeof result == "number") res.code(result).send({message: result==404 ? "Nie znaleziono obrazu":"Obraz prywatny innego użytkownika"})
      else if(Error.isError(result)) res.code(500).send({message: result.message})
      else{
        res.code(200).type("application/pdf").send(result)
      }
  })
  fastify.get<IdParams>("/patterns/:id",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req,res)=>{
      const result = await new PatternService(models["patterns"]).GetPatternForView(req.params.id, req.currentUser===undefined ? undefined:req.currentUser!._id);
      if(typeof result == "number") res.code(result).send({message: result==404 ? "Nie znaleziono obrazu":"Obraz prywatny innego użytkownika"})
      else res.code(200).send(result)
  })
  fastify.post<{Body:AddPatternRequest}>("/patterns",{schema: addPatternSchema, preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req,res)=>{
      const service = new PatternService(models["patterns"])
      service.setPaletteService(new PaletteService(models["palettes"]))
      const result = await service.AddPattern(req.body.title, req.currentUser!._id, req.body.height, req.body.width, req.body.unit, req.body.palette)
      if(Error.isError(result)) res.code(400).send({message: result.message})
      else res.code(201).send({_id:result})
  })
  fastify.patch<IdParams>("/patterns/:id",{preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req,res)=>{
    const parts=req.parts()
    const mappedreq: SavePatternRequest = {patternJson:"", files: new Map<string,{stream: stream.Readable, type: string}>()}
    for await (const p of parts){
      if(p.type==="file") {
        if(p.file.truncated) res.code(400).send("Pliki nie mogą być większe niż 1 MB")
        const buffer=await p.toBuffer()
        mappedreq.files.set(p.fieldname, {stream: stream.Readable.from(buffer), type: p.mimetype})} //petla sie nie skonczy jak nie przeczytam strumienia

      else if(p.fieldname==="pattern") mappedreq.patternJson=`${p.value}`
      else res.code(400).send({message:`Niepoprawny klucz ${p.fieldname}`})
    }
    const service=new PatternService(models["patterns"])
    service.setPaletteService(new PaletteService(models["palettes"]))
    const result=await service.UpdatePattern(req.params.id, req.currentUser?._id!, mappedreq)
    if(result===true) res.code(205).send()
    else res.code(result.code).send({message:result.err})
    
  })
  fastify.delete<IdParams>("/patterns/:id",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req,res)=>{
      const result = await new PatternService(models["patterns"]).DeletePattern(req.params.id, req.currentUser!._id);
      res.code(result)
      if(result===204) res.send(undefined)
      else if(result==404) res.send({message:"Nie znaleziono obrazu"})
      else res.send({message:"Obraz innego użytkownika"})
  })
  //interakcje z wzorami
  fastify.put<IdParams>("/fav/:id",{preHandler:fastify.auth([fastify.jwtIsLoggedIn])},async (req,res)=>{
      const result = await new UserInteractionService(models["users"],models["patterns"]).addToFavourites(req.params.id,req.currentUser!._id)
      if(result===undefined) res.status(200).send()
      else res.status(result.errorType).send({message: result.msg})
  })
  fastify.put<IdParams>("/unfav/:id",{preHandler:fastify.auth([fastify.jwtIsLoggedIn])},async (req,res)=>{
      const result = await new UserInteractionService(models["users"],models["patterns"]).removeFromFavourites(req.params.id,req.currentUser!._id)
      if(result===undefined) res.status(200).send()
      else res.status(result.errorType).send({message: result.msg})
  })
  fastify.post<RatingRequest>("/rate/:id",{schema:ratingRequestSchema,preHandler:fastify.auth([fastify.jwtIsLoggedIn])},async (req,res)=>{
      const result = await new UserInteractionService(models["users"],models["patterns"],models["ratings"]).rate(req.params.id,req.currentUser!._id,req.body.rating)
      if(typeof(result)==="string") res.status(200).send({newRating:result})
      else res.status(result.errorType).send({message: result.msg})
  })
}

export default fastifyPlugin(routes)