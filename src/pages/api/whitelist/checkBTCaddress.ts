import { NextApiRequest, NextApiResponse } from 'next/types'
import prisma from "@/components/prisma"

async function checkAddress(btcAddress: string){
    const whitelistInfo = await prisma.whitelist.findMany({
        where: {
            btc_address: btcAddress
        }
    })
    if(whitelistInfo.length === 0){
        return false
    } else {
        return whitelistInfo[0]
    }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { btcAddress } = req.query
  if(!btcAddress) return res.status(400).json({ error: 'Address is required' })
  if(typeof btcAddress !== 'string') return res.status(400).json({ error: 'Address must be a string' })
  const whitelistInfo = await checkAddress(btcAddress)
  res.status(200).json({ whitelistInfo })
}