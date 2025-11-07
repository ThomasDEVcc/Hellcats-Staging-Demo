import { useContext } from "react"
//
import { SelectedNftContext } from "../contexts/SelectedNftContext"

// ----------------------------------------------------------------------

const useSelectedNft = () => {
  const context = useContext(SelectedNftContext)

  if (!context)
    throw new Error("SelectedNft context must be use inside Web3Provider")

  return context
}

export default useSelectedNft
