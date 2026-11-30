import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Logo } from './Logo'

export function Footer() {
  const { t }=useTranslation()
  return <footer className="border-t bg-white"><div className="container-app grid gap-8 py-10 md:grid-cols-3"><div><Logo/><p className="mt-3 max-w-xs text-sm text-slate-600">{t('footer.description')}</p></div><div><h2 className="font-bold">{t('footer.links')}</h2><div className="mt-3 grid gap-2 text-sm"><Link to="/assistant">{t('nav.assistant')}</Link><Link to="/mandi">{t('nav.mandi')}</Link><Link to="/weather">{t('nav.weather')}</Link></div></div><div><h2 className="font-bold">{t('footer.legal')}</h2><div className="mt-3 grid gap-2 text-sm"><Link to="/about">{t('nav.about')}</Link><Link to="/privacy">{t('nav.privacy')??t('pages.privacy')}</Link><Link to="/terms">{t('nav.terms')??t('pages.terms')}</Link></div></div></div><div className="border-t"><div className="container-app flex flex-wrap justify-between gap-3 py-5 text-xs text-slate-600"><p>{t('home.advisory')}</p><p>© 2026 {t('brand')}. {t('footer.rights')}</p></div></div></footer>
}
