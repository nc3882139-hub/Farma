import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLocalUserData, deleteLocalUserData } from '../repositories/localAdapter'
import { repositories } from '../repositories'

export function PrivacyControlsPage(){
  const [status,setStatus]=useState('')
  const [statusIsError,setStatusIsError]=useState(false)
  const [busy,setBusy]=useState(false)
  const [confirmLocalDeletion,setConfirmLocalDeletion]=useState(false)
  const navigate=useNavigate()
  const exportData=async()=>{
    setBusy(true)
    setStatus('')
    try{
      const profile=await repositories.auth.current()
      if(!profile)throw new Error('Sign in before exporting local data.')
      const data={profile,preferredLanguage:localStorage.getItem('farmconnect-language'),records:getLocalUserData(profile.id)}
      const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'})
      const url=URL.createObjectURL(blob)
      const link=document.createElement('a')
      link.href=url
      link.download='farma-device-data-export.json'
      document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(()=>URL.revokeObjectURL(url),1000)
      setStatusIsError(false)
      setStatus('Download requested. The export contains this profile and the FARMA records saved in this browser; store it securely.')
    }catch(cause){
      setStatusIsError(true)
      setStatus(cause instanceof Error?cause.message:'Could not export device data.')
    }finally{setBusy(false)}
  }
  const deleteData=async()=>{
    if(!confirmLocalDeletion)return
    setBusy(true)
    setStatus('')
    try{
      const profile=await repositories.auth.current()
      if(!profile)throw new Error('Sign in before deleting device-local data.')
      deleteLocalUserData(profile.id)
      await repositories.auth.logout()
      navigate('/',{state:{privacyNotice:'Device-local data deleted. This does not delete a configured Supabase account or its server data.'}})
    }catch(cause){
      setStatusIsError(true)
      setStatus(cause instanceof Error?cause.message:'Could not delete device data.')
    }finally{setBusy(false)}
  }
  return <section className="container-app max-w-2xl py-10"><div className="card p-6"><h1 className="text-3xl font-bold text-forest">Privacy & data</h1><p className="mt-3 text-slate-600">Export downloads this browser’s current profile and stored FARMA records as a JSON file. Keep the file secure because it may contain personal and farm information.</p><p className="mt-3 text-slate-600">In demo mode, FARMA records persist in this browser’s local storage until you delete them or clear this browser’s site data. Anyone with access to this browser profile may be able to access them.</p><p className="mt-3 text-slate-600">Delete device data removes this profile’s FARMA records stored in this browser and signs you out. It does not delete your Supabase account or any server-side records. Remote account deletion is not available here.</p><div className="mt-6 grid gap-3"><button type="button" disabled={busy} onClick={()=>void exportData()} className="touch rounded-xl border border-forest px-4 font-bold text-forest disabled:opacity-60">Export device data</button><label className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-950"><input type="checkbox" checked={confirmLocalDeletion} disabled={busy} onChange={event=>setConfirmLocalDeletion(event.target.checked)} className="mt-1"/>I understand this permanently deletes only FARMA data stored locally for this profile on this browser. Supabase account and server data are not deleted.</label><button type="button" disabled={busy||!confirmLocalDeletion} onClick={()=>void deleteData()} className="touch rounded-xl border border-red-300 px-4 font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-60">Delete device data</button></div>{status&&<p role={statusIsError?'alert':'status'} className={`mt-4 rounded-xl p-3 ${statusIsError?'bg-red-50 text-red-800':'bg-green-50 text-green-800'}`}>{status}</p>}</div></section>
}
