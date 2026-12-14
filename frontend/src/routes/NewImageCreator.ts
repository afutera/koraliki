import {NewImageCreator} from '../components/Editor/NewImageCreator'
import { PaletteLoader } from '../components/Editor/EditorPaletteLoaders';
import { RedirectIfNotLoggedIn } from '../utils/RedirectIfNotLoggedIn';
export const Component=NewImageCreator
export const loader=async () => {RedirectIfNotLoggedIn(); return await PaletteLoader()}
