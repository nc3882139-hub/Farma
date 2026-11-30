import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { repositories } from '../repositories'

const keys=['fc-profile','fc-farms','fc-crops','fc-transactions','fc-chat','farmconnect-language']

export function PrivacyControlsPage(){
  const [status,setStatus]=useState('')
  const navigate=useNavigate()
  const exportData=()=>{
    const data:Record<string,unknown>={}
    keys.forEach(key=>{const value=localStorage.getItem(key);if(value){try{data[key]=JSON.parse(value)}catch{data[key]=value}}})
    const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'})
    const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='farma-data-export.json';link.click();URL.revokeObjectURL(url);setStatus('Export prepared.')
  }
  const deleteData=async()=>{
    if(!window.confirm('Delete all locally stored FARMA account and farm data? This cannot be undone.'))return
    keys.forEach(key=>localStorage.removeItem(key))
    await repositories.auth.logout()
    setStatus('Local data deleted.')
    navigate('/')
  }
  return <section className="container-app max-w-2xl py-10"><div className="card p-6"><h1 className="text-3xl font-bold text-forest">Privacy & data</h1><p className="mt-3 text-slate-600">Export or delete the data saved on this browser. Demo data is never synced unless Supabase is configured.</p><div className="mt-6 grid gap-3 sm:grid-cols-2"><button onClick={exportData} className="touch rounded-xl border border-forest px-4 font-bold text-forest">Export my data</button><button onClick={deleteData} className="touch rounded-xl border border-red-300 px-4 font-bold text-red-700">Delete local data</button></div>{status&&<p role="status" className="mt-4 rounded-xl bg-green-50 p-3 text-green-800">{status}</p>}</div></section>
}
