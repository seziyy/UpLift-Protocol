'use client'

import { LandingPage } from '@/components/LandingPage'
import { StudentForm } from '@/components/StudentForm'
import { DAODashboard } from '@/components/DAODashboard'
import { useAppStore } from '@/store/useAppStore'

export default function Home() {
  const { currentStep } = useAppStore()

  return (
    <main className="min-h-screen text-slate-50">
      {currentStep === 'landing' && <LandingPage />}
      {currentStep === 'onboarding' && <StudentForm />}
      {currentStep === 'dashboard' && <DAODashboard />}
      
      {/* Subtle Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500/10 blur-[120px] rounded-full" />
      </div>
    </main>
  )
}

