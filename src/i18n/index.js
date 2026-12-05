import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import ptBR from './locales/pt-BR.json'

// Para adicionar um idioma: crie locales/<codigo>.json com as mesmas chaves e registre aqui.
export const resources = {
  'pt-BR': { translation: ptBR },
}

export const DEFAULT_LANG = 'pt-BR'

i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANG,
  fallbackLng: DEFAULT_LANG,
  interpolation: { escapeValue: false }, // o React já escapa
  returnNull: false,
})

const syncHtmlLang = (lng) => { if (typeof document !== 'undefined') document.documentElement.lang = lng }
syncHtmlLang(i18n.language)
i18n.on('languageChanged', syncHtmlLang)

export default i18n
