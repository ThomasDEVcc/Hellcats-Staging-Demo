import prisma from "../../components/prisma";

export default async function handle(req, res) {
  if (req.method === "GET") {
    let latest_purchases = [];
    try {
      var startTime = performance.now();
      latest_purchases = await prisma.purchases.findMany({
        take: 4,
        orderBy: [
          {
            id: "desc",
          },
        ],
        where: {
          wallet: req.query.wallet,
        },
        select: {
          id: true,
          type: true,
          title: true,
          amount: true,
          image: true,
          date: true,
          price: true,
          currency: true,
          wallet: true,
        },
      });

      var endTime = performance.now();
      let totalTime = endTime - startTime;
      if (totalTime > 200) {
        console.log(`ServerSideProp for getLatestPurchases took ${totalTime} milliseconds ${req.query.wallet}`);
      }

      return res.status(200).json([latest_purchases]);
    } catch (error) {
      console.log(error);
      return res.status(200).json({ error: "Error" });
    }
  } else if (req.method === "POST") {
    res.status(201).send("POST");
  }
}
