import { Link, NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Menu, X, Home, Bot, Stethoscope, ChartNoAxesColumn, CloudSun } from 'lucide-react'
import { Logo } from './Logo'

export function Layout() {
  const { t, i18n } = useTranslation()
  const [open,setOpen] = useState(false)
  const nav = [
    ['nav.home','/'],['nav.assistant','/assistant'],['nav.doctor','/crop-doctor'],['nav.mandi','/mandi'],['nav.weather','/weather'],['nav.schemes','/schemes'],['nav.about','/about']
  ] as const
  const setLanguage=(lng:string)=>{ i18n.changeLanguage(lng); localStorage.setItem('farmconnect-language',lng); document.documentElement.lang=lng }
  const tabItems = [
    {to:'/',label:t('nav.home'),icon:Home},{to:'/assistant',label:t('nav.assistant'),icon:Bot},{to:'/crop-doctor',label:t('nav.doctor'),icon:Stethoscope},{to:'/mandi',label:t('nav.mandi'),icon:ChartNoAxesColumn},{to:'/weather',label:t('nav.weather'),icon:CloudSun}
  ]
  return <>
    <header className="sticky top-0 z-50 border-b border-black/5 bg-warm/95 backdrop-blur">
      <div className="container-app flex h-[72px] items-center justify-between">
        <Logo/>
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
          {nav.map(([label,path])=> <NavLink key={path} to={path} className={({isActive})=>`touch flex items-center rounded-xl px-3 text-sm font-semibold ${isActive?'bg-green-100 text-forest':'hover:bg-black/5'}`}>{t(label)}</NavLink>)}
        </nav>
        <div className="flex items-center gap-1">
          <label className="sr-only" htmlFor="language">{t('nav.menu')}</label>
          <select id="language" value={i18n.language} onChange={e=>setLanguage(e.target.value)} className="touch rounded-xl border bg-white px-2 text-sm">
            <option value="bn">বাংলা</option><option value="hi">हिन्दी</option><option value="en">English</option>
          </select>
          <Link className="hidden touch items-center rounded-xl border px-3 text-sm font-semibold md:flex" to="/login">{t('nav.login')}</Link>
          <Link className="hidden touch items-center rounded-xl bg-forest px-4 text-sm font-semibold text-white md:flex" to="/signup">{t('nav.signup')}</Link>
          <button className="touch flex w-12 items-center justify-center rounded-xl md:hidden" onClick={()=>setOpen(true)} aria-label={t('nav.menu')}><Menu/></button>
        </div>
      </div>
      <div className="border-t border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">{t('common.demo')}</div>
    </header>
    {open && <div className="fixed inset-0 z-[60] bg-black/30" role="dialog" aria-modal="true" aria-label={t('nav.menu')}>
      <aside className="ml-auto h-full w-[min(88%,360px)] bg-warm p-5 shadow-2xl">
        <div className="flex items-center justify-between"><Logo/><button className="touch flex w-12 items-center justify-center" onClick={()=>setOpen(false)} aria-label={t('common.close')}><X/></button></div>
        <nav className="mt-6 space-y-1">{nav.map(([label,path])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className="touch flex items-center rounded-xl px-4 font-semibold hover:bg-green-100">{t(label)}</NavLink>)}</nav>
        <div className="mt-5 grid grid-cols-2 gap-2"><Link onClick={()=>setOpen(false)} className="touch flex items-center justify-center rounded-xl border" to="/login">{t('nav.login')}</Link><Link onClick={()=>setOpen(false)} className="touch flex items-center justify-center rounded-xl bg-forest text-white" to="/signup">{t('nav.signup')}</Link></div>
      </aside>
    </div>}
    <main className="pb-20 md:pb-0"><Outlet/></main>
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-white md:hidden" aria-label="Mobile navigation">
      {tabItems.map(({to,label,icon:Icon})=> <NavLink key={to} to={to} className={({isActive})=>`flex min-h-[64px] flex-col items-center justify-center gap-1 text-[11px] ${isActive?'text-forest':'text-slate-600'}`}><Icon size={20}/><span className="max-w-[64px] truncate">{label}</span></NavLink>)}
    </nav>
  </>
}
