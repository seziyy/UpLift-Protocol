'use client'

import React, { useEffect, useState } from 'react'
import { LayoutDashboard, Users, Zap, TrendingUp, Search, Loader2, CheckCircle } from 'lucide-react'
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
  rawId: number
}

export const DAODashboard = () => {
  const { setStep } = useAppStore()
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<number | null>(null)

  const fetchProposals = async () => {
    try {
      const rpcUrl = 'https://rpc.monad.xyz' // Replace with actual Monad RPC
      const provider = new ethers.JsonRpcProvider(rpcUrl)
      const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILLBRIDGE_DAO_ABI, provider)

      // Safety check for empty or invalid contract address
      if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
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
          support: `$${ethers.formatEther(p.requestedAmount)}`,
          riskScore: Number(p.riskScore),
          major: 'Verified Asset',
          isFunded: p.isFunded,
          rawId: i
        })
      }

      setProposals(fetchedProposals)
    } catch (error) {
      console.error('Failed to fetch proposals:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProposals()
  }, [])

  const handleFund = async (proposalId: number) => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask to fund proposals.')
      return
    }

    try {
      setProcessingId(proposalId)
      const provider = new ethers.BrowserProvider(window.ethereum as any)
      const signer = await provider.getSigner()
      const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILLBRIDGE_DAO_ABI, signer)

      const tx = await contract.fundStudent(proposalId)
      await tx.wait()
      
      await fetchProposals()
    } catch (error: any) {
      console.error('Funding failed:', error)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-16 px-4 text-slate-900 font-sans">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16 pb-8 border-b border-slate-200">
          <div>
            <h1 className="text-3xl font-bold flex items-center space-x-3 text-slate-900 tracking-tight">
              <LayoutDashboard className="w-8 h-8 text-teal-600" />
              <span>Institutional Governance</span>
            </h1>
            <p className="text-slate-500 text-sm font-medium mt-2">Analytical review of active education funding and risk exposure</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Find address..." 
                className="bg-white border border-slate-200 rounded-md pl-10 pr-4 py-2 text-sm focus:border-teal-500 outline-none w-64 text-slate-900"
              />
            </div>
            <button 
              onClick={() => setStep('landing')}
              className="px-5 py-2 bg-white border border-slate-200 rounded-md text-sm font-bold hover:bg-slate-50 transition text-slate-700 shadow-sm"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <StatCard icon={<Users className="text-teal-600" />} label="Total Participants" value={loading ? "..." : "1,280"} />
          <StatCard icon={<Zap className="text-teal-600" />} label="Pending Review" value={loading ? "..." : proposals.length.toString()} />
          <StatCard icon={<TrendingUp className="text-teal-600" />} label="Allocated Capital" value={loading ? "..." : "$420.5K"} />
        </div>

        {/* Proposals Grid */}
        <h2 className="text-xl font-bold mb-8 text-slate-900 flex items-center space-x-3">
          <span className="w-2 h-6 bg-teal-500 rounded-full" />
          <span>Active Allocation Proposals</span>
        </h2>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-lg p-10 h-64 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
            {proposals.length > 0 ? (
              proposals.map((proposal) => (
                <ProposalCard 
                  key={proposal.id} 
                  {...proposal} 
                  onFund={() => handleFund(proposal.rawId)}
                  isProcessing={processingId === proposal.rawId}
                />
              ))
            ) : (
              <div className="col-span-full py-32 text-center border border-dashed border-slate-300 rounded-lg bg-white">
                <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">No active proposals in current epoch.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

const StatCard = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="bg-white p-8 rounded-lg border border-slate-200 flex items-center space-x-6 shadow-sm">
    <div className="p-4 bg-slate-50 rounded-md border border-slate-100">
      {icon}
    </div>
    <div>
      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-bold text-slate-900 leading-none">{value}</p>
    </div>
  </div>
)

const ProposalCard = ({ 
  address, 
  support, 
  riskScore, 
  major, 
  isFunded, 
  onFund, 
  isProcessing 
}: { 
  address: string, 
  support: string, 
  riskScore: number, 
  major: string, 
  isFunded: boolean,
  onFund: () => void,
  isProcessing: boolean
}) => {
  return (
    <div className="bg-white p-10 rounded-lg border border-slate-200 hover:border-teal-500 transition-all shadow-sm flex flex-col justify-between group">
      <div>
        <div className="flex justify-between items-start mb-10">
          <div>
            <div className="text-teal-600 text-[10px] font-black uppercase tracking-[0.2em] mb-3">{major}</div>
            <div className="text-2xl font-mono font-bold text-slate-900">{address}</div>
          </div>
          
          <div className="flex flex-col items-center">
            <div className={cn(
              "w-16 h-16 rounded-full flex items-center justify-center border-[3px] font-bold text-lg",
              riskScore > 75 ? "border-rose-100 text-rose-600" : (riskScore > 40 ? "border-amber-100 text-amber-600" : "border-teal-100 text-teal-600")
            )}>
              {riskScore}%
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-10 mb-10">
          <div className="space-y-1">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Allocation</p>
            <p className="text-xl font-bold text-slate-900">{support}</p>
          </div>
          <div className="space-y-1 border-l border-slate-100 pl-8">
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Impact Factor</p>
            <p className={cn(
              "text-xl font-bold",
              riskScore > 75 ? "text-rose-600" : (riskScore > 40 ? "text-amber-600" : "text-teal-600")
            )}>
              {riskScore > 75 ? "Critical" : (riskScore > 40 ? "Standard" : "Efficient")}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end pt-8 border-t border-slate-50">
        {!isFunded ? (
          <button 
            onClick={onFund}
            disabled={isProcessing}
            className="px-8 py-3 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-md transition-all shadow-sm border border-teal-600 flex items-center space-x-3 text-sm disabled:opacity-50"
          >
            {isProcessing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
            <span className="uppercase tracking-widest">Approve & Settle</span>
          </button>
        ) : (
          <div className="flex items-center space-x-3 text-teal-600 font-bold bg-teal-50 px-6 py-3 rounded-md border border-teal-200">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm uppercase tracking-widest">Allocated</span>
          </div>
        )}
      </div>
    </div>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ')
}
