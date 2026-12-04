import Fastify from "fastify";
import fastifyPlugin from "fastify-plugin";
import PaletteService from "@services/PaletteService.js";
import PatternService from "@services/PatternService.js";
import { type SavePatternRequest } from "@services/PatternService.js";
import stream from "stream"
import {idSchema, addPatternSchema, type IdParams, addUserSchema, loginSchema} from "@schemas/RequestSchemas.js"
import { type AddPatternRequest } from "@shared/interfaces/pattern.js";
import AuthService from "@services/AuthService.js";
import { type RegisterRequest, type LoginRequest } from "@shared/interfaces/user.js";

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
  //PALETY
  fastify.get('/palettes', async (req, res) => {
        const palettes=await new PaletteService(models["palettes"]).GetPaletteNames()
        if(palettes.length==0) res.code(400).send({message:"Brak zdefiniowanych palet!"})
        else res.send(palettes)
  })
  fastify.get<IdParams>('/palettes/:id', idSchema, async (req, res) => {
        const colors=await new PaletteService(models["palettes"]).GetShortColorsFormPalette(req.params.id)
        if(colors.length==0) res.code(400).send({message:"Brak kolorów w palecie!"})
        else res.send(colors)
  })
  //WZORY
  fastify.get<IdParams>("/patterns/all", async (req, res)=>{
    const result = await new PatternService(models["patterns"]).GetGalleryPatterns(1,{});
    res.send(result)
  })
  fastify.get("/patterns/user/me",{preHandler: fastify.auth([fastify.jwtIsLoggedIn])}, async (req, res)=>{
    const result = await new PatternService(models["patterns"]).GetProfilePatterns(req.currentUser!._id,req.currentUser!._id,1,{});
    res.send(result)
  })
  fastify.get<IdParams>("/patterns/user/:id",{schema: idSchema.schema, preHandler: fastify.auth([fastify.jwtCheckButAllow])}, async (req, res)=>{
    const result = await new PatternService(models["patterns"]).GetProfilePatterns(req.params.id,req.currentUser===undefined ? undefined:req.currentUser!._id,1,{});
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
}

export default fastifyPlugin(routes)