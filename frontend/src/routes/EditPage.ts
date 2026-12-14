import {EditPage, EditPageLoader} from '../components/EditPage'
import type { LoaderFunctionArgs } from 'react-router';
import { RedirectIfNotLoggedIn } from '../utils/RedirectIfNotLoggedIn';
export const Component=EditPage
export const loader=async (req:LoaderFunctionArgs)=>{
    RedirectIfNotLoggedIn();  return await EditPageLoader(req)
}
