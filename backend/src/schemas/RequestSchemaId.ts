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
