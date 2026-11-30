import { useEffect, useState } from 'react'
import { repositories } from '../../repositories'
import type { Crop } from '../../repositories/types'
import { uid } from '../../repositories/localAdapter'

export function CropJourneyPage(){
 const [farms,setFarms]=useState<Awaited<ReturnType<typeof repositories.farm.list>>>([])
 const [crops,setCrops]=useState<Crop[]>([])
 const [name,setName]=useState('Paddy');const [variety,setVariety]=useState('Aman');const [farmId,setFarmId]=useState('')
 useEffect(()=>{repositories.farm.list('demo').then(f=>{setFarms(f);if(f[0])setFarmId(f[0].id)});repositories.crop.list('', 'demo').then(setCrops)},[])
 const add=async()=>{if(!farmId)return;await repositories.crop.save({id:uid(),farmId,name,variety,sowingDate:new Date().toISOString().slice(0,10),harvestDate:new Date(Date.now()+120*86400000).toISOString().slice(0,10),stage:'Sowing',createdAt:new Date().toISOString()},'demo');setCrops(await repositories.crop.list(farmId,'demo'))}
 return <section className="container-app py-10"><h1 className="text-3xl font-bold text-forest">Crop Journey</h1><div className="card mt-6 grid gap-3 p-6 md:grid-cols-4"><label>Crop<input value={name} onChange={e=>setName(e.target.value)} className="touch mt-1 w-full rounded-xl border px-3"/></label><label>Variety<input value={variety} onChange={e=>setVariety(e.target.value)} className="touch mt-1 w-full rounded-xl border px-3"/></label><label>Farm<select value={farmId} onChange={e=>setFarmId(e.target.value)} className="touch mt-1 w-full rounded-xl border px-3"><option value="">Select farm</option>{farms.map(f=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label><button onClick={add} disabled={!farmId} className="touch mt-auto rounded-xl bg-forest font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">Add crop</button></div><div className="mt-6 grid gap-4 md:grid-cols-2">{crops.map(c=><article key={c.id} className="card p-5"><h2 className="text-xl font-bold">{c.name} — {c.variety}</h2><div className="mt-4"><div className="h-2 rounded-full bg-slate-200"><div className="h-2 w-1/4 rounded-full bg-leaf"/></div><p className="mt-2 text-sm">Current stage: {c.stage} · 25%</p></div></article>)}{crops.length===0&&<p className="card p-6">No crops yet. Add a crop using a saved farm.</p>}</div></section>
}
