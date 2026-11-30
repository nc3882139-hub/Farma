import { useTranslation } from 'react-i18next'

export function Skeleton({ rows=3 }: { rows?:number }) {
  return <div role="status" aria-label="Loading" className="space-y-3">{Array.from({length:rows}).map((_,i)=><div key={i} className="h-20 animate-pulse rounded-2xl bg-slate-200"/>)}</div>
}
export function EmptyState({ title, action }: { title:string; action?:()=>void }) {
  const { t } = useTranslation()
  return <div className="card p-8 text-center"><p className="font-semibold">{title}</p>{action && <button className="touch mt-4 rounded-xl bg-forest px-5 text-white" onClick={action}>{t('common.learnMore')}</button>}</div>
}
export function ErrorState({ retry }: { retry:()=>void }) {
  const { t } = useTranslation()
  return <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"><p className="text-red-800">Could not load this information.</p><button className="touch mt-3 rounded-xl border px-5" onClick={retry}>{t('common.retry')}</button></div>
}
