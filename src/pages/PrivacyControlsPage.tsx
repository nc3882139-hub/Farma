import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLocalUserData, deleteLocalUserData } from '../repositories/localAdapter'
import { repositories } from '../repositories'

export function PrivacyControlsPage(){
  const [status,setStatus]=useState('')
  const navigate=useNavigate()
  const exportData=async()=>{
    try{
      const profile=await repositories.auth.current()
      if(!profile)throw new Error('Sign in before exporting local data.')
      const data={profile,preferredLanguage:localStorage.getItem('farmconnect-language'),records:getLocalUserData(profile.id)}
      const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'})
      const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='farma-device-data-export.json';link.click();URL.revokeObjectURL(url);setStatus('Device-local export prepared.')
    }catch(cause){setStatus(cause instanceof Error?cause.message:'Could not export device data.')}
  }
  const deleteData=async()=>{
    if(!window.confirm('Delete FARMA data stored on this device for the current profile? This cannot be undone.'))return
    try{
      const profile=await repositories.auth.current()
      if(!profile)throw new Error('Sign in before deleting device-local data.')
      deleteLocalUserData(profile.id)
      await repositories.auth.logout()
      setStatus('Device-local data deleted. This does not delete a configured Supabase account or its server data.')
      navigate('/')
    }catch(cause){setStatus(cause instanceof Error?cause.message:'Could not delete device data.')}
  }
  return <section className="container-app max-w-2xl py-10"><div className="card p-6"><h1 className="text-3xl font-bold text-forest">Privacy & data</h1><p className="mt-3 text-slate-600">These controls export or delete data stored by this browser for the current profile. They do not export or erase records from a configured Supabase project.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><button onClick={()=>void exportData()} className="touch rounded-xl border border-forest px-4 font-bold text-forest">Export device data</button><button onClick={()=>void deleteData()} className="touch rounded-xl border border-red-300 px-4 font-bold text-red-700">Delete device data</button></div>{status&&<p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-green-800">{status}</p>}</div></section>
}
