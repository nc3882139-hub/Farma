import { localAuth, localCrops, localFarms, localTransactions } from './localAdapter'

export const isConfigured=Boolean(import.meta.env.VITE_SUPABASE_URL&&import.meta.env.VITE_SUPABASE_ANON_KEY)
export const repositories={auth:localAuth,farm:localFarms,crop:localCrops,transaction:localTransactions}
