export interface SharedPublicUser<IdType>{
    _id?: IdType,
    username: string,
    description: string,
    createdAt: Date
}

export interface SharedPrivateUser<IdType> extends SharedPublicUser<IdType>{
    email: string,
    password: string,
    isAdmin: boolean,
    isMainAdmin? : boolean,
    favouritePatterns: Array<IdType>
}

export interface SharedJwtUser<IdType>{
    _id: IdType,
    username: string,
    isAdmin: boolean,
    isMainAdmin : boolean
}

export interface RegisterRequest{
    email: string,
    username: string,
    password: string,
    repeatPassword: string
}
export interface LoginRequest{
    email: string,
    password: string
}
export interface UserListElem<IdType>{
    _id:IdType,
    username: string
}
export interface UserList<IdType>{
    pageNo:number,
    pageCount:number,
    users: UserListElem<IdType>[]
}