import { Link } from 'react-router-dom'
import { Bot, Sprout, IndianRupee, CloudSun } from 'lucide-react'
import { repositories } from '../../repositories'
import { useEffect, useState } from 'react'
import type { Profile } from '../../repositories/types'

export function Dashboard() {
  const [profile,setProfile]=useState<Profile|null>(null)
  useEffect(()=>{ repositories.auth.current().then(setProfile) },[])
  const cards=[{title:'AI Krishi Assistant',to:'/assistant',icon:Bot},{title:'My Farm',to:'/dashboard',icon:Sprout},{title:'Expenses & Income',to:'/dashboard',icon:IndianRupee},{title:'Weather',to:'/weather',icon:CloudSun}]
  return <section className="container-app py-10"><h1 className="text-3xl font-bold text-forest">Farm dashboard</h1><p className="mt-2 text-slate-600">Welcome{profile?.fullName?`, ${profile.fullName}`:''} to your demo dashboard.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(({title,to,icon:Icon})=><Link key={title} to={to} className="card p-5"><Icon className="text-forest"/><h2 className="mt-3 font-bold">{title}</h2></Link>)}</div><div className="mt-6 grid gap-4 md:grid-cols-2"><article className="card p-6"><h2 className="font-bold">Expenses by month</h2><p className="mt-4 text-slate-500">No transaction data yet.</p></article><article className="card p-6"><h2 className="font-bold">Crops by area</h2><p className="mt-4 text-slate-500">No crop data yet.</p></article></div></section>
}
