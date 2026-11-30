import type { AuthRepository, CropRepository, FarmRepository, TransactionRepository } from './types'
import { localAuth, localCrops, localFarms, localTransactions } from './localAdapter'

const supabaseUrl=import.meta.env.VITE_SUPABASE_URL
const supabaseKey=import.meta.env.VITE_SUPABASE_ANON_KEY
export const isConfigured=Boolean(supabaseUrl&&supabaseKey)
export const isSupabaseConfigIncomplete=Boolean(supabaseUrl)&&!supabaseKey||Boolean(supabaseKey)&&!supabaseUrl
export const isDemoMode=!supabaseUrl&&!supabaseKey
export const usesSupabase=Boolean(supabaseUrl||supabaseKey)

const supabaseAuth:AuthRepository={
  async login(...args){return (await import('./supabaseAdapter')).supabaseAuth.login(...args)},
  async signup(...args){return (await import('./supabaseAdapter')).supabaseAuth.signup(...args)},
  async logout(){return (await import('./supabaseAdapter')).supabaseAuth.logout()},
  async current(){return (await import('./supabaseAdapter')).supabaseAuth.current()},
  async saveProfile(...args){return (await import('./supabaseAdapter')).supabaseAuth.saveProfile(...args)},
}
const supabaseFarms:FarmRepository={
  async list(...args){return (await import('./supabaseAdapter')).supabaseFarms.list(...args)},
  async save(...args){return (await import('./supabaseAdapter')).supabaseFarms.save(...args)},
  async remove(...args){return (await import('./supabaseAdapter')).supabaseFarms.remove(...args)},
}
const supabaseCrops:CropRepository={
  async list(...args){return (await import('./supabaseAdapter')).supabaseCrops.list(...args)},
  async save(...args){return (await import('./supabaseAdapter')).supabaseCrops.save(...args)},
  async remove(...args){return (await import('./supabaseAdapter')).supabaseCrops.remove(...args)},
}
const supabaseTransactions:TransactionRepository={
  async list(...args){return (await import('./supabaseAdapter')).supabaseTransactions.list(...args)},
  async save(...args){return (await import('./supabaseAdapter')).supabaseTransactions.save(...args)},
}

export const repositories=usesSupabase
  ? {auth:supabaseAuth,farm:supabaseFarms,crop:supabaseCrops,transaction:supabaseTransactions}
  : {auth:localAuth,farm:localFarms,crop:localCrops,transaction:localTransactions}
