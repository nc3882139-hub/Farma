export interface Profile { id:string; fullName:string; phone?:string; state:string; district:string; language:'bn'|'hi'|'en'; experience:'beginner'|'1-5'|'5+' }
export interface Farm { id:string; name:string; farmerName:string; state:string; district:string; village:string; area:number; unit:'acre'|'bigha'|'hectare'; soilType:string; irrigationType:string; farmingType:'conventional'|'organic'|'mixed'; createdAt:string }
export interface Crop { id:string; farmId:string; name:string; variety:string; sowingDate:string; harvestDate:string; stage:string; createdAt:string }
export interface Transaction { id:string; farmId:string; cropId?:string; type:'income'|'expense'; date:string; category:string; amount:number; notes:string }
export interface ChatMessage { id:string; role:'user'|'assistant'; content:string; createdAt:string }

export interface FarmRepository { list(userId:string):Promise<Farm[]>; save(farm:Farm,userId:string):Promise<Farm>; remove(id:string,userId:string):Promise<void> }
export interface CropRepository { list(farmId:string|undefined,userId:string):Promise<Crop[]>; save(crop:Crop,userId:string):Promise<Crop>; remove(id:string,userId:string):Promise<void> }
export interface TransactionRepository { list(userId:string):Promise<Transaction[]>; save(transaction:Transaction,userId:string):Promise<Transaction> }
export interface AuthRepository { login(email:string,password:string):Promise<Profile>; signup(email:string,password:string):Promise<Profile>; logout():Promise<void>; current():Promise<Profile|null>; saveProfile(profile:Profile):Promise<Profile> }
