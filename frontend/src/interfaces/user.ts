import {type SharedJwtUser} from "../../../shared/interfaces/user"
import type { SharedPublicUser } from "../../../shared/interfaces/user";
import type GalleryResponse from "./GalleryResponse";

export interface JwtUser extends SharedJwtUser<string> {}

export interface PublicUser extends SharedPublicUser<string> {}

export interface Profile {
    user: PublicUser,
    authorOf: GalleryResponse,
    favouritePatterns: GalleryResponse,
    isMe: boolean,
    patternCount: number
}
export interface EditProfile {
    _id:string,
    username:string,
    description:string
}

