import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { repositories } from '../repositories'

export function SimplePage({ kind }: { kind:'about'|'privacy'|'terms'|'login'|'signup' }) {
  const { t }=useTranslation()
  if (kind==='login'||kind==='signup') return <section className="container-app max-w-md py-16"><div className="card p-6"><h1 className="text-3xl font-bold text-forest">{t(`auth.${kind}Title`)}</h1><form className="mt-6 space-y-4" onSubmit={async e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const email=String(fd.get('email'));const password=String(fd.get('password'));const p=kind==='signup'?await repositories.auth.signup(email,password):await repositories.auth.login(email,password);await repositories.auth.saveProfile(p);window.location.assign('/onboarding')}}><label className="block">{t('auth.email')}<input name="email" required type="email" className="touch mt-1 w-full rounded-xl border px-4"/></label><label className="block">{t('auth.password')}<input name="password" required minLength={6} type="password" className="touch mt-1 w-full rounded-xl border px-4"/></label><button className="touch w-full rounded-xl bg-forest font-bold text-white" type="submit">{t(`auth.${kind}Title`)}</button></form><button className="touch mt-3 w-full rounded-xl border" disabled title={t('common.coming')}>{t('auth.google')} — {t('common.coming')}</button><Link className="mt-4 block text-center font-semibold text-forest" to="/dashboard">{t('auth.guest')}</Link></div></section>
  const text=t(`pages.${kind}Text`)
  return <section className="container-app max-w-3xl py-16"><article className="card p-8"><span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800">{t('pages.draft')}</span><h1 className="mt-5 text-4xl font-bold text-forest">{t(`pages.${kind}`)}</h1><p className="mt-5 text-lg text-slate-700">{text}</p></article></section>
}
