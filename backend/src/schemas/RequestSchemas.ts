import { idSchema } from "./RequestSchemaId.ts"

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
export const newPasswordSchema={
  body:{
    required:["oldPassword","newPassword2","newPassword"], additionalProperties: false,
    properties:{
      oldPassword: {type:"string"},
      newPassword2: {type:"string"},
      newPassword: passwdSchema
    }
  }
}
export const editUserSchema={
  body:{
    required:["username","desc"], additionalProperties: false,
    properties:{
      username: {type:"string", maxLength:30, minLength:1},
      desc: {type:"string",maxLength:150, minLength:1}
    }
  }
}
export interface NewPasswordRequest{
  Body:{
      oldPassword: string,
      newPassword2: string,
      newPassword: string
  }
}
export interface EditUserRequest{
  Body:{
    username:string,
    desc:string
  }
}