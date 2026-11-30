import { useTranslation } from 'react-i18next'

export type ProvenanceStatus = 'live'|'cached'|'demo'
export function DataBadge({ source, date, status }: { source:string; date:string; status:ProvenanceStatus }) {
  const { t } = useTranslation()
  const label = status === 'demo' ? t('common.sample') : status
  const cls = status === 'live' ? 'bg-green-100 text-green-800' : status === 'cached' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
  return <div className={`inline-flex flex-wrap items-center gap-1 rounded-full px-2.5 py-1 text-xs ${cls}`} title={`${t('common.source')}: ${source}`}>
    <span className="font-semibold">{label}</span><span aria-hidden="true">·</span><span>{date}</span>
  </div>
}
