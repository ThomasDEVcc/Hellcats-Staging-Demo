import getPersonalDataForWallet from "../../lib/getPersonalDataForWallet";
import prisma from "../../components/prisma";


export default async function handle(req, res) {
  if (req.method === "GET") {
    try {
      let wallet = req.query.wallet.toLowerCase();
      let balance = req.query.onlyBalance;

      if (wallet.length == 42) {
        var startTime = performance.now();
        if (balance == "true") {
          const statsForWallet = await prisma.nfts.aggregate({
            where: { wallet },
            _sum: { points_balance: true },
          });
      
          return res.status(200).json(statsForWallet?._sum?.points_balance || 0);
        }
        let data = await getPersonalDataForWallet(wallet);
        var endTime = performance.now();

        let totalTime = endTime - startTime;
        if (totalTime > 100) {
          console.log(`ServerSideProp for getPersonalStats took ${totalTime} milliseconds ${req.query.wallet}`);
        }

        if (data?.length == 0) {
          return res.status(200).json("Empty");
        } else {
          return res.status(200).json(data);
        }
      } else {
        return res.status(200).json("Wrong wallet length " + wallet);
      }
    } catch (error) {
      console.log(error);
      return res.status(200).json(error);
    }
  } else if (req.method === "POST") {
    res.status(201).send("POST");
  }


}
