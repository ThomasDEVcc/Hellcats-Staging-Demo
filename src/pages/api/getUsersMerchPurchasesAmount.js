import prisma from "../../components/prisma";

export default async function handle(req, res) {
  if (req.method === "POST") {
    const wallet = req.body.wallet;
    if (!wallet) return res.status(200).json({ response: 0 });
    const merchPurchased = await prisma.purchases.findMany({
      where: {
        wallet: wallet,
        type: "merch",
      },
    });
    //foreach purchase found, add their amounts to merchPurchasedCount
    let merchPurchasedCount = 0;
    merchPurchased.forEach((purchase) => {
      if (purchase.type == "merch") {
        merchPurchasedCount += parseInt(purchase.amount);
      }
    });
    return res.status(200).json({ response: merchPurchasedCount });
  } else if (req.method === "GET") {
    let reply = "Not allowed";
    res.status(201).send(reply);
  }
}
