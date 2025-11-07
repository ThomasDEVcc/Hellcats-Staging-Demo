import prisma from "../../components/prisma";

export default async function handle(req, res) {
  if (req.method === "GET") {
    try {
      let wallet = req.query.wallet.toLowerCase();
      if (wallet.length == 42) {
        let data = await getStakedDataForWallet(wallet);
        if (data?.length == 0) {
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

  async function getStakedDataForWallet(wallet) {
    let stakedData = [];
    let objectToReturn = [];

    const total_nfts = await prisma.nfts.findMany({
      where: {  wallet, staked: true },
    });


    Object.keys(total_nfts).forEach((key) => {
      stakedData.push(total_nfts[key]);
    });

    let time_now = new Date();

    stakedData.forEach((item) => {
      let time_staked = new Date(item.date_staked);
      let Difference_In_Time = time_now.getTime() - time_staked.getTime();
      let Difference_In_Days = Math.ceil(parseFloat(Difference_In_Time / (1000 * 3600 * 24)));

      objectToReturn.push({
        totalDaysInStaking: Difference_In_Days,
        item: item
      });
    });
    return { objectToReturn };
  }
}
