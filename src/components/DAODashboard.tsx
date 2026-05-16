'use client'

import React, { useEffect, useState } from 'react'
import { LayoutDashboard, Users, Zap, TrendingUp, Search, Loader2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { ethers } from 'ethers'
import { SKILLBRIDGE_DAO_ABI } from '@/abi/SkillBridgeDAO'

const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000' // Replace with actual address

interface Proposal {
  id: number
  address: string
  support: string
  riskScore: number
  major: string
  isFunded: boolean
}

export const DAODashboard = () => {
  const { setStep } = useAppStore()
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        const rpcUrl = 'https://rpc.monad.xyz' // Replace with actual Monad RPC
        const provider = new ethers.JsonRpcProvider(rpcUrl)
        const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILLBRIDGE_DAO_ABI, provider)

        // Safety check for empty or invalid contract address
        if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
          console.warn('Contract address is not set. Dashboard will show empty state.')
          setProposals([])
          setLoading(false)
          return
        }

        const count = await contract.proposalCount()
        const fetchedProposals: Proposal[] = []

        for (let i = 0; i < Number(count); i++) {
          const p = await contract.proposals(i)
          fetchedProposals.push({
            id: i,
            address: `${p.student.slice(0, 6)}...${p.student.slice(-4)}`,
            support: `$${ethers.formatEther(p.requestedAmount)}/mo`,
            riskScore: Number(p.riskScore),
            major: 'Verified Student', // In a real app, this would come from metadataURI
            isFunded: p.isFunded
          })
        }

        setProposals(fetchedProposals)
      } catch (error) {
        console.error('Failed to fetch proposals:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchProposals()
  }, [])

  return (
    <div className="max-w-7xl mx-auto py-12 px-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-3xl font-bold flex items-center space-x-3">
            <LayoutDashboard className="w-8 h-8 text-cyan-400" />
            <span>DAO Governance</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Review active funding proposals and risk assessments</p>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search address..." 
              className="bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:border-cyan-500 outline-none w-64 text-white"
            />
          </div>
          <button 
            onClick={() => setStep('landing')}
            className="px-4 py-2 bg-slate-800 rounded-lg text-sm font-semibold hover:bg-slate-700 transition text-white"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <StatCard icon={<Users className="text-cyan-400" />} label="Total Students" value={loading ? "..." : "1,280"} />
        <StatCard icon={<Zap className="text-yellow-400" />} label="Active Proposals" value={loading ? "..." : proposals.length.toString()} />
        <StatCard icon={<TrendingUp className="text-teal-400" />} label="Total Funded" value={loading ? "..." : "$420.5K"} />
      </div>

      {/* Proposals Grid */}
      <h2 className="text-xl font-bold mb-6">Active Funding Proposals</h2>
      
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card p-8 rounded-2xl animate-pulse h-48 bg-slate-800/20 shadow-inner" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {proposals.length > 0 ? (
            proposals.map((proposal) => (
              <ProposalCard key={proposal.id} {...proposal} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center glass-card rounded-2xl">
              <p className="text-slate-400">No active proposals found on-chain.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const StatCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="glass-card p-6 rounded-2xl flex items-center space-x-5">
    <div className="p-4 bg-slate-900 rounded-xl border border-slate-700">
      {icon}
    </div>
    <div>
      <p className="text-slate-400 text-sm font-medium">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
)

const ProposalCard = ({ address, support, riskScore, major }: { address: string, support: string, riskScore: number, major: string }) => {
  const isHighRisk = riskScore > 80
  
  return (
    <div className="glass-card p-8 rounded-2xl hover:border-cyan-500/40 transition-all group">
      <div className="flex justify-between items-start">
        <div className="space-y-4">
          <div>
            <div className="text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">{major}</div>
            <div className="text-xl font-mono font-medium">{address}</div>
          </div>
          
          <div className="flex space-x-8">
            <div>
              <p className="text-slate-500 text-xs font-medium uppercase">Requested Support</p>
              <p className="text-xl font-bold">{support}</p>
            </div>
            <div>
              <p className="text-slate-500 text-xs font-medium uppercase">Term</p>
              <p className="text-lg font-semibold text-slate-300">6 Months</p>
            </div>
          </div>
          
          <button className="px-6 py-2 bg-slate-800 group-hover:bg-cyan-500 group-hover:text-slate-950 rounded-lg text-sm font-bold transition-all">
            Review Proposal
          </button>
        </div>

        {/* Circular Gauge Placeholder */}
        <div className="flex flex-col items-center">
          <div className="relative w-24 h-24">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path
                className="stroke-slate-800 fill-none"
                strokeWidth="3"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={isHighRisk ? "stroke-red-500 fill-none" : "stroke-cyan-500 fill-none"}
                strokeWidth="3"
                strokeDasharray={`${riskScore}, 100`}
                strokeLinecap="round"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <text x="18" y="20.35" className="fill-white text-[8px] font-bold" textAnchor="middle">{riskScore}%</text>
            </svg>
          </div>
          <p className="text-[10px] text-slate-500 font-bold uppercase mt-2 tracking-tighter">Opportunity Score</p>
        </div>
      </div>
    </div>
  )
}
