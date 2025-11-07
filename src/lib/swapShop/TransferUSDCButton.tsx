import * as React from "react";
import { usePrepareContractWrite, useContractWrite, useWaitForTransaction } from "wagmi";
import { Button } from "@mui/material";
import { Notify } from "notiflix";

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

type usdcTransferHash = string;
type TransferUSDCButtonProps = {
  fromAddress?: string;
  toAddress?: string;
  disabled: boolean;
  amountReadOnly: number;
  // eslint-disable-next-line no-unused-vars
  setUsdcTransferHash: (usdcTransferHash: string) => void;
};

export function TransferUsdcButton(props: TransferUSDCButtonProps) {
  const { setUsdcTransferHash, toAddress = process.env.NEXT_PUBLIC_SWAP_WALLET_PUBLIC_KEY, disabled, amountReadOnly } = props;
  let amount = amountReadOnly * 1000000;
  if(process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") amount = 10;
  console.log("Sending " + amountReadOnly + "USDC" + " to swap shop wallet");

  const {
    config,
    error: prepareError,
    isError: isPrepareError,
  } = usePrepareContractWrite({
    address: "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174",
    abi: contractABI,
    functionName: "transfer",
    args: [toAddress, amount],
  });
  const { data, write, error, isError } = useContractWrite(config);

  const { isLoading, isSuccess } = useWaitForTransaction({
    hash: data?.hash,
  });
  if (isSuccess) {
    Notify.success("USDC transfered successfully!");
    if (data?.hash) {
      setUsdcTransferHash(data?.hash as usdcTransferHash);
    }
  }
  if (isPrepareError) {
    if (prepareError != null) {
      if (prepareError.message.search("exceeds balance") > -1) {
        Notify.failure("Not enough USDC, swap cost is 25 USDC");
        return <h5 style={{marginTop:"15px"}}>Not enough USDC, swap cost is 25 USDC</h5>;
      }
    }
  }
  if (isPrepareError || isError) {
    if (prepareError) console.error("prepareError", prepareError);
    if (error) console.error("error", error);

    Notify.failure("USDC transfer failed, please try again or contact support on Discord.");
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
      {isLoading ? "Sending USDC..." : "Send USDC"}
    </Button>
  );
}
