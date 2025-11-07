import { useContext } from "react"
//
import { TwitterContext } from "../contexts/TwitterContext"

// ----------------------------------------------------------------------

const useTwitterAccount = () => {
  const context = useContext(TwitterContext)
  if (!context)
    throw new Error("TwitterAccount context must be use inside Web3Provider")

  return context
}

export default useTwitterAccount
