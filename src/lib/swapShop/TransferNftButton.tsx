import * as React from "react";
import { usePrepareContractWrite, useContractWrite, useAccount, useWaitForTransaction } from "wagmi";
import { Button } from "@mui/material";
import { Notify } from "notiflix";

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

type nftTransferHash = string;
type TransferNftButtonProps = {
  tokenId?: string;
  fromAddress?: string;
  toAddress?: string;
  disabled: boolean;
  // eslint-disable-next-line no-unused-vars
  setNftTransferHash: (nftTransferHash: nftTransferHash) => void;
};

export function TransferNftButton(props: TransferNftButtonProps) {
  const { address } = useAccount();
  const { setNftTransferHash, tokenId, fromAddress = address, toAddress = process.env.NEXT_PUBLIC_SWAP_WALLET_PUBLIC_KEY, disabled } = props;
  const {
    config,
    error: prepareError,
    isError: isPrepareError,
  } = usePrepareContractWrite({
    address: "0x09421f533497331e1075fdca2a16E9cE3f52312B",
    abi: contractABI,
    functionName: "transferFrom",
    args: [fromAddress, toAddress, tokenId],
  });
  const { data, write, error, isError } = useContractWrite(config);

  const { isLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });
  if (!tokenId) return null;
  if (isSuccess) {
    Notify.success("NFT transfered successfully!");
    if (data?.hash) {
      setNftTransferHash(data?.hash as nftTransferHash);
    }
  }
  if (isPrepareError || isError) {
    Notify.failure("NFT transfer failed, please try again or contact support on Discord.");
    if (prepareError) console.error(prepareError);
    if (error) console.error(error);
  }

  return (
    <Button
      variant="contained"
      disabled={disabled || isLoading || !write}
      onClick={() => {
        write && write();
      }}
      fullWidth
      sx={{ mt: 2, borderRadius: 30 }}
    >
      {isLoading ? "Sending NFT..." : "Transfer NFT"}
    </Button>
  );
}
