import { getCookie, deleteCookie } from "cookies-next";
import { ethers } from "ethers";

// Multiple demo wallet addresses (same as in DemoWalletContext)
const DEMO_WALLET_ADDRESSES = [
  '0xFD764D25767b6cDeD52805aaD29e6677B7e68668',
  '0x77c4a515d6779f358d9C70b78c18715EE352CadC',
  '0x427805ba6502A44703d89E260356CC0182F42173',
  '0xDbb377c1Ba5d424bDc2d42B06407da52E179Ba73'
];

// Check if a wallet is one of the demo wallets
export function isDemoWallet(wallet) {
  if (!wallet) return false;
  const walletLower = wallet.toLowerCase();
  return DEMO_WALLET_ADDRESSES.some(addr => addr.toLowerCase() === walletLower);
}

/**
 * Verify wallet authentication for API routes
 * Handles both real wallet signature verification and demo wallet
 * Demo wallet bypasses ALL authentication and safety checks
 *
 * @param {string} wallet - The wallet address to verify
 * @param {object} req - Next.js request object
 * @param {object} res - Next.js response object
 * @returns {object} { verified: boolean, address: string | null, isDemo: boolean }
 */
export async function verifyWalletAuth(wallet, req, res) {
  try {
    const walletLower = wallet.toLowerCase();

    // Check if this is the demo wallet - bypass ALL checks
    if (isDemoWallet(walletLower)) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") {
        console.log('🎭 DEMO WALLET - All authentication and safety checks bypassed');
      }
      return {
        verified: true,
        address: walletLower,
        isDemo: true
      };
    }

    // For real wallets, verify the signature
    const signedMessage = getCookie(walletLower, { req, res });

    if (!signedMessage) {
      console.log('No signed message found for wallet:', walletLower);
      return {
        verified: false,
        address: null,
        isDemo: false
      };
    }

    const verified = ethers.utils.verifyMessage(
      process.env.NEXT_PUBLIC_SIGN_MESSAGE,
      signedMessage
    ).toLowerCase();

    if (walletLower !== verified) {
      console.log("Wallets don't match");
      console.log('Provided:', walletLower);
      console.log('Verified:', verified);
      deleteCookie(walletLower, { req, res });
      return {
        verified: false,
        address: null,
        isDemo: false
      };
    }

    return {
      verified: true,
      address: verified,
      isDemo: false
    };

  } catch (error) {
    console.error('Error in verifyWalletAuth:', error);
    return {
      verified: false,
      address: null,
      isDemo: false
    };
  }
}

export default verifyWalletAuth;
