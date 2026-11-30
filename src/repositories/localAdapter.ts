import type { AuthRepository, ChatMessage, Crop, CropRepository, Farm, FarmRepository, Profile, Transaction, TransactionRepository } from './types'

const LEGACY_RECORD_KEYS=['fc-farms','fc-crops','fc-transactions','fc-chat','fc-crop-analyses']
const OWNER_KEY='fc-record-owner'
const DEMO_IDENTITIES_KEY='fc-demo-identities'

const read=<T,>(key:string,fallback:T):T=>{
  try {
    const raw=localStorage.getItem(key)
    return raw===null?fallback:JSON.parse(raw) as T
  } catch(cause) {
    throw new Error(`Saved local data "${key}" could not be read. It was left unchanged.`,{cause})
  }
}
const write=(key:string,value:unknown)=>localStorage.setItem(key,JSON.stringify(value))
const scopedKey=(key:string,userId:string)=>`${key}:${userId}`

function ensureDataOwner(userId:string):void {
  if(!userId) throw new Error('A local demo profile is required to access saved records.')
  const owner=localStorage.getItem(OWNER_KEY)
  if(owner===null) {
    for(const key of LEGACY_RECORD_KEYS) {
      const legacy=localStorage.getItem(key)
      if(legacy!==null) {
        localStorage.setItem(scopedKey(key,userId),legacy)
        localStorage.removeItem(key)
      }
    }
    localStorage.setItem(OWNER_KEY,userId)
  }
}

function createDemoProfile(email:string):Profile {
  return {id:crypto.randomUUID(),fullName:email.split('@')[0]||'Farmer',state:'West Bengal',district:'',language:'bn',experience:'beginner'}
}

type DemoIdentity={email:string;profile:Profile}
function identities():DemoIdentity[]{return read(DEMO_IDENTITIES_KEY,[])}
function saveIdentity(email:string,profile:Profile):void {
  const list=identities().filter(item=>item.email!==email)
  write(DEMO_IDENTITIES_KEY,[...list,{email,profile}])
}

export const uid=()=>crypto.randomUUID()

export const localAuth:AuthRepository={
  async login(email){
    const normalized=email.trim().toLowerCase()
    const identity=identities().find(item=>item.email===normalized)
    const profile=identity?.profile||createDemoProfile(normalized)
    if(!identity) saveIdentity(normalized,profile)
    write('fc-profile',profile)
    return profile
  },
  async signup(email){
    const normalized=email.trim().toLowerCase()
    if(identities().some(item=>item.email===normalized)) throw new Error('A demo profile for this email already exists. Use Login.')
    const profile=createDemoProfile(normalized)
    saveIdentity(normalized,profile)
    write('fc-profile',profile)
    return profile
  },
  async logout(){localStorage.removeItem('fc-profile')},
  async current(){return read<Profile|null>('fc-profile',null)},
  async saveProfile(profile){
    write('fc-profile',profile)
    const list=identities()
    const identity=list.find(item=>item.profile.id===profile.id)
    if(identity) saveIdentity(identity.email,profile)
    return profile
  },
}

export const localFarms:FarmRepository={
  async list(userId){ensureDataOwner(userId);return read<Farm[]>(scopedKey('fc-farms',userId),[])},
  async save(farm,userId){
    ensureDataOwner(userId)
    const key=scopedKey('fc-farms',userId)
    const list=read<Farm[]>(key,[])
    const next=list.some(item=>item.id===farm.id)?list.map(item=>item.id===farm.id?farm:item):[...list,farm]
    write(key,next)
    return farm
  },
  async remove(id,userId){
    ensureDataOwner(userId)
    const farmsKey=scopedKey('fc-farms',userId)
    const cropsKey=scopedKey('fc-crops',userId)
    write(farmsKey,read<Farm[]>(farmsKey,[]).filter(farm=>farm.id!==id))
    write(cropsKey,read<Crop[]>(cropsKey,[]).filter(crop=>crop.farmId!==id))
  },
}

export const localCrops:CropRepository={
  async list(farmId,userId){
    ensureDataOwner(userId)
    const crops=read<Crop[]>(scopedKey('fc-crops',userId),[])
    return farmId?crops.filter(crop=>crop.farmId===farmId):crops
  },
  async save(crop,userId){
    ensureDataOwner(userId)
    const key=scopedKey('fc-crops',userId)
    const list=read<Crop[]>(key,[])
    write(key,list.some(item=>item.id===crop.id)?list.map(item=>item.id===crop.id?crop:item):[...list,crop])
    return crop
  },
  async remove(id,userId){
    ensureDataOwner(userId)
    const key=scopedKey('fc-crops',userId)
    write(key,read<Crop[]>(key,[]).filter(crop=>crop.id!==id))
  },
}

export const localTransactions:TransactionRepository={
  async list(userId){ensureDataOwner(userId);return read<Transaction[]>(scopedKey('fc-transactions',userId),[])},
  async save(transaction,userId){
    ensureDataOwner(userId)
    const key=scopedKey('fc-transactions',userId)
    const list=read<Transaction[]>(key,[])
    write(key,[...list,transaction])
    return transaction
  },
}

export const chatStore={
  list(userId:string){ensureDataOwner(userId);return read<ChatMessage[]>(scopedKey('fc-chat',userId),[])},
  save(message:ChatMessage,userId:string){ensureDataOwner(userId);const key=scopedKey('fc-chat',userId);write(key,[...read<ChatMessage[]>(key,[]),message])},
  clear(userId:string){ensureDataOwner(userId);write(scopedKey('fc-chat',userId),[])},
}

export function getLocalUserData(userId:string):Record<string,unknown> {
  ensureDataOwner(userId)
  return Object.fromEntries(LEGACY_RECORD_KEYS.map(key=>[key,read(scopedKey(key,userId),null)]).filter(([,value])=>value!==null))
}

export function deleteLocalUserData(userId:string):void {
  ensureDataOwner(userId)
  for(const key of LEGACY_RECORD_KEYS) localStorage.removeItem(scopedKey(key,userId))
  if(localStorage.getItem(OWNER_KEY)===userId) localStorage.removeItem(OWNER_KEY)
  const profile=read<Profile|null>('fc-profile',null)
  if(profile?.id===userId) localStorage.removeItem('fc-profile')
  const next=identities().filter(item=>item.profile.id!==userId)
  write(DEMO_IDENTITIES_KEY,next)
}
