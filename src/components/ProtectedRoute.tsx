import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { isConfigured, repositories } from '../repositories'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const location=useLocation()
  const [loading,setLoading]=useState(true)
  const [authenticated,setAuthenticated]=useState(false)

  useEffect(()=>{
    let active=true
    if(!isConfigured){
      repositories.auth.current().then(profile=>{if(active)setAuthenticated(Boolean(profile))}).finally(()=>{if(active)setLoading(false)})
    }else{
      repositories.auth.current().then(profile=>{if(active)setAuthenticated(Boolean(profile))}).catch(()=>{if(active)setAuthenticated(false)}).finally(()=>{if(active)setLoading(false)})
    }
    return ()=>{active=false}
  },[])

  if(loading) return <div className="container-app py-16" role="status">Loading account…</div>
  if(!authenticated) return <Navigate to="/login" replace state={{ from: location.pathname }}/>
  return <>{children}</>
}
