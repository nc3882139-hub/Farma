import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { repositories } from '../../repositories'
import type { Farm } from '../../repositories/types'
import { uid } from '../../repositories/localAdapter'

const schema=z.object({name:z.string().min(2),farmerName:z.string().min(2),state:z.string().min(2),district:z.string().min(2),village:z.string().min(1),area:z.number().positive(),unit:z.enum(['acre','bigha','hectare']),soilType:z.string().min(2),irrigationType:z.string().min(2),farmingType:z.enum(['conventional','organic','mixed'])})
type Form=z.infer<typeof schema>
export const hectare=(area:number,unit:Form['unit'])=>unit==='acre'?area*0.404686:unit==='bigha'?area*0.1338:area
export function FarmPage(){
 const [farms,setFarms]=useState<Farm[]>([]);const [editing,setEditing]=useState<Farm|null>(null)
 const load=()=>repositories.farm.list('demo').then(setFarms);useEffect(()=>{load()},[])
 const {register,handleSubmit,reset,formState:{errors}}=useForm<Form>({resolver:zodResolver(schema),defaultValues:{state:'West Bengal',unit:'bigha',farmingType:'conventional'}})
 const save=handleSubmit(async d=>{await repositories.farm.save({...d,id:editing?.id||uid(),area:hectare(d.area,d.unit),createdAt:editing?.createdAt||new Date().toISOString()},'demo');reset();setEditing(null);load()})
 const remove=async(f:Farm)=>{if(confirm(`Delete ${f.name}?`)){await repositories.farm.remove(f.id,'demo');load()}}
 return <section className="container-app py-10"><h1 className="text-3xl font-bold text-forest">My Digital Farm</h1><p className="mt-2 text-sm text-slate-600">Area is stored in hectares. 1 West Bengal bigha = 0.1338 ha (editable assumption).</p><form onSubmit={save} className="card mt-6 grid gap-4 p-6 md:grid-cols-2">{(['name','farmerName','state','district','village','area','soilType','irrigationType'] as const).map(name=><label key={name} className="block capitalize">{name}<input {...register(name,{valueAsNumber:name==='area'||undefined})} type={name==='area'?'number':'text'} step={name==='area'?'0.01':undefined} className="touch mt-1 w-full rounded-xl border px-4"/>{errors[name]&&<span className="text-sm text-red-700">Valid value required</span>}</label>)}<label>Unit<select {...register('unit')} className="touch mt-1 w-full rounded-xl border px-3"><option value="bigha">Bigha</option><option value="acre">Acre</option><option value="hectare">Hectare</option></select></label><label>Farming type<select {...register('farmingType')} className="touch mt-1 w-full rounded-xl border px-3"><option value="conventional">Conventional</option><option value="organic">Organic</option><option value="mixed">Mixed</option></select></label><button type="submit" className="touch rounded-xl bg-forest font-bold text-white md:col-span-2">Save farm</button></form><div className="mt-6 grid gap-4 md:grid-cols-2">{farms.map(f=><article key={f.id} className="card p-5"><h2 className="text-xl font-bold">{f.name}</h2><p>{f.village}, {f.district}</p><p className="mt-2 text-sm">{f.area.toFixed(3)} ha · {f.farmingType}</p><div className="mt-4 flex gap-2"><button onClick={()=>{setEditing(f);reset(f)}} className="touch rounded-xl border px-4">Edit</button><button onClick={()=>remove(f)} className="touch rounded-xl border border-red-200 px-4 text-red-700">Delete</button></div></article>)}{farms.length===0&&<p className="card p-6">No farms yet. Add your first farm above.</p>}</div></section>
}
