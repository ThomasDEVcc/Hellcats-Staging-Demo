import { NftType } from "@/types/nft"
import { createContext, useState } from "react"
import React from "react"

/* eslint-disable no-unused-vars  */
type SelectedNftContextType = {
  nftType: NftType
  setNftType: (nftType: NftType) => void
}

const SwapPoolContext = createContext<SelectedNftContextType>({
  nftType: NftType.HellCat,
  setNftType: () => {},
})

const SwapPoolProvider = ({ children }: { children: React.ReactNode }) => {
  const [nftType, setNftType] = useState<NftType>(NftType.HellCat)

  return (
    <SwapPoolContext.Provider
      value={{
        nftType,
        setNftType,
      }}
    >
      {children}
    </SwapPoolContext.Provider>
  )
}

export { SwapPoolContext, SwapPoolProvider }
