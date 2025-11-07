import { NextApiRequest, NextApiResponse } from "next/types";
import prisma from "@/components/prisma";

async function saveAddress(polygonAddress: string, btcAddress: string) {
  //find the field in the database based on the polygon address
  //update the field with the btc address

  const whitelistInfo = await prisma.whitelist.findMany({
    where: {
      poly_address: polygonAddress,
    },
  });
  if (whitelistInfo.length === 0) {
    return false;
  } else {
    const updatedWhitelistInfo = await prisma.whitelist.update({
      where: {
        poly_address: polygonAddress,
      },
      data: {
        btc_address: btcAddress,
      },
    });
    return updatedWhitelistInfo;
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { polygonAddress, btcAddress } = req.query;
  if (!polygonAddress || !btcAddress) return res.status(400).json({ error: "Both addresses are required" });
  if (typeof polygonAddress !== "string" || typeof btcAddress !== "string") return res.status(400).json({ error: "Address must be a string" });

  const whitelistInfo = await saveAddress(polygonAddress, btcAddress);
  res.status(200).json({ whitelistInfo });
}
