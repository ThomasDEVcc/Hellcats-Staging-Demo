import { NextApiRequest, NextApiResponse } from "next/types";
import prisma from "@/components/prisma";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { nftTransferHash, usdcTransferHash } = req.body;
  if (!nftTransferHash || !usdcTransferHash) return res.status(400).json({ error: "missing nftTransferHash or usdcTransferHash" });
  
  try {
    const chosenNft = await prisma.swaps.findMany({
      where: {
        paymentHash: usdcTransferHash,
        nftTransferHash: nftTransferHash,
        swapFinished: false,
      },
      select: {
        chosenNFT: true,
      },
    });
    if(chosenNft.length == 0) return res.status(418).json({ error: "no chosenNFT found yet" });
    const chosen = chosenNft[0].chosenNFT;
    res.status(200).json({ chosen });
  } catch (error) {
    console.log("error on getChosenNFT", error);
    res.status(500).json({ error });
  }
}
