import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import enTranslations from './locales/en.json'
import ptBrTranslations from './locales/pt-BR.json'

const resources = {
  en: {
    translation: enTranslations
  },
  'pt-BR': {
    translation: ptBrTranslations
  }
}

// Detectar idioma do navegador ou usar padrão
const getInitialLanguage = () => {
  const saved = localStorage.getItem('i18nextLng')
  if (saved) return saved
  
  const browserLang = navigator.language || navigator.userLanguage
  if (browserLang.startsWith('pt')) return 'pt-BR'
  return 'en'
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: getInitialLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })

export default i18n
