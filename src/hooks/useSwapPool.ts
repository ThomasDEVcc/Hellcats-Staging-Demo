import { useContext } from "react"
//
import { SwapPoolContext } from "@/contexts/SwapPoolContext"

// ----------------------------------------------------------------------

const useSwapPool = () => {
  const context = useContext(SwapPoolContext)

  if (!context)
    throw new Error("SwapPool context must be use inside Web3Provider")

  return context
}

export default useSwapPool
