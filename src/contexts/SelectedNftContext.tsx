import { NftData } from "@/types/nft"
import { createContext, useState } from "react"
import React from "react"

/* eslint-disable no-unused-vars  */
type SelectedNftContextType = {
  nft: NftData | undefined
  selectNft: (nft: NftData | undefined) => void
}

const SelectedNftContext = createContext<SelectedNftContextType>({
  nft: undefined,
  selectNft: () => {},
})

const SelectedNftProvider = ({ children }: { children: React.ReactNode }) => {
  const [nft, setNft] = useState<NftData | undefined>()

  const selectNft = (nft: NftData | undefined) => {
    setNft(nft)
  }

  return (
    <SelectedNftContext.Provider
      value={{
        nft,
        selectNft,
      }}
    >
      {children}
    </SelectedNftContext.Provider>
  )
}

export { SelectedNftContext, SelectedNftProvider }
