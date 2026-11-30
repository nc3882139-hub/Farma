import { useEffect, useState } from 'react'
import { Camera, Upload, AlertTriangle, Trash2 } from 'lucide-react'
import { demoImage } from '../../providers/demo'
import { repositories } from '../../repositories'
import { z } from 'zod'

const analysisSchema=z.object({
 id:z.string(),
 crop:z.string(),
 symptoms:z.array(z.string()),
 result:z.object({
  possibleIssues:z.array(z.string()),
  observed:z.array(z.string()),
  confidence:z.string(),
  guidance:z.array(z.string()),
 }),
 createdAt:z.string(),
})
type Analysis=z.infer<typeof analysisSchema>
const analysisKey=(userId:string)=>`fc-crop-analyses:${userId}`
const read=(userId:string):Analysis[]=>{
 try{return z.array(analysisSchema).parse(JSON.parse(localStorage.getItem(analysisKey(userId))||'[]'))}
 catch(cause){throw new Error('Saved crop analyses could not be read. They were left unchanged.',{cause})}
}

export function CropDoctorPage(){
 const [crop,setCrop]=useState('Paddy');const [symptoms,setSymptoms]=useState<string[]>([]);const [preview,setPreview]=useState('');const [file,setFile]=useState<File|null>(null);const [fileError,setFileError]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);const [analyses,setAnalyses]=useState<Analysis[]>([]);const [userId,setUserId]=useState('')
 useEffect(()=>{let mounted=true;void repositories.auth.current().then(profile=>{if(mounted&&profile){setUserId(profile.id);setAnalyses(read(profile.id))}}).catch(cause=>{if(mounted)setError(cause instanceof Error?cause.message:'Could not load crop analyses.')});return()=>{mounted=false}},[])
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview])
 const validate=(selected:File)=>{
   if(!['image/jpeg','image/png','image/webp'].includes(selected.type))return 'Choose a JPG, PNG or WebP image.'
   if(selected.size>5*1024*1024)return 'Image must be smaller than 5 MB.'
   if(preview)URL.revokeObjectURL(preview);setFile(selected);setPreview(URL.createObjectURL(selected));setFileError('');return ''
 }
 const analyze=async()=>{
   if(!file||!userId)return
   setBusy(true)
   setError('')
   try{
    const result=await demoImage.analyze(file,crop,symptoms)
    const item={id:crypto.randomUUID(),crop,symptoms,result,createdAt:new Date().toISOString()}
    const next=[item,...read(userId)].slice(0,10)
    localStorage.setItem(analysisKey(userId),JSON.stringify(next))
    setAnalyses(next)
   }catch(cause){setError(cause instanceof Error?cause.message:'Could not save this analysis.')}
   finally{setBusy(false)}
 }
 const remove=(id:string)=>{if(!confirm('Delete this analysis?'))return;try{const next=read(userId).filter(x=>x.id!==id);localStorage.setItem(analysisKey(userId),JSON.stringify(next));setAnalyses(next);setError('')}catch(cause){setError(cause instanceof Error?cause.message:'Could not delete this analysis.')}}
 return <section className="container-app max-w-5xl py-10"><div className="flex items-center gap-3"><Camera className="text-forest"/><h1 className="text-3xl font-bold text-forest">Crop Doctor</h1></div><p role="note" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><AlertTriangle size={16} className="mr-2 inline"/>Simulated analysis — not a real diagnosis or a substitute for a local expert. No pesticide or chemical dosage is provided.</p>{error&&<p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-red-800">{error}</p>}<div className="mt-6 grid gap-5 md:grid-cols-[1fr_1fr]"><div className="card p-5"><label className="block font-semibold">Crop<select value={crop} onChange={e=>setCrop(e.target.value)} className="touch mt-2 w-full rounded-xl border px-3"><option>Paddy</option><option>Potato</option><option>Jute</option><option>Mustard</option><option>Vegetable</option></select></label><fieldset className="mt-5"><legend className="font-semibold">Visible symptoms</legend><div className="mt-2 grid grid-cols-2 gap-2">{['Yellow leaves','Brown spots','Leaf curling','Wilting','Visible insects','White powder'].map(s=><label key={s} className="flex min-h-12 items-center gap-2 rounded-xl border px-3"><input type="checkbox" checked={symptoms.includes(s)} onChange={e=>setSymptoms(v=>e.target.checked?[...v,s]:v.filter(x=>x!==s))}/>{s}</label>)}</div></fieldset><div className="mt-5"><p id="photo-label" className="font-semibold">Photo</p><label htmlFor="crop-photo" className="mt-2 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-green-700/20 bg-green-50/40 text-center"><Upload/><span className="mt-2 text-sm">JPG, PNG or WebP · max 5 MB</span></label><input id="crop-photo" aria-labelledby="photo-label" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{const f=e.currentTarget.files?.[0];if(f){const validationError=validate(f);setFileError(validationError)}}}/>{fileError&&<p role="alert" className="mt-2 text-sm text-red-700">{fileError}</p>}</div>{preview&&<img src={preview} alt={`Selected ${crop} image preview`} className="mt-4 max-h-72 w-full rounded-xl object-cover"/>}<button onClick={()=>void analyze()} disabled={!file||busy||!userId} className="touch mt-5 w-full rounded-xl bg-forest px-5 font-bold text-white disabled:opacity-50">{busy?'Analyzing locally…':'Analyze sample'}</button></div><div className="card p-5"><h2 className="text-xl font-bold">Previous analyses</h2>{analyses.length===0?<p className="mt-4 text-slate-500">No saved analyses yet.</p>:<div className="mt-4 space-y-3">{analyses.map(a=><article key={a.id} className="rounded-xl border p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold">{a.crop}</p><p className="text-xs text-slate-500">{new Date(a.createdAt).toLocaleString('bn-IN')}</p></div><button onClick={()=>remove(a.id)} className="touch flex w-12 items-center justify-center rounded-lg border" aria-label="Delete analysis"><Trash2 size={17}/></button></div><p className="mt-3 text-sm"><b>Possible cause:</b> {a.result.possibleIssues[0]}</p><p className="mt-2 text-xs font-bold text-amber-800">Confidence: {a.result.confidence} — limited by sample data</p><ul className="mt-2 list-disc pl-5 text-sm">{a.result.guidance.map(x=><li key={x}>{x}</li>)}</ul></article>)}</div>}</div></div><p className="mt-5 text-sm text-slate-600">For disease or crop-protection decisions, contact the nearest Krishi Vigyan Kendra (KVK), Block Agriculture Office or a verified expert.</p></section>
}
