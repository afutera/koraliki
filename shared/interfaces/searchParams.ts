export interface UserGallerySearchParams{
    title?: string
    sort?: string,
    sortOrder?: -1|1|undefined
    isPublic?: boolean
}
export interface PublicGallerySearchParams{
    title?: string
    sort?: string,
    sortOrder?: -1|1|undefined,
    minBoards?: number,
    maxBoards?: number,
    withColors?: string[],
    withoutColors?: string[],
    author?: string
}