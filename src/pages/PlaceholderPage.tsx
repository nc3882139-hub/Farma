import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { DataBadge } from '../components/DataBadge'

export function PlaceholderPage({ title, detail, route }: { title:string; detail:string; route:string }) {
  const { t }=useTranslation()
  return <section className="container-app py-16"><div className="card max-w-3xl p-8"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold text-forest">{title}</h1><DataBadge source="FARMCONNECT demo" date="2026-11-30" status="demo"/></div><p className="mt-4 text-slate-600">{detail}</p><p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{t('common.disclaimer')}</p><Link className="touch mt-6 inline-flex items-center rounded-xl bg-forest px-5 font-bold text-white" to={route}>{t('common.back')}</Link></div></section>
}
