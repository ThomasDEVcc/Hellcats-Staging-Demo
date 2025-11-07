import prisma from "../../../components/prisma";

export default async function howManySpentPoints(req, res) {

  //inside purchases table, for each row
  // find out how many points were spent by multiplying the amount with the price
  // then sum all the points spent
  // then return the sum
  let allPurchases = await prisma.purchases.findMany({
    select: {
      amount: true,
      price: true,
      wallet: true,
    },
  });

  let totalPointsSpent = 0;
  allPurchases.forEach((purchase) => {
    totalPointsSpent += purchase.amount * purchase.price;
  });

  return res.status(200).json({ status: "success", totalPointsSpent });
}
