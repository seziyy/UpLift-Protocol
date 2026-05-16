import { create } from 'zustand'

export type Step = 'landing' | 'onboarding' | 'dashboard'

interface AppState {
  currentStep: Step
  setStep: (step: Step) => void
  walletConnected: boolean
  connectWallet: () => void
}

export const useAppStore = create<AppState>((set) => ({
  currentStep: 'landing',
  setStep: (step) => set({ currentStep: step }),
  walletConnected: false,
  connectWallet: () => set({ walletConnected: true }),
}))
