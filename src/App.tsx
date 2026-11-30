import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { SimplePage } from './pages/SimplePages'

const Dashboard=lazy(async()=>({default:(await import('./features/dashboard/Dashboard')).Dashboard}))
const OnboardingPage=lazy(async()=>({default:(await import('./pages/OnboardingPage')).OnboardingPage}))
const FarmPage=lazy(async()=>({default:(await import('./features/farm/FarmPage')).FarmPage}))
const FinancePage=lazy(async()=>({default:(await import('./features/finance/FinancePage')).FinancePage}))
const CropJourneyPage=lazy(async()=>({default:(await import('./features/farm/CropJourneyPage')).CropJourneyPage}))
const MandiPage=lazy(async()=>({default:(await import('./features/mandi/MandiPage')).MandiPage}))
const WeatherPage=lazy(async()=>({default:(await import('./features/weather/WeatherPage')).WeatherPage}))
const SchemesPage=lazy(async()=>({default:(await import('./features/schemes/SchemesPage')).SchemesPage}))
const AssistantPage=lazy(async()=>({default:(await import('./features/assistant/AssistantPage')).AssistantPage}))
const CropDoctorPage=lazy(async()=>({default:(await import('./features/crop-doctor/CropDoctorPage')).CropDoctorPage}))
const PrivacyControlsPage=lazy(async()=>({default:(await import('./pages/PrivacyControlsPage')).PrivacyControlsPage}))
import { ProtectedRoute } from './components/ProtectedRoute'

export default function App() {
  return <BrowserRouter><div className="min-h-screen"><Suspense fallback={<div className="container-app py-16">Loading...</div>}><Routes><Route element={<><Layout/><Footer/></>}>
    <Route index element={<HomePage/>}/>
    <Route path="about" element={<SimplePage kind="about"/>}/><Route path="privacy" element={<SimplePage kind="privacy"/>}/><Route path="terms" element={<SimplePage kind="terms"/>}/>
    <Route path="login" element={<SimplePage kind="login"/>}/><Route path="signup" element={<SimplePage kind="signup"/>}/>
    <Route path="onboarding" element={<OnboardingPage/>}/>
    <Route path="dashboard" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/>
    <Route path="farm" element={<ProtectedRoute><FarmPage/></ProtectedRoute>}/><Route path="finance" element={<ProtectedRoute><FinancePage/></ProtectedRoute>}/>
    <Route path="crop-journey" element={<ProtectedRoute><CropJourneyPage/></ProtectedRoute>}/>
    <Route path="privacy-controls" element={<ProtectedRoute><PrivacyControlsPage/></ProtectedRoute>}/>
    <Route path="assistant" element={<ProtectedRoute><AssistantPage/></ProtectedRoute>}/>
    <Route path="crop-doctor" element={<ProtectedRoute><CropDoctorPage/></ProtectedRoute>}/>
    <Route path="mandi" element={<MandiPage/>}/>
    <Route path="weather" element={<WeatherPage/>}/>
    <Route path="schemes" element={<SchemesPage/>}/>
  </Route></Routes></Suspense></div></BrowserRouter>
}
