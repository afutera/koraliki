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
      properties:{
          id: idSchema.schema.params.properties.id
      }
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