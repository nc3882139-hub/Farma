import { localAuth, localCrops, localFarms, localTransactions } from './localAdapter'
import { supabaseAuth, supabaseFarms, supabaseCrops, supabaseTransactions } from './supabaseAdapter'

export const isConfigured=Boolean(import.meta.env.VITE_SUPABASE_URL&&import.meta.env.VITE_SUPABASE_ANON_KEY)
export const repositories=isConfigured
  ? {auth:supabaseAuth,farm:supabaseFarms,crop:supabaseCrops,transaction:supabaseTransactions}
  : {auth:localAuth,farm:localFarms,crop:localCrops,transaction:localTransactions}
