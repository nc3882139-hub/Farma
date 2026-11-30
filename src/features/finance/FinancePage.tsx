import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { repositories } from '../../repositories'
import type { Transaction } from '../../repositories/types'
import { uid } from '../../repositories/localAdapter'

const schema=z.object({type:z.enum(['income','expense']),date:z.string().refine(d=>new Date(d)<=new Date(new Date().setHours(23,59,59,999)),{message:'Date cannot be far in the future'}),category:z.string().min(2),amount:z.number().positive(),notes:z.string().optional()})
export function FinancePage(){
 const [items,setItems]=useState<Transaction[]>([]);const load=()=>repositories.transaction.list('demo').then(setItems);useEffect(()=>{load()},[])
 const [month,setMonth]=useState('all')
 const [cropFilter,setCropFilter]=useState('all')
 const {register,handleSubmit,reset,formState:{errors}}=useForm<z.infer<typeof schema>>({resolver:zodResolver(schema),defaultValues:{type:'expense',date:new Date().toISOString().slice(0,10)}})
 const save=handleSubmit(async d=>{const transaction:Transaction={...d,id:uid(),farmId:'demo',notes:d.notes||''};await repositories.transaction.save(transaction,'demo');reset();load()})
 const income=items.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0),expense=items.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0)
 const inr=(n:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n)
 const filtered=items.filter(x=>month==='all'||x.date.slice(0,7)===month).filter(x=>cropFilter==='all'||(x.cropId||'demo')===cropFilter)
 const filteredIncome=filtered.filter(x=>x.type==='income').reduce((s,x)=>s+x.amount,0)
 const filteredExpense=filtered.filter(x=>x.type==='expense').reduce((s,x)=>s+x.amount,0)
 const exportCsv=()=>{
  const header=['Date','Type','Category','Amount','Notes']
  const rows=filtered.map(x=>[x.date,x.type,x.category,String(x.amount),x.notes])
  const csv=[header,...rows].map(row=>row.map(v=>`"${v.replaceAll('"','""')}"`).join(',')).join('\n')
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='farma-finance.csv';link.click();URL.revokeObjectURL(url)
 }
 const months=[...new Set(items.map(x=>x.date.slice(0,7)))]
 return <section className="container-app py-10"><h1 className="text-3xl font-bold text-forest">Expenses & Income</h1><div className="mt-5 grid gap-4 sm:grid-cols-3"><Stat title="Income" value={inr(filteredIncome)}/><Stat title="Expense" value={inr(filteredExpense)}/><Stat title="Profit / loss" value={inr(filteredIncome-filteredExpense)}/></div><form onSubmit={save} className="card mt-6 grid gap-4 p-6 md:grid-cols-2"><label>Type<select {...register('type')} className="touch mt-1 w-full rounded-xl border px-3"><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Date<input type="date" {...register('date')} className="touch mt-1 w-full rounded-xl border px-4"/>{errors.date&&<span className="text-sm text-red-700">{errors.date.message}</span>}</label><label>Category<select {...register('category')} className="touch mt-1 w-full rounded-xl border px-3"><option value="seeds">Seeds</option><option value="fertilizer">Fertilizer</option><option value="labour">Labour</option><option value="irrigation">Irrigation</option><option value="equipment">Equipment</option><option value="transport">Transport</option><option value="sale">Sale</option><option value="other">Other</option></select></label><label>Amount (₹)<input type="number" step=".01" {...register('amount',{valueAsNumber:true})} className="touch mt-1 w-full rounded-xl border px-4"/>{errors.amount&&<span className="text-sm text-red-700">{errors.amount.message}</span>}</label><label className="md:col-span-2">Notes<input {...register('notes')} className="touch mt-1 w-full rounded-xl border px-4"/></label><button className="touch rounded-xl bg-forest font-bold text-white md:col-span-2">Save transaction</button></form><div className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><label>Month<select value={month} onChange={e=>setMonth(e.target.value)} className="touch mt-1 w-full rounded-xl border px-3"><option value="all">All months</option>{months.map(m=><option key={m} value={m}>{m}</option>)}</select></label><label>Crop<select value={cropFilter} onChange={e=>setCropFilter(e.target.value)} className="touch mt-1 w-full rounded-xl border px-3"><option value="all">All crops</option><option value="demo">General / demo crop</option></select></label><button onClick={exportCsv} disabled={!filtered.length} className="touch mt-auto rounded-xl border border-forest px-4 font-bold text-forest disabled:opacity-50">Export CSV</button></div><div className="mt-6 overflow-x-auto"><table className="w-full rounded-2xl bg-white text-sm"><thead><tr>{['Date','Type','Category','Amount'].map(h=><th key={h} className="p-3 text-left">{h}</th>)}</tr></thead><tbody>{filtered.map(x=><tr key={x.id} className="border-t"><td className="p-3">{new Date(`${x.date}T12:00:00`).toLocaleDateString('bn-BD')}</td><td className="p-3">{x.type}</td><td className="p-3">{x.category}</td><td className="p-3 font-bold">{inr(x.amount)}</td></tr>)}</tbody></table>{filtered.length===0&&<p className="card mt-3 p-6">No transactions match this view.</p>}</div></section>
}
function Stat({title,value}:{title:string;value:string}){return <article className="card p-5"><p className="text-sm text-slate-600">{title}</p><p className="mt-1 text-2xl font-bold text-forest">{value}</p></article>}
