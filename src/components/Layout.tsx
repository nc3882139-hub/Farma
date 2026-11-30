import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Menu, X, Home, Bot, Stethoscope, ChartNoAxesColumn, CloudSun } from 'lucide-react'
import { Logo } from './Logo'
import { isDemoMode, isSupabaseConfigIncomplete, repositories } from '../repositories'

export function Layout() {
  const { t, i18n } = useTranslation()
  const location=useLocation()
  const navigate=useNavigate()
  const [open,setOpen] = useState(false)
  const [authenticated,setAuthenticated]=useState(false)
  const [logoutError,setLogoutError]=useState('')
  const [sessionError,setSessionError]=useState('')
  const menuButtonRef=useRef<HTMLButtonElement>(null)
  const closeButtonRef=useRef<HTMLButtonElement>(null)
  const drawerRef=useRef<HTMLDivElement>(null)
  const wasOpen=useRef(false)
  const nav = [
    ['nav.home','/'],['nav.assistant','/assistant'],['nav.doctor','/crop-doctor'],['nav.mandi','/mandi'],['nav.weather','/weather'],['nav.schemes','/schemes'],['nav.about','/about']
  ] as const
  const setLanguage=(lng:string)=>{ i18n.changeLanguage(lng); localStorage.setItem('farmconnect-language',lng); document.documentElement.lang=lng }
  const logout=async()=>{
    setLogoutError('')
    try{
      await repositories.auth.logout()
      setAuthenticated(false)
      setOpen(false)
      navigate('/',{replace:true})
    }catch(cause){
      setLogoutError(cause instanceof Error?cause.message:'Could not sign out. Please try again.')
    }
  }
  const tabItems = [
    {to:'/',label:t('nav.home'),icon:Home},{to:'/assistant',label:t('nav.assistant'),icon:Bot},{to:'/crop-doctor',label:t('nav.doctor'),icon:Stethoscope},{to:'/mandi',label:t('nav.mandi'),icon:ChartNoAxesColumn},{to:'/weather',label:t('nav.weather'),icon:CloudSun}
  ]
  useEffect(()=>{
    let active=true
    repositories.auth.current()
      .then(profile=>{if(active){setAuthenticated(Boolean(profile));setSessionError('')}})
      .catch(cause=>{if(active){setAuthenticated(false);setSessionError(cause instanceof Error?cause.message:'Could not verify the current session.')}})
    return ()=>{active=false}
  },[location.pathname])
  useEffect(()=>{
    if(!open){
      if(wasOpen.current)menuButtonRef.current?.focus()
      wasOpen.current=false
      return
    }
    wasOpen.current=true
    closeButtonRef.current?.focus()
    const onKeyDown=(event:KeyboardEvent)=>{
      if(event.key==='Escape'){setOpen(false);return}
      if(event.key!=='Tab')return
      const controls=drawerRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], select, input, [tabindex]:not([tabindex="-1"])')
      if(!controls?.length)return
      const first=controls[0],last=controls[controls.length-1]
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
    document.addEventListener('keydown',onKeyDown)
    return()=>document.removeEventListener('keydown',onKeyDown)
  },[open])
  return <>
    <header className="sticky top-0 z-50 border-b border-black/5 bg-warm/95 backdrop-blur">
      <div className="container-app flex h-[72px] items-center justify-between">
        <Logo/>
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
          {nav.map(([label,path])=> <NavLink key={path} to={path} className={({isActive})=>`touch flex items-center rounded-xl px-3 text-sm font-semibold ${isActive?'bg-green-100 text-forest':'hover:bg-black/5'}`}>{t(label)}</NavLink>)}
        </nav>
        <div className="flex items-center gap-1">
          <select id="language" aria-label={t('common.language')} value={i18n.language} onChange={e=>setLanguage(e.target.value)} className="touch rounded-xl border bg-white px-2 text-sm">
            <option value="bn">বাংলা</option><option value="hi">हिन्दी</option><option value="en">English</option>
          </select>
          {authenticated
            ? <button type="button" className="hidden touch items-center rounded-xl border px-3 text-sm font-semibold md:flex" onClick={()=>void logout()}>{t('nav.logout')}</button>
            : <><Link className="hidden touch items-center rounded-xl border px-3 text-sm font-semibold md:flex" to="/login">{t('nav.login')}</Link><Link className="hidden touch items-center rounded-xl bg-forest px-4 text-sm font-semibold text-white md:flex" to="/signup">{t('nav.signup')}</Link></>}
          <button ref={menuButtonRef} className="touch flex w-12 items-center justify-center rounded-xl md:hidden" onClick={()=>setOpen(true)} aria-label={t('nav.menu')} aria-expanded={open} aria-controls="mobile-menu"><Menu/></button>
        </div>
      </div>
      {isDemoMode&&<div className="border-t border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs text-amber-900">{t('common.demo')}</div>}
      {isSupabaseConfigIncomplete&&<div role="alert" className="border-t border-red-200 bg-red-50 px-4 py-1.5 text-center text-xs text-red-900">{t('common.configIncomplete')}</div>}
    </header>
    {(logoutError||sessionError)&&<div role="alert" className="container-app py-2 text-sm text-red-800">{logoutError||sessionError}</div>}
    {open && <div className="fixed inset-0 z-[60] bg-black/30" role="dialog" aria-modal="true" aria-label={t('nav.menu')}>
      <aside id="mobile-menu" ref={drawerRef} className="ml-auto h-full w-[min(88%,360px)] bg-warm p-5 shadow-2xl">
        <div className="flex items-center justify-between"><Logo/><button ref={closeButtonRef} className="touch flex w-12 items-center justify-center rounded-xl focus-visible:outline-forest" onClick={()=>setOpen(false)} aria-label={t('common.close')}><X/></button></div>
        <nav className="mt-6 space-y-1">{nav.map(([label,path])=><NavLink key={path} to={path} onClick={()=>setOpen(false)} className="touch flex items-center rounded-xl px-4 font-semibold hover:bg-green-100">{t(label)}</NavLink>)}</nav>
        <div className="mt-5 grid grid-cols-2 gap-2">{authenticated
          ? <button type="button" onClick={()=>void logout()} className="touch col-span-2 rounded-xl border">{t('nav.logout')}</button>
          : <><Link onClick={()=>setOpen(false)} className="touch flex items-center justify-center rounded-xl border" to="/login">{t('nav.login')}</Link><Link onClick={()=>setOpen(false)} className="touch flex items-center justify-center rounded-xl bg-forest text-white" to="/signup">{t('nav.signup')}</Link></>}</div>
      </aside>
    </div>}
    <main className="pb-20 md:pb-0"><Outlet/></main>
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-white md:hidden" aria-label="Mobile navigation">
      {tabItems.map(({to,label,icon:Icon})=> <NavLink key={to} to={to} className={({isActive})=>`flex min-h-[64px] flex-col items-center justify-center gap-1 text-[11px] ${isActive?'text-forest':'text-slate-600'}`}><Icon size={20}/><span className="max-w-[64px] truncate">{label}</span></NavLink>)}
    </nav>
  </>
}
