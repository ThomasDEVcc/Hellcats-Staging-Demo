import { Button } from "@mui/material";
import React from "react";
import { useWeb3Modal } from "@web3modal/react";
import { useAccount } from "wagmi";

export default function ConnectButton() {
    const { open } = useWeb3Modal();
    const { address } = useAccount();

    if(!address) return (
      <Button className="newConnectButton" variant="contained" onClick={open} sx={{ borderRadius: 30 }}>
        Connect
      </Button>
    )
    const walletBtnText = address?.substring(0, 6) + "..." + address?.substring(address?.length - 4, address?.length);
    return (
      <Button className="newConnectButton" variant="contained" onClick={open} sx={{ borderRadius: 30 }}>
        {walletBtnText}
      </Button>
    ) 
}
