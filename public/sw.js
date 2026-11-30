const CACHE_PREFIX='farmconnect-shell-'
const CACHE_NAME=`${CACHE_PREFIX}v2`
const CORE=['/','/manifest.webmanifest','/icon.svg','/offline.html']

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE)))
})

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE_NAME).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim()),
  )
})

self.addEventListener('fetch',event=>{
  const request=event.request
  const url=new URL(request.url)

  if(request.method!=='GET'||url.origin!==self.location.origin)return

  if(request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME)
      try{
        const response=await fetch(request)
        if(response.ok){
          await cache.put(request,response.clone())
        }
        return response
      }catch{
        return await cache.match(request)||await cache.match('/offline.html')
      }
    })())
    return
  }

  if(!['script','style','image','font'].includes(request.destination))return
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME)
    const cached=await cache.match(request)
    if(cached)return cached
    const response=await fetch(request)
    if(response.ok&&response.type==='basic'){
      await cache.put(request,response.clone())
    }
    return response
  })())
})
