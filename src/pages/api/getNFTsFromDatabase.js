import prisma from "../../components/prisma";

export default async function handle(req, res) {
  if (req.method === "GET") {
    try {
      let wallet = req.query.wallet.toLowerCase();
      // if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") wallet = "0x249C134B254B119B42AF0Dccd31001258EA43274"
      if (wallet.length == 42) {
        let data = await getNFTsForWallet(wallet);
        if (data.nfts.length == 0) {
          return res.status(200).json("Empty");
        } else {
          return res.status(200).json(data);
        }
      } else {
        return res.status(500).json("Error");
      }
    } catch (error) {
      console.log(error);
      return res.status(500).json("Error");
    }
  } else if (req.method === "POST") {
    res.status(201).send("POST");
  }

  async function getNFTsForWallet(wallet) {
    const nfts = await prisma.nfts.findMany({
      where: { wallet },
    });
    return { nfts };
  }
}
