import {ProfileEditLoader, ProfileEdit} from "../components/EditUser"
import { RedirectIfNotLoggedIn } from '../utils/RedirectIfNotLoggedIn';
export const Component= ProfileEdit
export const loader = async()=>{RedirectIfNotLoggedIn(); return await ProfileEditLoader()}
