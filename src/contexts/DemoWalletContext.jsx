import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount as useWagmiAccount } from 'wagmi';
import { setCookie } from 'cookies-next';
import { ethers } from 'ethers';

const DemoWalletContext = createContext(null);

// Multiple demo wallet addresses - randomly selected on each toggle
export const DEMO_WALLET_ADDRESSES = [
  '0xFD764D25767b6cDeD52805aaD29e6677B7e68668',
  '0x77c4a515d6779f358d9C70b78c18715EE352CadC',
  '0x427805ba6502A44703d89E260356CC0182F42173',
  '0xDbb377c1Ba5d424bDc2d42B06407da52E179Ba73'
];

// Pre-generated signature for demo wallet
// This is a valid signature of the sign message by a test private key
// In production, this would be generated once and stored
const DEMO_SIGNED_MESSAGE = '0xdemo_signature_placeholder';

export function DemoWalletProvider({ children }) {
  const [demoMode, setDemoMode] = useState(false);
  const [currentDemoAddress, setCurrentDemoAddress] = useState(DEMO_WALLET_ADDRESSES[0]);

  // Initialize demo mode from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedDemoMode = localStorage.getItem('DEMO_MODE_ENABLED');
      const savedDemoAddress = localStorage.getItem('DEMO_WALLET_ADDRESS');

      if (savedDemoMode === 'true') {
        setDemoMode(true);
        if (savedDemoAddress) {
          setCurrentDemoAddress(savedDemoAddress);
        }
        initializeDemoAuthentication(savedDemoAddress);
      }
    }
  }, []);

  // Randomly select a demo wallet address
  const selectRandomDemoAddress = () => {
    const randomIndex = Math.floor(Math.random() * DEMO_WALLET_ADDRESSES.length);
    const selectedAddress = DEMO_WALLET_ADDRESSES[randomIndex].toLowerCase();
    console.log('🎲 Random selection - Index:', randomIndex, 'Address:', selectedAddress);
    return selectedAddress;
  };

  // Initialize demo authentication by setting the cookie
  const initializeDemoAuthentication = (address) => {
    try {
      console.log('🔧 initializeDemoAuthentication called with address:', address);
      const demoAddress = address || selectRandomDemoAddress();
      console.log('🔧 Final demoAddress selected:', demoAddress);

      // Generate a proper signed message for the demo wallet
      const demoPrivateKey = '0x0123456789012345678901234567890123456789012345678901234567890123';
      const demoWallet = new ethers.Wallet(demoPrivateKey);
      const message = process.env.NEXT_PUBLIC_SIGN_MESSAGE || "Sign this message to authenticate with HellCats";
      const demoSignature = demoWallet.signMessageSync(message);

      // Store the signature in cookies for the selected demo address
      setCookie(demoAddress, demoSignature, {
        sameSite: 'strict',
        secure: true,
        maxAge: 60 * 60 * 24 * 30 // 30 days
      });

      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") {
        console.log('🎭 Demo wallet initialized:', demoAddress);
      }

      // Update the demo address in localStorage
      localStorage.setItem('DEMO_WALLET_ADDRESS', demoAddress);
      setCurrentDemoAddress(demoAddress);

      return demoAddress;
    } catch (error) {
      console.error('Error initializing demo authentication:', error);
      return DEMO_WALLET_ADDRESSES[0].toLowerCase();
    }
  };

  const enableDemoMode = () => {
    if (typeof window !== 'undefined') {
      console.log('✅ Enabling demo mode...');
      localStorage.setItem('DEMO_MODE_ENABLED', 'true');
      setDemoMode(true);

      // Select a random demo address on enable (NO address parameter = random)
      const selectedAddress = initializeDemoAuthentication();
      console.log('✅ Demo mode enabled with address:', selectedAddress);
    }
  };

  const disableDemoMode = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('DEMO_MODE_ENABLED');
      localStorage.removeItem('DEMO_WALLET_ADDRESS');
      setDemoMode(false);
      setCurrentDemoAddress(DEMO_WALLET_ADDRESSES[0]);
    }
  };

  const toggleDemoMode = () => {
    if (demoMode) {
      disableDemoMode();
    } else {
      enableDemoMode();
    }
  };

  // Get the current demo wallet address
  const getDemoAddress = () => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('DEMO_WALLET_ADDRESS') || currentDemoAddress.toLowerCase();
    }
    return currentDemoAddress.toLowerCase();
  };

  return (
    <DemoWalletContext.Provider
      value={{
        demoMode,
        enableDemoMode,
        disableDemoMode,
        toggleDemoMode,
        demoAddress: getDemoAddress()
      }}
    >
      {children}
    </DemoWalletContext.Provider>
  );
}

// Custom hook that returns either demo account or real wagmi account
export function useDemoAccount() {
  const context = useContext(DemoWalletContext);
  const wagmiAccount = useWagmiAccount();

  if (!context) {
    throw new Error('useDemoAccount must be used within DemoWalletProvider');
  }

  const { demoMode, demoAddress } = context;

  // If demo mode is enabled, return mock account data
  if (demoMode) {
    return {
      address: demoAddress,
      isConnected: true,
      isConnecting: false,
      isDisconnected: false,
      isReconnecting: false,
      status: 'connected',
      connector: null,
    };
  }

  // Otherwise, return real wagmi account data
  return wagmiAccount;
}

// Hook to access demo mode controls
export function useDemoMode() {
  const context = useContext(DemoWalletContext);

  if (!context) {
    throw new Error('useDemoMode must be used within DemoWalletProvider');
  }

  return context;
}

export default DemoWalletContext;
