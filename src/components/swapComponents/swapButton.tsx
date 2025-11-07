/* eslint-disable no-unused-vars */
import React from "react";
import { TransferNftButton } from "@/lib/swapShop/TransferNftButton";
import { NftData } from "@/types/nft";
import { TransferUsdcButton } from "@/lib/swapShop/TransferUSDCButton";

type SwapButtonProps = {
  children?: React.ReactNode;
  nft?: NftData;
  spinWheelState: SpinWheelState;
  setSpinWheelState: (spinWheelState: SpinWheelState) => void;
  usdcTransferHash: string;
  setUsdcTransferHash: (usdcTransferHash: string) => void;
  nftTransferHash: string;
  setNftTransferHash: (nftTransferHash: string) => void;
};

enum SpinWheelState {
  Idle,
  Picking,
  Picked,
}

export default function SwapButton(props: SwapButtonProps) {
  const {  nft, spinWheelState, setSpinWheelState, usdcTransferHash, setUsdcTransferHash, nftTransferHash, setNftTransferHash } = props;


  if (usdcTransferHash && nftTransferHash) {
    setSpinWheelState(SpinWheelState.Picking);
  }
  //if neither is set show the usdc button
  if (!usdcTransferHash && !nftTransferHash) {
    return <TransferUsdcButton amountReadOnly={25} setUsdcTransferHash={setUsdcTransferHash} disabled={false} />;
  }
  if (usdcTransferHash && !nftTransferHash) {
    return <TransferNftButton tokenId={nft?.token_id} disabled={spinWheelState == SpinWheelState.Picking} setNftTransferHash={setNftTransferHash} />;
  }
  return <></>;
}
