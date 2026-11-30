import { useEffect, useState } from 'react'
import { Camera, Upload, AlertTriangle, Trash2 } from 'lucide-react'
import { demoImage } from '../../providers/demo'
import { repositories } from '../../repositories'

type Analysis={id:string;crop:string;symptoms:string[];result:Awaited<ReturnType<typeof demoImage.analyze>>;createdAt:string}
const analysisKey=(userId:string)=>`fc-crop-analyses:${userId}`
const read=(userId:string):Analysis[]=>{try{return JSON.parse(localStorage.getItem(analysisKey(userId))||'[]')}catch{return[]}}

export function CropDoctorPage(){
 const [crop,setCrop]=useState('Paddy');const [symptoms,setSymptoms]=useState<string[]>([]);const [preview,setPreview]=useState('');const [file,setFile]=useState<File|null>(null);const [busy,setBusy]=useState(false);const [analyses,setAnalyses]=useState<Analysis[]>([]);const [userId,setUserId]=useState('')
 useEffect(()=>{let mounted=true;void repositories.auth.current().then(profile=>{if(mounted&&profile){setUserId(profile.id);setAnalyses(read(profile.id))}});return()=>{mounted=false}},[])
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview])
 const validate=(selected:File)=>{
   if(!['image/jpeg','image/png','image/webp'].includes(selected.type))return 'Choose a JPG, PNG or WebP image.'
   if(selected.size>5*1024*1024)return 'Image must be smaller than 5 MB.'
   if(preview)URL.revokeObjectURL(preview);setFile(selected);setPreview(URL.createObjectURL(selected));return ''
 }
 const analyze=async()=>{
   if(!file||!userId)return
   setBusy(true)
   try{const result=await demoImage.analyze(file,crop,symptoms)
   const item={id:crypto.randomUUID(),crop,symptoms,result,createdAt:new Date().toISOString()}
   const next=[item,...read(userId)].slice(0,10);localStorage.setItem(analysisKey(userId),JSON.stringify(next));setAnalyses(next)}finally{setBusy(false)}
 }
 const remove=(id:string)=>{if(confirm('Delete this analysis?')){const next=read(userId).filter(x=>x.id!==id);localStorage.setItem(analysisKey(userId),JSON.stringify(next));setAnalyses(next)}}
 return <section className="container-app max-w-5xl py-10"><div className="flex items-center gap-3"><Camera className="text-forest"/><h1 className="text-3xl font-bold text-forest">Crop Doctor</h1></div><p role="note" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle size={16} className="mr-2 inline"/>Simulated analysis — not a real diagnosis or a substitute for a local expert. No pesticide or chemical dosage is provided.</p><div className="mt-6 grid gap-5 md:grid-cols-[1fr_1fr]"><div className="card p-5"><label className="block font-semibold">Crop<select value={crop} onChange={e=>setCrop(e.target.value)} className="touch mt-2 w-full rounded-xl border px-3"><option>Paddy</option><option>Potato</option><option>Jute</option><option>Mustard</option><option>Vegetable</option></select></label><fieldset className="mt-5"><legend className="font-semibold">Visible symptoms</legend><div className="mt-2 grid grid-cols-2 gap-2">{['Yellow leaves','Brown spots','Leaf curling','Wilting','Visible insects','White powder'].map(s=><label key={s} className="flex min-h-12 items-center gap-2 rounded-xl border px-3"><input type="checkbox" checked={symptoms.includes(s)} onChange={e=>setSymptoms(v=>e.target.checked?[...v,s]:v.filter(x=>x!==s))}/>{s}</label>)}</div></fieldset><label className="mt-5 block"><span className="font-semibold">Photo</span><span className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-700/20 bg-green-50/40 text-center"><Upload/><span className="mt-2 text-sm">JPG, PNG or WebP · max 5 MB</span></span><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.currentTarget.files?.[0];if(f){const error=validate(f);if(error)alert(error)}}}/></label>{preview&&<img src={preview} alt={`Selected ${crop} image preview`} className="mt-4 max-h-72 w-full rounded-xl object-cover"/>}<button onClick={()=>void analyze()} disabled={!file||busy||!userId} className="touch mt-5 w-full rounded-xl bg-forest px-5 font-bold text-white disabled:opacity-50">{busy?'Analyzing locally…':'Analyze sample'}</button></div><div className="card p-5"><h2 className="text-xl font-bold">Previous analyses</h2>{analyses.length===0?<p className="mt-4 text-slate-500">No saved analyses yet.</p>:<div className="mt-4 space-y-3">{analyses.map(a=><article key={a.id} className="rounded-xl border p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{a.crop}</p><p className="text-xs text-slate-500">{new Date(a.createdAt).toLocaleString('bn-IN')}</p></div><button onClick={()=>remove(a.id)} className="touch flex w-12 items-center justify-center rounded-lg border" aria-label="Delete analysis"><Trash2 size={17}/></button></div><p className="mt-3 text-sm"><b>Possible cause:</b> {a.result.possibleIssues[0]}</p><p className="mt-2 text-xs font-bold text-amber-800">Confidence: {a.result.confidence} — limited by sample data</p><ul className="mt-2 list-disc pl-5 text-sm">{a.result.guidance.map(x=><li key={x}>{x}</li>)}</ul></article>)}</div>}</div></div><p className="mt-5 text-sm text-slate-600">For disease or crop-protection decisions, contact the nearest Krishi Vigyan Kendra (KVK), Block Agriculture Office or a verified expert.</p></section>
}
