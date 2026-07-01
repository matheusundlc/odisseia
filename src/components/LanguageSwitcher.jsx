import { useTranslation } from 'react-i18next'
import styles from './LanguageSwitcher.module.css'

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'pt-BR' : 'en'
    i18n.changeLanguage(newLang)
    localStorage.setItem('i18nextLng', newLang)
  }

  return (
    <button 
      className={styles.switcher}
      onClick={toggleLanguage}
      aria-label="Toggle language"
      title={i18n.language === 'en' ? 'Português' : 'English'}
    >
      {i18n.language === 'en' ? 'PT' : 'EN'}
    </button>
  )
}
