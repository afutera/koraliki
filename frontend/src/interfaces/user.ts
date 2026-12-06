import {type SharedJwtUser} from "@shared/interfaces/user"

interface JwtUser extends SharedJwtUser<string> {}
export {type JwtUser}