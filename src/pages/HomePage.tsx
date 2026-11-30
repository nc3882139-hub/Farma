import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Bot, CloudSun, Sprout, TrendingUp } from 'lucide-react'
import { DataBadge } from '../components/DataBadge'

export function HomePage() {
  const { t }=useTranslation()
  const location=useLocation()
  const routeState=location.state as {privacyNotice?:unknown}|null
  const privacyNotice=typeof routeState?.privacyNotice==='string'?routeState.privacyNotice:''
  const features=[{icon:Bot,title:t('home.featureCards.0.title'),text:t('home.featureCards.0.text'),to:'/assistant'}, {icon:Sprout,title:t('home.featureCards.1.title'),text:t('home.featureCards.1.text'),to:'/crop-doctor'}, {icon:TrendingUp,title:t('home.featureCards.2.title'),text:t('home.featureCards.2.text'),to:'/mandi'}, {icon:CloudSun,title:t('home.featureCards.3.title'),text:t('home.featureCards.3.text'),to:'/weather'}, {icon:Sprout,title:t('home.featureCards.4.title'),text:t('home.featureCards.4.text'),to:'/schemes'}, {icon:TrendingUp,title:t('home.featureCards.5.title'),text:t('home.featureCards.5.text'),to:'/dashboard'}]
  return <>
    {privacyNotice&&<p role="status" className="container-app mt-4 rounded-xl bg-green-50 p-3 text-green-800">{privacyNotice}</p>}
    <section className="overflow-hidden border-b border-green-900/5">
      <div className="container-app grid min-h-[540px] items-center gap-10 py-14 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-bold text-forest">{t('tagline')}</span>
          <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight text-forest md:text-6xl">{t('home.headline')}</h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">{t('home.subtext')}</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link className="touch flex items-center gap-2 rounded-xl bg-forest px-5 font-bold text-white" to="/dashboard">{t('home.explore')}<ArrowRight size={18}/></Link><Link className="touch flex items-center gap-2 rounded-xl border border-forest px-5 font-bold text-forest" to="/assistant"><Bot size={18}/>{t('home.talk')}</Link></div>
        </div>
        <div className="relative grid min-h-[380px] place-items-center rounded-[32px] border border-green-900/10 bg-[#EDF7EF] p-6">
          <div className="absolute inset-8 rounded-full border border-green-800/10"/>
          {['0','1','2','3'].map((n,i)=><article key={n} className={`card absolute w-[190px] p-4 ${i===0?'left-0 top-5':i===1?'right-0 top-16':i===2?'bottom-16 left-2': 'bottom-2 right-4'}`}><p className="font-bold text-forest">{t(`home.floating.${n}.title`)}</p><p className="text-sm text-slate-600">{t(`home.floating.${n}.text`)}</p></article>)}
          <Sprout className="h-32 w-32 text-forest" strokeWidth={1}/>
        </div>
      </div>
    </section>
    <Section title={t('home.featuresTitle')} intro={t('home.featuresIntro')}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({icon:Icon,title,text,to})=><Link key={title} to={to} className="card group p-6"><Icon className="text-forest"/><h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 text-slate-600">{text}</p><ArrowRight className="mt-5 text-leaf transition-transform group-hover:translate-x-1"/></Link>)}</div>
    </Section>
    <Section title={t('home.worksTitle')} soft>
      <div className="grid gap-5 md:grid-cols-3">{['0','1','2'].map(n=><article key={n} className="card p-6"><span className="grid h-10 w-10 place-items-center rounded-full bg-forest font-bold text-white">{Number(n)+1}</span><h3 className="mt-4 text-lg font-bold">{t(`home.steps.${n}.title`)}</h3><p className="mt-2 text-slate-600">{t(`home.steps.${n}.text`)}</p></article>)}</div>
    </Section>
    <Section title={t('home.whyTitle')}>
      <div className="grid gap-5 md:grid-cols-3">{['0','1','2'].map(n=><article key={n} className="p-5"><h3 className="text-xl font-bold text-forest">{t(`home.why.${n}.title`)}</h3><p className="mt-2 text-slate-600">{t(`home.why.${n}.text`)}</p></article>)}</div>
    </Section>
    <Section title={t('home.toolsTitle')} soft>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{['assistant','doctor','mandi','weather'].map((p,i)=><Link key={p} to={`/${p==='assistant'?'assistant':p==='doctor'?'crop-doctor':p}`} className="card p-5"><span className="text-xs font-bold text-forest">{t('common.sample')}</span><h3 className="mt-2 font-bold">{t(features[i].title)}</h3></Link>)}</div>
    </Section>
    <Section title={t('home.updatesTitle')}>
      {[0,1,2].map(i=><article key={i} className="card mb-3 p-5"><div className="flex flex-wrap items-start justify-between gap-3"><h3 className="font-bold">{['আবহাওয়া সংক্রান্ত প্রস্তুতি','মাটির পরিচর্যা','ফসলের বাজার চাহিদা'][i]}</h3><DataBadge source="FARMCONNECT demo editorial" date="2026-11-30" status="demo"/></div><p className="mt-2 text-sm text-slate-600">{t('common.disclaimer')}</p></article>)}
    </Section>
    <Section title={t('home.storiesTitle')} soft>
      <article className="card max-w-3xl p-6"><DataBadge source="Fictional editorial content" date="2026-11-30" status="demo"/><p className="mt-4 text-lg font-semibold">“{t('home.sampleStory')}”</p></article>
    </Section>
    <section className="bg-forest py-16 text-white"><div className="container-app text-center"><h2 className="text-3xl font-bold">{t('home.ctaTitle')}</h2><p className="mx-auto mt-3 max-w-xl text-green-100">{t('home.ctaText')}</p><Link className="touch mx-auto mt-6 flex w-fit items-center rounded-xl bg-white px-6 font-bold text-forest" to="/signup">{t('home.ctaButton')}</Link></div></section>
  </>
}

function Section({title,intro,soft=false,children}:{title:string;intro?:string;soft?:boolean;children:React.ReactNode}) {
  return <section className={soft?'bg-white/70 py-16':'py-16'}><div className="container-app"><h2 className="text-3xl font-bold text-forest">{title}</h2>{intro&&<p className="mt-2 text-slate-600">{intro}</p>}<div className="mt-7">{children}</div></div></section>
}
