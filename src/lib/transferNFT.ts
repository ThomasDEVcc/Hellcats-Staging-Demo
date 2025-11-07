const contractABI = [
  {
    inputs: [
      { internalType: "address", name: "from", type: "address" },
      { internalType: "address", name: "to", type: "address" },
      { internalType: "uint256", name: "tokenId", type: "uint256" },
    ],
    name: "transferFrom",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
];
let contractAddress = "0x09421f533497331e1075fdca2a16E9cE3f52312B"; // USDC contract
import { ethers, providers } from "ethers";
import WalletConnectProvider from "@walletconnect/ethereum-provider";

declare global {
  // eslint-disable-next-line no-unused-vars
  interface Window {
    ethereum: any;
  }
}

export default function TransferNFT({ tokenId, from, to }: { tokenId: number; from: string; to: string }) {
  console.log(`${tokenId} ${from} ${to}`);
  async function universalTransfer({ tokenId, from, to }: { tokenId: number; from: string; to: string }) {
    try {
      let contract;

      if (typeof window.ethereum !== "undefined") {
        const provider = new ethers.providers.Web3Provider(window.ethereum);

        await provider.send("eth_requestAccounts", []);
        let signer = provider.getSigner();
        contract = new ethers.Contract(contractAddress, contractABI, signer);
      } else {
        const walletConnectResponse = await TransferWalletConnect({ from, to, tokenId });
        return walletConnectResponse;
      }
      let est = await contract.estimateGas.transferFrom(from, to, tokenId);
      let tx = await contract.transferFrom(from, to, tokenId, { gasLimit: est });
      tx.wait();
      return { status: "mined", ...tx };
    } catch (error: any) {
      if (error.message.includes("exceeds balance")) {
        return "Error, not enough USDC, is the right wallet selected?";
      } else if (error.code == "UNPREDICTABLE_GAS_LIMIT") {
        return "Error, not enough USDC or gas limit issue, please contact support on Discord!";
      } else if (error.code == "ACTION_REJECTED") {
        return "Action rejected by user, please try again!";
      } else {
        return "Transaction failed, please try again! If this error persists, please contact support on Discord! Error code: " + error.code;
      }
    }
  }

  async function TransferWalletConnect({ tokenId, from, to }: { tokenId: number; from: string; to: string }) {
    try {
      const windowethereum = new WalletConnectProvider();
      await windowethereum.enable();

      let provider = new providers.Web3Provider(windowethereum);
      const signer = provider.getSigner();

      const contract = new ethers.Contract(contractAddress, contractABI, signer);
      let est = await contract.estimateGas.transferFrom(from, to, tokenId);
      let tx = await contract.transferFrom(from, to, tokenId, { gasLimit: est });
      return { status: "pending", ...tx };
    } catch (error: any) {
      if (error.toString().search("amount exceeds balance") != -1) {
        return "Error, not enough USDC, is the right wallet selected?";
      } else if (error == "Error: User rejected the transaction") {
        return "Action rejected by user, please try again!";
      } else {
        return error;
      }
    }
  }
  return universalTransfer({ tokenId, from, to });
}
