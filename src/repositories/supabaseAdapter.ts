import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { AuthRepository, CropRepository, FarmRepository, TransactionRepository } from './types'

let client:SupabaseClient|undefined
function getSupabase():SupabaseClient {
  const url=import.meta.env.VITE_SUPABASE_URL
  const key=import.meta.env.VITE_SUPABASE_ANON_KEY
  if(!url||!key) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  if(!client) client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true}})
  return client
}
async function authenticatedUserId():Promise<string> {
  const {data,error}=await getSupabase().auth.getUser()
  if(error) throw error
  if(!data.user) throw new Error('You must be signed in to access private farm data.')
  return data.user.id
}

export const supabaseAuth:AuthRepository={
  async login(email,password){const supabase=getSupabase();const {data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;return (await this.current())||{id:data.user.id,fullName:'',state:'',district:'',language:'bn',experience:'beginner'}},
  async signup(email,password){const supabase=getSupabase();const {data,error}=await supabase.auth.signUp({email,password});if(error)throw error;if(!data.user)throw new Error('Could not create account. Please try again.');if(!data.session)throw new Error('Check your email to confirm your account, then sign in.');return (await this.current())||{id:data.user.id,fullName:'',state:'',district:'',language:'bn',experience:'beginner'}},
  async logout(){const {error}=await getSupabase().auth.signOut();if(error)throw error},
  async current(){const supabase=getSupabase();const {data:{user},error:authError}=await supabase.auth.getUser();if(authError)throw authError;if(!user)return null;const {data,error}=await supabase.from('profiles').select('*').eq('id',user.id).maybeSingle();if(error)throw error;return data?{id:data.id,fullName:data.full_name||'',phone:data.phone||undefined,state:data.state||'',district:data.district||'',language:data.language||'bn',experience:data.experience||'beginner'}:null},
  async saveProfile(p){const supabase=getSupabase();const {data:{user}}=await supabase.auth.getUser();if(!user)throw new Error('Not authenticated');const {error}=await supabase.from('profiles').upsert({id:user.id,full_name:p.fullName,phone:p.phone,state:p.state,district:p.district,language:p.language,experience:p.experience});if(error)throw error;return p},
}

export const supabaseFarms:FarmRepository={
  async list(_userId){const userId=await authenticatedUserId();const {data,error}=await getSupabase().from('farms').select('*').eq('user_id',userId);if(error)throw error;return (data||[]).map(x=>({id:x.id,name:x.name,farmerName:x.farmer_name,state:x.state,district:x.district,village:x.village||'',area:x.area_ha,unit:x.unit,soilType:x.soil_type||'',irrigationType:x.irrigation_type||'',farmingType:x.farming_type,createdAt:x.created_at}))},
  async save(f,_userId){const userId=await authenticatedUserId();const {error}=await getSupabase().from('farms').upsert({id:f.id,user_id:userId,name:f.name,farmer_name:f.farmerName,state:f.state,district:f.district,village:f.village,area_ha:f.area,unit:f.unit,soil_type:f.soilType,irrigation_type:f.irrigationType,farming_type:f.farmingType});if(error)throw error;return f},
  async remove(id,_userId){const userId=await authenticatedUserId();const {error}=await getSupabase().from('farms').delete().eq('id',id).eq('user_id',userId);if(error)throw error},
}
export const supabaseCrops:CropRepository={
  async list(farmId,_userId){const userId=await authenticatedUserId();let query=getSupabase().from('crops').select('*').eq('user_id',userId);if(farmId)query=query.eq('farm_id',farmId);const {data,error}=await query;if(error)throw error;return (data||[]).map(x=>({id:x.id,farmId:x.farm_id,name:x.name,variety:x.variety||'',sowingDate:x.sowing_date||'',harvestDate:x.expected_harvest_date||'',stage:x.stage||'Sowing',createdAt:x.created_at}))},
  async save(c,_userId){const userId=await authenticatedUserId();const {error}=await getSupabase().from('crops').upsert({id:c.id,user_id:userId,farm_id:c.farmId,name:c.name,variety:c.variety,sowing_date:c.sowingDate,expected_harvest_date:c.harvestDate,stage:c.stage});if(error)throw error;return c},
  async remove(id,_userId){const userId=await authenticatedUserId();const {error}=await getSupabase().from('crops').delete().eq('id',id).eq('user_id',userId);if(error)throw error},
}
export const supabaseTransactions:TransactionRepository={
  async list(_userId){const userId=await authenticatedUserId();const {data,error}=await getSupabase().from('farm_transactions').select('*').eq('user_id',userId);if(error)throw error;return (data||[]).map(x=>({id:x.id,farmId:x.farm_id||'',cropId:x.crop_id||undefined,type:x.type,date:x.date,category:x.category,amount:Number(x.amount),notes:x.notes||''}))},
  async save(t,_userId){const userId=await authenticatedUserId();const {error}=await getSupabase().from('farm_transactions').insert({id:t.id,user_id:userId,farm_id:t.farmId||null,crop_id:t.cropId||null,type:t.type,date:t.date,category:t.category,amount:t.amount,notes:t.notes});if(error)throw error;return t},
}
