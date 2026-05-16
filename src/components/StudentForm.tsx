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
      <div className="flex flex-col items-center justify-center min-h-screen py-24 bg-slate-50 text-center px-4">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-10 border border-slate-200">
          <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
        </div>
        <h2 className="text-2xl font-bold mb-4 text-slate-900">Validating Transaction</h2>
        <p className="text-slate-500 max-w-sm font-medium leading-relaxed">
          Please confirm the request in your digital wallet. Verification on the Monad network typically takes less than 3 seconds.
        </p>
      </div>
    )
  }

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen py-24 bg-slate-50 text-center px-4">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-10 border border-teal-200">
          <CheckCircle2 className="w-8 h-8 text-teal-500" />
        </div>
        <h2 className="text-2xl font-bold mb-4 text-slate-900">Application Recorded</h2>
        <p className="text-slate-500 max-w-md font-medium leading-relaxed">
          Your credentials have been indexed successfully. You are now being redirected to your institutional dashboard.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-24 px-4 text-slate-900">
      <div className="max-w-2xl mx-auto">
        <button 
          onClick={() => setStep('landing')}
          className="flex items-center space-x-2 text-slate-500 hover:text-slate-900 transition-colors mb-12 font-bold text-sm tracking-wide bg-white px-4 py-2 border border-slate-200 rounded-md"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>BACK TO PORTAL</span>
        </button>

        <div className="bg-white p-12 rounded-lg border border-slate-200 shadow-sm">
          <div className="flex items-center space-x-5 mb-12">
            <div className="p-4 bg-teal-50 rounded-md border border-teal-100">
              <GraduationCap className="w-8 h-8 text-teal-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Onboarding Assessment</h1>
              <p className="text-slate-500 font-medium">Verify your profile for institutional support allocation</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-4">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500">Employment Context</label>
              <select 
                required
                disabled={isSubmitting}
                className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-slate-900 focus:outline-none focus:border-teal-500 transition-colors appearance-none disabled:bg-slate-100"
                value={formData.internshipStatus}
                onChange={(e) => setFormData({...formData, internshipStatus: e.target.value})}
              >
                <option value="">Select Category</option>
                <option value="none">Independent / Unemployed</option>
                <option value="unpaid">Non-compensated Position</option>
                <option value="part-time">Part-time (Standard)</option>
                <option value="underpaid">Compensated (Below Baseline)</option>
              </select>
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-bold uppercase tracking-widest text-slate-500">Financial Capability Index</label>
              <select 
                required
                disabled={isSubmitting}
                className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-slate-900 focus:outline-none focus:border-teal-500 transition-colors appearance-none disabled:bg-slate-100"
                value={formData.financialStatus}
                onChange={(e) => setFormData({...formData, financialStatus: e.target.value})}
              >
                <option value="">Select Index</option>
                <option value="critical">Critical (Priority Allocation Needed)</option>
                <option value="strained">Restricted (Partial Buffer)</option>
                <option value="stable">Stable (Merit Only Path)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500">Allocated Support ($)</label>
                <select 
                  required
                  disabled={isSubmitting}
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-slate-900 focus:outline-none focus:border-teal-500 transition-colors appearance-none disabled:bg-slate-100"
                  value={formData.supportNeeded}
                  onChange={(e) => setFormData({...formData, supportNeeded: e.target.value})}
                >
                  <option value="">Select Tier</option>
                  <option value="200">$200 - $500 monthly</option>
                  <option value="500">$500 - $1,000 monthly</option>
                  <option value="1000">$1,000+ monthly</option>
                </select>
              </div>

              <div className="space-y-4">
                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500">Academic Standing (GPA)</label>
                <input 
                  required
                  disabled={isSubmitting}
                  type="number" 
                  step="0.01"
                  min="0"
                  max="4"
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-md px-4 py-3 text-slate-900 focus:outline-none focus:border-teal-500 transition-colors disabled:bg-slate-100"
                  value={formData.gpa}
                  onChange={(e) => setFormData({...formData, gpa: e.target.value})}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-teal-500 hover:bg-teal-600 text-white font-bold rounded-md transition-all shadow-sm border border-teal-600 flex items-center justify-center space-x-3 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>PROCESSING...</span>
                </>
              ) : (
                <span>SUBMIT VERIFICATION</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
