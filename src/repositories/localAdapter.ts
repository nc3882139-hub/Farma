import type { AuthRepository, ChatMessage, Crop, CropRepository, Farm, FarmRepository, Profile, Transaction, TransactionRepository } from './types'

const read=<T,>(key:string,fallback:T):T=>{ try { return JSON.parse(localStorage.getItem(key)||'null') as T ?? fallback } catch { return fallback } }
const write=(key:string,value:unknown)=>localStorage.setItem(key,JSON.stringify(value))
export const uid=()=>crypto.randomUUID()

export const localAuth:AuthRepository={
  async login(email){ const p=read<Profile|null>('fc-profile',null); return p||{id:uid(),fullName:email.split('@')[0],state:'West Bengal',district:'',language:'bn',experience:'beginner'} },
  async signup(_email,_password){ const p={id:uid(),fullName:'',state:'West Bengal',district:'',language:'bn',experience:'beginner'} as Profile; write('fc-profile',p); return p },
  async logout(){ localStorage.removeItem('fc-profile') },
  async current(){ return read<Profile|null>('fc-profile',null) },
  async saveProfile(p){ write('fc-profile',p); return p },
}
export const localFarms:FarmRepository={
  async list(){ return read<Farm[]>('fc-farms',[]) }, async save(f,u){ const list=read<Farm[]>('fc-farms',[]); const next=list.some(x=>x.id===f.id)?list.map(x=>x.id===f.id?f:x):[...list,f]; write('fc-farms',next); return f },
  async remove(id){ write('fc-farms',read<Farm[]>('fc-farms',[]).filter(x=>x.id!==id)); write('fc-crops',read<Crop[]>('fc-crops',[]).filter(x=>x.farmId!==id)) },
}
export const localCrops:CropRepository={
  async list(farmId){ return read<Crop[]>('fc-crops',[]).filter(x=>x.farmId===farmId) },
  async save(c){ const list=read<Crop[]>('fc-crops',[]); write('fc-crops',list.some(x=>x.id===c.id)?list.map(x=>x.id===c.id?c:x):[...list,c]); return c },
  async remove(id){ write('fc-crops',read<Crop[]>('fc-crops',[]).filter(x=>x.id!==id)) },
}
export const localTransactions:TransactionRepository={
  async list(){ return read<Transaction[]>('fc-transactions',[]) }, async save(t){ const list=read<Transaction[]>('fc-transactions',[]); write('fc-transactions',[...list,t]); return t },
}
export const chatStore={list:()=>read<ChatMessage[]>('fc-chat',[]),save:(m:ChatMessage)=>write('fc-chat',[...read<ChatMessage[]>('fc-chat',[]),m]),clear:()=>write('fc-chat',[]) }
