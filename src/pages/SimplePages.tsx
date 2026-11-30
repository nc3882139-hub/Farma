import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, type FormEvent } from 'react'
import { isDemoMode, isSupabaseConfigIncomplete, repositories } from '../repositories'

export function SimplePage({ kind }: { kind:'about'|'privacy'|'terms'|'login'|'signup' }) {
  const { t }=useTranslation()
  const navigate=useNavigate()
  const location=useLocation()
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  if (kind==='login'||kind==='signup') {
    const submit=async(e:FormEvent<HTMLFormElement>)=>{
      e.preventDefault();setError('');setBusy(true)
      const form=new FormData(e.currentTarget)
      try{
        const email=String(form.get('email'));const password=String(form.get('password'))
        const profile=kind==='signup'?await repositories.auth.signup(email,password):await repositories.auth.login(email,password)
        await repositories.auth.saveProfile(profile)
        const returnTo=(location.state as {from?:string}|null)?.from
        navigate(kind==='signup'?'/onboarding':returnTo||'/dashboard',{replace:true})
      }catch(cause){setError(cause instanceof Error?cause.message:'Authentication failed. Please try again.')}
      finally{setBusy(false)}
    }
    const startDemo=async()=>{
      setError('')
      try{await repositories.auth.login('demo@farma.local','demo');navigate('/dashboard',{replace:true})}
      catch(cause){setError(cause instanceof Error?cause.message:'Could not start the demo session.')}
    }
    return <section className="container-app max-w-md py-16"><div className="card p-6"><h1 className="text-3xl font-bold text-forest">{t(`auth.${kind}Title`)}</h1>{isDemoMode&&<p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Demo access is local to this browser and does not verify passwords. Do not enter a real password.</p>}{isSupabaseConfigIncomplete&&<p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">Supabase configuration is incomplete. Set both VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.</p>}<form className="mt-6 space-y-4" onSubmit={submit}><label className="block">{t('auth.email')}<input name="email" required autoComplete="email" type="email" className="touch mt-1 w-full rounded-xl border px-4"/></label><label className="block">{t('auth.password')}<input name="password" required minLength={6} autoComplete={kind==='signup'?'new-password':'current-password'} type="password" className="touch mt-1 w-full rounded-xl border px-4"/></label>{error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}<button disabled={busy||isSupabaseConfigIncomplete} className="touch w-full rounded-xl bg-forest font-bold text-white disabled:opacity-60" type="submit">{busy?'Please wait…':t(`auth.${kind}Title`)}</button></form><button className="touch mt-3 w-full rounded-xl border" disabled title={t('common.coming')}>{t('auth.google')} — {t('common.coming')}</button>{isDemoMode&&<button type="button" className="touch mt-3 w-full rounded-xl border border-forest font-semibold text-forest" onClick={startDemo}>{t('auth.guest')}</button>}<Link className="mt-4 block text-center font-semibold text-forest" to={kind==='login'?'/signup':'/login'}>{kind==='login'?t('nav.signup'):t('nav.login')}</Link></div></section>
  }
  const text=t(`pages.${kind}Text`)
  return <section className="container-app max-w-3xl py-16"><article className="card p-8"><span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-800">{t('pages.draft')}</span><h1 className="mt-5 text-4xl font-bold text-forest">{t(`pages.${kind}`)}</h1><p className="mt-5 text-lg text-slate-700">{text}</p></article></section>
}
