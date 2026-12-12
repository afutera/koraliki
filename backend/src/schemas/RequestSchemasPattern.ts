import { idSchema } from "./RequestSchemaId.ts"
import {GetAllUnits} from "@shared/interfaces/patternsizeunits.js"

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