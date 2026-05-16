'use client'

import React from 'react'
import { ArrowRight, ShieldCheck, PieChart, Users, Wallet } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const LandingPage = () => {
  const { connectWallet, setStep, walletConnected } = useAppStore()

  const handleStart = () => {
    if (!walletConnected) {
      connectWallet()
    }
    setStep('onboarding')
  }

  return (
    <div className="flex flex-col items-center justify-center min-vh-screen px-4 py-24 bg-white text-slate-900">
      <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-100 text-teal-700 text-xs font-bold uppercase tracking-wider mb-8">
        <ShieldCheck className="w-4 h-4" />
        <span>Institutional Ethical Funding</span>
      </div>

      <h1 className="text-5xl md:text-7xl font-light tracking-tight mb-8 max-w-4xl text-slate-900 leading-[1.1]">
        Bridging the <span className="text-teal-500 font-semibold">Opportunity Gap</span> with UpLift-Protocol
      </h1>

      <p className="text-slate-500 text-lg md:text-xl max-w-2xl mb-14 font-medium leading-relaxed">
        UpLift-Protocol provides transparent, merit-based education support through institutional governance. 
        Apply for funding or join as a verified member.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <button
          onClick={handleStart}
          className="group px-10 py-4 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-md transition-all flex items-center space-x-3 shadow-sm border border-teal-600"
        >
          <span>{walletConnected ? 'Institutional Onboarding' : 'Connect Verified Wallet'}</span>
          {!walletConnected && <Wallet className="w-5 h-5" />}
          {walletConnected && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
        </button>
        
        <button 
          onClick={() => setStep('dashboard')}
          className="px-10 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-md transition-all shadow-sm"
        >
          View Governance
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mt-32 max-w-6xl w-full">
        <FeatureCard 
          icon={<PieChart className="w-6 h-6 text-teal-500" />}
          title="Merit-Based Analysis"
          description="Institutional-grade assessment of support impact based on local economic factors."
        />
        <FeatureCard 
          icon={<Users className="w-6 h-6 text-teal-500" />}
          title="Consensus Governed"
          description="Every proposal is vetted by verified participants using transparent protocol logic."
        />
        <FeatureCard 
          icon={<ShieldCheck className="w-6 h-6 text-teal-500" />}
          title="Proof of Outcome"
          description="Non-transferable Soulbound credentials ensure long-term accountability."
        />
      </div>
    </div>
  )
}

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="bg-white p-10 rounded-lg border border-slate-100 text-left hover:border-teal-300 transition-colors shadow-sm">
    <div className="w-14 h-14 rounded-md bg-slate-50 border border-slate-100 flex items-center justify-center mb-8">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-4 text-slate-900">{title}</h3>
    <p className="text-slate-500 leading-relaxed font-medium">{description}</p>
  </div>
)
