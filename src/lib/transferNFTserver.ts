export default async function sendNft(nftToSend: string, receiver: string) {
    const ethers = require("ethers");
    const provider = new ethers.providers.JsonRpcProvider(process.env.RPC_URL);
    const privateKey = process.env.SWAP_WALLET_PRIVATE_KEY || "";
    const publicKey = process.env.NEXT_PUBLIC_SWAP_WALLET_PUBLIC_KEY;
    const hellcatsContractAddress = "0x09421f533497331e1075fdca2a16e9ce3f52312b"; //"0x09421f533497331e1075fdca2a16e9ce3f52312b";
    const abi = [
      {
        inputs: [
          { internalType: "address", name: "from", type: "address" },
          { internalType: "address", name: "to", type: "address" },
          { internalType: "uint256", name: "tokenId", type: "uint256" },
        ],
        name: "safeTransferFrom",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
      },
    ];
    const signer = new ethers.Wallet(privateKey, provider);
    const contract = new ethers.Contract(hellcatsContractAddress, abi, signer);
    let est = await contract.estimateGas.safeTransferFrom(publicKey, receiver, nftToSend);
    const nonce = await provider.getTransactionCount(publicKey);
    const gasPrice = await provider.getGasPrice();
    const tx = await contract.safeTransferFrom(publicKey, receiver, nftToSend, {
      gasLimit: est,
      nonce,
      gasPrice,
    });
    await tx.wait();
    return tx;
  }