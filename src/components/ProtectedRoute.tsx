import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { repositories } from '../repositories'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const location=useLocation()
  const [loading,setLoading]=useState(true)
  const [authenticated,setAuthenticated]=useState(false)
  const [error,setError]=useState('')

  useEffect(()=>{
    let active=true
    repositories.auth.current()
      .then(profile=>{if(active)setAuthenticated(Boolean(profile))})
      .catch(cause=>{if(active){setAuthenticated(false);setError(cause instanceof Error?cause.message:'Could not verify your session.')}})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[])

  if(loading) return <div className="container-app py-16" role="status">Loading account…</div>
  if(error) return <main className="container-app py-16"><section role="alert" className="card p-6"><h1 className="text-xl font-bold text-red-800">Could not verify your session</h1><p className="mt-2 text-slate-700">{error}</p><button className="touch mt-4 rounded-xl border px-4" onClick={()=>window.location.reload()}>Retry</button></section></main>
  if(!authenticated) return <Navigate to="/login" replace state={{ from: location.pathname }}/>
  return <>{children}</>
}
