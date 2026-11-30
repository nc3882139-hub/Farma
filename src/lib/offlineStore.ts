const DB_NAME='farma-offline'
const STORE='pending-sync'

function openDb():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB_NAME,1)
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE,{keyPath:'id'})}
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)
 })
}

export async function queueOfflineChange(change:{id:string;entity:string;operation:'create'|'update'|'delete';payload:unknown;updatedAt:string}) {
 const db=await openDb();await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(change);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)
 });db.close()
}

export async function getPendingChanges(){
 const db=await openDb();const changes=await new Promise<{id:string;entity:string;operation:'create'|'update'|'delete';payload:unknown;updatedAt:string}[]>((resolve,reject)=>{
  const request=db.transaction(STORE,'readonly').objectStore(STORE).getAll();request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)
 });db.close();return changes
}

export async function clearSyncedChange(id:string){
 const db=await openDb();await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)
 });db.close()
}
