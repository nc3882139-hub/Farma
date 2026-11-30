import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './en.json'
import bn from './bn.json'
import hi from './hi.json'

const saved = localStorage.getItem('farmconnect-language')

i18n.use(initReactI18next).init({
  resources: { bn: { translation: bn }, hi: { translation: hi }, en: { translation: en } },
  lng: saved || 'bn',
  fallbackLng: 'bn',
  interpolation: { escapeValue: false },
})

export default i18n
