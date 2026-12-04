import {
  AccountBalance,
  Book,
  Build,
  BusinessCenter,
  Code,
  Computer,
  DirectionsCar,
  FitnessCenter,
  Flight,
  FolderOpen,
  Games,
  Home,
  LocalHospital,
  MusicNote,
  Palette,
  Pets,
  PhotoCamera,
  Restaurant,
  School,
  Science,
  ShoppingCart,
  SportsSoccer,
  Work,
  Yard,
} from '@mui/icons-material'

import { translate } from '../i18n/translate'
const PROJECT_ICONS = [
  {
    get name() {
      return translate('folder')
    },
    icon: FolderOpen,
    value: 'FolderOpen',
  },
  {
    get name() {
      return translate('work')
    },
    icon: Work,
    value: 'Work',
  },
  {
    get name() {
      return translate('formatting.homeIcon')
    },
    icon: Home,
    value: 'Home',
  },
  {
    get name() {
      return translate('school')
    },
    icon: School,
    value: 'School',
  },
  {
    get name() {
      return translate('business')
    },
    icon: BusinessCenter,
    value: 'BusinessCenter',
  },
  {
    get name() {
      return translate('code')
    },
    icon: Code,
    value: 'Code',
  },
  {
    get name() {
      return translate('build')
    },
    icon: Build,
    value: 'Build',
  },
  {
    get name() {
      return translate('design')
    },
    icon: Palette,
    value: 'Palette',
  },
  {
    get name() {
      return translate('sports')
    },
    icon: SportsSoccer,
    value: 'SportsSoccer',
  },
  {
    get name() {
      return translate('fitness')
    },
    icon: FitnessCenter,
    value: 'FitnessCenter',
  },
  {
    get name() {
      return translate('shopping')
    },
    icon: ShoppingCart,
    value: 'ShoppingCart',
  },
  {
    get name() {
      return translate('food')
    },
    icon: Restaurant,
    value: 'Restaurant',
  },
  {
    get name() {
      return translate('travel')
    },
    icon: Flight,
    value: 'Flight',
  },
  {
    get name() {
      return translate('study')
    },
    icon: Book,
    value: 'Book',
  },
  {
    get name() {
      return translate('music')
    },
    icon: MusicNote,
    value: 'MusicNote',
  },
  {
    get name() {
      return translate('photo')
    },
    icon: PhotoCamera,
    value: 'PhotoCamera',
  },
  {
    get name() {
      return translate('games')
    },
    icon: Games,
    value: 'Games',
  },
  {
    get name() {
      return translate('science')
    },
    icon: Science,
    value: 'Science',
  },
  {
    get name() {
      return translate('finance')
    },
    icon: AccountBalance,
    value: 'AccountBalance',
  },
  {
    get name() {
      return translate('health')
    },
    icon: LocalHospital,
    value: 'LocalHospital',
  },
  {
    get name() {
      return translate('auto')
    },
    icon: DirectionsCar,
    value: 'DirectionsCar',
  },
  {
    get name() {
      return translate('pets')
    },
    icon: Pets,
    value: 'Pets',
  },
  {
    get name() {
      return translate('garden')
    },
    icon: Yard,
    value: 'Garden',
  },
  {
    get name() {
      return translate('tech')
    },
    icon: Computer,
    value: 'Computer',
  },
]
export default PROJECT_ICONS
export const getIconComponent = iconValue => {
  const iconData = PROJECT_ICONS.find(icon => icon.value === iconValue)
  return iconData ? iconData.icon : FolderOpen
}
