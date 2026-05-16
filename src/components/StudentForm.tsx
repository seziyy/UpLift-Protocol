'use client'

import React, { useState } from 'react'
import { ChevronLeft, GraduationCap, CheckCircle2, Loader2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { calculateOpportunityRiskScore } from '@/utils/scoreCalculator'
import { ethers } from 'ethers'
import { SKILLBRIDGE_DAO_ABI } from '@/abi/SkillBridgeDAO'

const CONTRACT_ADDRESS = '0x0000000000000000000000000000000000000000' // Replace with actual address

export const StudentForm = () => {
  const { setStep } = useAppStore()
  const [formData, setFormData] = useState({
    internshipStatus: '',
    financialStatus: '',
    supportNeeded: '',
    gpa: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask to submit applications.')
      return
    }

    try {
      setIsSubmitting(true)
      
      // Safety check for empty or invalid contract address
      if (CONTRACT_ADDRESS === '0x0000000000000000000000000000000000000000') {
        throw new Error('Contract address is not configured. Please deploy the contract first.')
      }

      const score = calculateOpportunityRiskScore({
        internshipStatus: formData.internshipStatus,
        financialStatus: formData.financialStatus,
        gpa: parseFloat(formData.gpa)
      })

      console.log('Calculated Risk Score:', score)

      // Initialize provider and signer
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      
      const contract = new ethers.Contract(CONTRACT_ADDRESS, SKILLBRIDGE_DAO_ABI, signer)

      // Use a mock requested amount based on selection
      const amount = formData.supportNeeded === '1000' ? 1000 : (formData.supportNeeded === '500' ? 500 : 200)

      // Call submitProposal
      const tx = await contract.submitProposal(
        score,
        ethers.parseEther(amount.toString()), // Mocking as native token decimals
        'ipfs://mock-uri'
      )

      console.log('Transaction Sent:', tx.hash)
      
      // Wait for confirmation
      await tx.wait()
      
      setIsSubmitted(true)
      setTimeout(() => {
        setStep('dashboard')
      }, 3000)

    } catch (error: any) {
      console.error('Submission failed:', error)
      alert(error.reason || error.message || 'Blockchain transaction failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-20 px-4 text-center">
        <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mb-8 border border-cyan-500/30">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Transaction Pending</h2>
        <p className="text-slate-400 max-w-sm font-medium">
          Confirm the request in your wallet and wait for the Monad blockchain to finalize your proposal...
        </p>
      </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-20 px-4 text-center">
        <div className="w-20 h-20 bg-cyan-500/20 rounded-full flex items-center justify-center mb-8 cyan-glow animate-pulse">
          <CheckCircle2 className="w-10 h-10 text-cyan-400" />
        </div>
        <h2 className="text-3xl font-bold mb-4">Application Submitted</h2>
        <p className="text-slate-400 max-w-md">
          Your profile is being indexed. You'll be redirected to the DAO Dashboard to track your proposal status.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-20 px-4">
      <button 
        onClick={() => setStep('landing')}
        className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors mb-12"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Home</span>
      </button>

      <div className="glass-card p-10 rounded-2xl">
        <div className="flex items-center space-x-4 mb-10">
          <div className="p-3 bg-cyan-500/10 rounded-xl">
            <GraduationCap className="w-8 h-8 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Student Onboarding</h1>
            <p className="text-slate-400">Complete your profile to request ethical funding</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-300">Current Internship Status</label>
            <select 
              required
              disabled={isSubmitting}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none disabled:opacity-50"
              value={formData.internshipStatus}
              onChange={(e) => setFormData({...formData, internshipStatus: e.target.value})}
            >
              <option value="">Select Status</option>
              <option value="none">No Internship</option>
              <option value="unpaid">Unpaid Internship</option>
              <option value="part-time">Part-time Paid</option>
              <option value="underpaid">Paid (Below Living Wage)</option>
            </select>
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-semibold text-slate-300">Financial Condition</label>
            <select 
              required
              disabled={isSubmitting}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none disabled:opacity-50"
              value={formData.financialStatus}
              onChange={(e) => setFormData({...formData, financialStatus: e.target.value})}
            >
              <option value="">Select Condition</option>
              <option value="critical">Critical (Need Immediate Support)</option>
              <option value="strained">Strained (Limited Resources)</option>
              <option value="stable">Stable (Seeking Career Growth)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-300">Required Monthly Support ($)</label>
              <select 
                required
                disabled={isSubmitting}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none disabled:opacity-50"
                value={formData.supportNeeded}
                onChange={(e) => setFormData({...formData, supportNeeded: e.target.value})}
              >
                <option value="">Select Amount</option>
                <option value="200">$200 - $500</option>
                <option value="500">$500 - $1,000</option>
                <option value="1000">$1,000+</option>
              </select>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-300">Current GPA / Academic Standing</label>
              <input 
                required
                disabled={isSubmitting}
                type="number" 
                step="0.01"
                min="0"
                max="4"
                placeholder="0.00 - 4.00"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50"
                value={formData.gpa}
                onChange={(e) => setFormData({...formData, gpa: e.target.value})}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-lg transition-all cyan-glow mt-4 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>Submit Application</span>
            )}
          </button>
        </form>

      </div>
    </div>
  )
}
