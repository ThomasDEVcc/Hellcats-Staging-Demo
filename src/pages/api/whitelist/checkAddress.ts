import { NextApiRequest, NextApiResponse } from 'next/types'
import prisma from "@/components/prisma"

async function checkAddress(polygonAddress: string){
    const whitelistInfo = await prisma.whitelist.findMany({
        where: {
            poly_address: polygonAddress
        }
    })
    if(whitelistInfo.length === 0){
        return false
    } else {
        return whitelistInfo[0]
    }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { polygonAddress } = req.query
  if(!polygonAddress) return res.status(400).json({ error: 'Address is required' })
  if(typeof polygonAddress !== 'string') return res.status(400).json({ error: 'Address must be a string' })
  const whitelistInfo = await checkAddress(polygonAddress)
  res.status(200).json({ whitelistInfo })
}