import prisma from "../../../components/prisma";

export default async function handler(req, res) {
  if (req.method === "GET") {
    let response = await prisma.nfts.updateMany({
        where: {
            collection: "hellcats",
            nft_status: "revealed"
        },
        data: {
            points_per_period: 3
        }
    });
    res.status(200).json({ response });
  } 
}