import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Footer } from './components/Footer'
import { HomePage } from './pages/HomePage'
import { SimplePage } from './pages/SimplePages'
import { PlaceholderPage } from './pages/PlaceholderPage'

const Dashboard=lazy(async()=>({default:(await import('./features/dashboard/Dashboard')).Dashboard}))
import { OnboardingPage } from './pages/OnboardingPage'
import { FarmPage } from './features/farm/FarmPage'
import { FinancePage } from './features/finance/FinancePage'
import { CropJourneyPage } from './features/farm/CropJourneyPage'
import { MandiPage } from './features/mandi/MandiPage'
import { WeatherPage } from './features/weather/WeatherPage'
import { SchemesPage } from './features/schemes/SchemesPage'
import { AssistantPage } from './features/assistant/AssistantPage'

export default function App() {
  return <BrowserRouter><div className="min-h-screen"><Suspense fallback={<div className="container-app py-16">Loading...</div>}><Routes><Route element={<><Layout/><Footer/></>}>
    <Route index element={<HomePage/>}/>
    <Route path="about" element={<SimplePage kind="about"/>}/><Route path="privacy" element={<SimplePage kind="privacy"/>}/><Route path="terms" element={<SimplePage kind="terms"/>}/>
    <Route path="login" element={<SimplePage kind="login"/>}/><Route path="signup" element={<SimplePage kind="signup"/>}/>
    <Route path="onboarding" element={<OnboardingPage/>}/>
    <Route path="dashboard" element={<Dashboard/>}/>
    <Route path="farm" element={<FarmPage/>}/><Route path="finance" element={<FinancePage/>}/>
    <Route path="crop-journey" element={<CropJourneyPage/>}/>
    <Route path="assistant" element={<AssistantPage/>}/>
    <Route path="crop-doctor" element={<PlaceholderPage title="Crop Doctor" detail="Simulated preview — no real image diagnosis is available until a model is configured." route="/"/>}/>
    <Route path="mandi" element={<MandiPage/>}/>
    <Route path="weather" element={<WeatherPage/>}/>
    <Route path="schemes" element={<SchemesPage/>}/>
  </Route></Routes></Suspense></div></BrowserRouter>
}
