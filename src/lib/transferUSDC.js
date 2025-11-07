let contractABI = [
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "from", type: "address" },
      { indexed: true, internalType: "address", name: "to", type: "address" },
      { indexed: false, internalType: "uint256", name: "value", type: "uint256" },
    ],
    name: "Transfer",
    type: "event",
  },
  {
    inputs: [
      { internalType: "address", name: "recipient", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "transfer",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
];
let contractAddress = "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174"; // USDC contract
import { ethers, providers } from "ethers";
import WalletConnectProvider from "@walletconnect/ethereum-provider";

export default function TransferUSDC(amount, receiver = process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development" ? process.env.NEXT_PUBLIC_DEVELOPMENT_WALLET : process.env.NEXT_PUBLIC_PRODUCTION_WALLET) {
  async function universalTransfer(amountReadOnly) {
    let amount = amountReadOnly * 1000000;
    if(process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") amount = 100;
    console.log("Sending " + amountReadOnly + "USDC" + " to " + receiver);
    try {
      let contract;

      if (typeof window.ethereum !== "undefined") {
        const provider = new ethers.providers.Web3Provider(window.ethereum);

        await provider.send("eth_requestAccounts", []);
        let signer = provider.getSigner();
        contract = new ethers.Contract(contractAddress, contractABI, signer);
      } else {
        const walletConnectResponse = await TransferWalletConnect(amount);
        return walletConnectResponse;
      }
      let est = await contract.estimateGas.transfer(receiver, amount);
      let tx = await contract.transfer(receiver, amount, { gasLimit: est });
      tx.wait();
      return { status: "mined", ...tx };
    } catch (error) {
      if (error.message.includes("exceeds balance")){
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

  async function TransferWalletConnect(amountReadOnly) {
    try {
      const windowethereum = new WalletConnectProvider();
      await windowethereum.enable();

      let provider = new providers.Web3Provider(windowethereum);
      const signer = provider.getSigner();

      const contract = new ethers.Contract(contractAddress, contractABI, signer);
      let est = await contract.estimateGas.transfer(receiver, amountReadOnly);
      let nftTx = await contract.transfer(receiver, amountReadOnly, { gasLimit: est });
      return { status: "pending", nftTx: nftTx };
    } catch (error) {
      if (error.toString().search("amount exceeds balance") != -1) {
        return "Error, not enough USDC, is the right wallet selected?";
      } else if (error == "Error: User rejected the transaction") {
        return "Action rejected by user, please try again!";
      } else {
        return error;
      }
    }
  }

  return universalTransfer(amount);
}
