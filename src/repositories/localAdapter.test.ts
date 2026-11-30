import { beforeEach, describe, expect, it } from 'vitest'
import { deleteLocalUserData, localAuth, localCrops, localFarms, localTransactions, chatStore } from './localAdapter'
import type { Farm } from './types'

class MemoryStorage implements Storage {
  private readonly values=new Map<string,string>()
  get length(){return this.values.size}
  clear(){this.values.clear()}
  getItem(key:string){return this.values.get(key)??null}
  key(index:number){return [...this.values.keys()][index]??null}
  removeItem(key:string){this.values.delete(key)}
  setItem(key:string,value:string){this.values.set(key,String(value))}
}

beforeEach(()=>{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:new MemoryStorage()})})

const farmFor=(id:string):Farm=>({
  id,name:`Farm ${id}`,farmerName:'Demo farmer',state:'West Bengal',district:'Nadia',village:'Village',
  area:0.2,unit:'bigha',soilType:'Loam',irrigationType:'Canal',farmingType:'mixed',createdAt:'2026-01-01',
})

describe('local demo data isolation',()=>{
  it('keeps farms and expenses separate between demo profiles',async()=>{
    const alice=await localAuth.login('alice@example.test','demo')
    await localFarms.save(farmFor('alice-farm'),alice.id)
    await localTransactions.save({id:'alice-tx',farmId:'alice-farm',type:'expense',date:'2026-01-01',category:'seeds',amount:20,notes:''},alice.id)

    const bob=await localAuth.login('bob@example.test','demo')
    expect(await localFarms.list(bob.id)).toEqual([])
    expect(await localTransactions.list(bob.id)).toEqual([])
    expect((await localFarms.list(alice.id)).map(farm=>farm.id)).toEqual(['alice-farm'])
  })

  it('returns all crops when no farm filter is supplied and removes a farm cascade only for its owner',async()=>{
    const alice=await localAuth.login('alice@example.test','demo')
    await localFarms.save(farmFor('farm-a'),alice.id)
    await localCrops.save({id:'crop-a',farmId:'farm-a',name:'Paddy',variety:'Aman',sowingDate:'2026-06-01',harvestDate:'2026-10-01',stage:'Sowing',createdAt:'2026-06-01'},alice.id)
    const bob=await localAuth.login('bob@example.test','demo')
    await localFarms.save(farmFor('farm-b'),bob.id)

    expect((await localCrops.list(undefined,alice.id)).map(crop=>crop.id)).toEqual(['crop-a'])
    await localFarms.remove('farm-a',alice.id)
    expect(await localCrops.list(undefined,alice.id)).toEqual([])
    expect((await localFarms.list(bob.id)).map(farm=>farm.id)).toEqual(['farm-b'])
  })

  it('migrates existing unscoped demo data to the first active profile',async()=>{
    const storage=globalThis.localStorage
    storage.setItem('fc-farms',JSON.stringify([farmFor('legacy')]))
    const profile=await localAuth.login('legacy@example.test','demo')

    expect((await localFarms.list(profile.id)).map(farm=>farm.id)).toEqual(['legacy'])
    expect(storage.getItem('fc-farms')).toBeNull()
  })

  it('surfaces corrupt saved data without replacing it with an empty list',async()=>{
    const profile=await localAuth.login('corrupt@example.test','demo')
    const key=`fc-farms:${profile.id}`
    localStorage.setItem(key,'not-json')

    await expect(localFarms.list(profile.id)).rejects.toThrow('could not be read')
    expect(localStorage.getItem(key)).toBe('not-json')
  })

  it('clears only the selected profile records and chat history',async()=>{
    const alice=await localAuth.login('alice@example.test','demo')
    const bob=await localAuth.login('bob@example.test','demo')
    await localFarms.save(farmFor('bob-farm'),bob.id)
    chatStore.save({id:'bob-message',role:'user',content:'question',createdAt:'2026-01-01'},bob.id)

    deleteLocalUserData(alice.id)
    expect((await localFarms.list(bob.id)).map(farm=>farm.id)).toEqual(['bob-farm'])
    expect(chatStore.list(bob.id)).toHaveLength(1)
  })
})
