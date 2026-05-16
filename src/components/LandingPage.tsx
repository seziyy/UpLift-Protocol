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
    <div className="flex flex-col items-center justify-center min-vh-screen px-4 py-20 text-center">
      <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-6">
        <ShieldCheck className="w-4 h-4" />
        <span>Decentralized Ethical Funding</span>
      </div>

      <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl">
        Bridging the <span className="text-cyan-400">Opportunity Gap</span> with Ethical DAO Funding
      </h1>

      <p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-12">
        SkillBridge DAO provides transparent, merit-based education support. 
        Apply for funding or join as a DAO member to shape the future of talent.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          onClick={handleStart}
          className="group relative px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg transition-all flex items-center space-x-2 cyan-glow"
        >
          <span>{walletConnected ? 'Go to Onboarding' : 'Connect Wallet'}</span>
          {!walletConnected && <Wallet className="w-5 h-5" />}
          {walletConnected && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
        </button>
        
        <button 
          onClick={() => setStep('dashboard')}
          className="px-8 py-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold rounded-lg transition-all"
        >
          View Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 max-w-6xl w-full">
        <FeatureCard 
          icon={<PieChart className="w-6 h-6 text-cyan-400" />}
          title="Risk-Based Scoring"
          description="Transparent assessment of support impact based on local economic factors."
        />
        <FeatureCard 
          icon={<Users className="w-6 h-6 text-cyan-400" />}
          title="Community Governed"
          description="Every proposal is vetted by active DAO participants using smart contracts."
        />
        <FeatureCard 
          icon={<ShieldCheck className="w-6 h-6 text-cyan-400" />}
          title="Verified Outcomes"
          description="Milestone-based funding ensures accountability and ethical allocation."
        />
      </div>
    </div>
  )
}

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="glass-card p-8 rounded-2xl text-left hover:border-cyan-500/40 transition-colors">
    <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center mb-6">
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{description}</p>
  </div>
)
