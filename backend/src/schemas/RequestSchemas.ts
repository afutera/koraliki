import {GetAllUnits} from "@shared/interfaces/patternsizeunits.js"

export const idSchema = {
  schema:{
    params:{
      required: ["id"],
      properties:{
          id: {type: "string", pattern: "[0-9A-Fa-f]{24}"}
      }
    }
  }
}
export interface IdParams{
    Params:{id:string}
}

export const addPatternSchema = {
    body:{
      type: "object",
      required: ["title","height","width","unit","palette"],
      additionalProperties: false,
      properties: {
          title: {type:"string", minLength:1, maxLength: 30},
          height: {type:"number", minimum: 1, maximum: 256, multipleOf: 1},
          width: {type:"number", minimum: 1, maximum: 256, multipleOf: 1},
          unit: {type: "string", enum: GetAllUnits()},
          palette: {type: "string", pattern: "[0-9A-Fa-f]{24}"}
      }
    }
}
//edycja przychodzi w stringu jako JSON i pliki osobno, walidacja nie w fastify, tylko w dekodowaniu
const passwdSchema={
  type: "string",
  maxLength: 60,
  minLength: 10, //zeby mialo inny komunikat niz strong-password
  format: "strong-password",
}
export const passwordCriteria={
  minLength: 10,
  minUpper: 1,
  minDigit: 1,
  minSpecial: 1
}

export const addUserSchema = {
  body:{type:"object",
    additionalProperties:false,
    required:["username","email","password","repeatPassword"],
    properties:{
        username:{type:"string",minLength:1, maxLength: 30},
        email:{type:"string", format:"email"},
        password: passwdSchema,
        repeatPassword: passwdSchema
    }
  }
}

export const loginSchema = {
  body:{type:"object",
    additionalProperties:false,
    required:["email","password"],
    properties:{
        email:{type:"string", format:"email"},
        password: {type:"string"}
    }
  }
}

export const userFilterSchema = {
    params:{
      required: ["id"],
      properties: idSchema.schema.params.properties
    },
    query:{
      additionalProperties:false,
      properties:{
        page: {type:"number"},
        title: {type:"string"},
        sort: {type:"string"},
        sortOrder: {type:"number"},
        isPublic: {type:"string"},
      }
    }
}
export interface userFilterRequest{
    Params:{id:string},
    Querystring:{
        page?: number,
        title?: string,
        sort?: string,
        sortOrder?: number,
        isPublic?: string
    }
}

export const publicFilterSchema = {
    querystring:{
      additionalProperties:false,
      properties:{
        page: {type:"number"},
        title: {type:"string"},
        author: {type:"string"},
        sort: {type:"string"},
        sortOrder: {type:"number"},
        maxBoards: {type:"number"},
        minBoards: {type:"number"},
        withColors: {type:["array","string"], items: {type:"string"}},
        withoutColors: {type:["array","string"], items: {type:"string"}}
      }
    }
}

export interface publicFilterRequest{
    Querystring:{
        page?: number,
        title?: string,
        author?: string,
        sort?: string,
        sortOrder?: number,
        maxBoards?: number,
        minBoards?: number,
        withColors?: string[],
        withoutColors?: string[]
    }
}
export interface RatingRequest{
  Params:{id:string},
  Body:{rating:number}
}
export const ratingRequestSchema = {
  params:{
      required: ["id"],
      properties: idSchema.schema.params.properties
    },
  body:{
    required:["rating"], additionalProperties: false,
    properties:{
      rating:{type:"number",minimum:0, maximum:5}
    }
  }
}
export interface ShowUsersRequest{
  Querystring:{
    page?:number,
    name?:string
  }
}
export const usersRequestSchema = {
  querystring:{
    additionalProperties: false,
    properties:{
      page:{type:"number",minimum:1},
      name:{type:"string"},
    }
  }
}
export interface SetAdmin{
  Body:{
    userId: string,
    isAdmin:boolean
  }
}
export const setAdminSchema = {
  body:{
    required:["userId","isAdmin"],additionalProperties: false,
    properties:{
      isAdmin:{type:"boolean"},
      userId:{type:"string"},
    }
  }
}
export interface PalettesRequest{
  Querystring:{name?:string}
}
export const palettesSchema={
  querystring:{
    additionalProperties:false,
    properties:{
      name:{type:"string"}
    }
  }
}
export const paletteBody={
  type:"object",
  required:["name","colors"], additionalProperties:false,
  properties:{
    _id: idSchema.schema.params.properties.id,
    name:{type:"string", maxLength:30},
    colors:{type:"array",items:{
      type:"object", required:["name","rgb","needsBorder"], additionalProperties:false,
      properties:{
        _id: idSchema.schema.params.properties.id,
        name:{type:"string",maxLength:50},
        rgb:{type: "string", pattern: "#[0-9A-Fa-f]{6}"},
        needsBorder: {type:"boolean"},
        fromTime:{type:"string",format:"date"}
      }
    }}
  }
}