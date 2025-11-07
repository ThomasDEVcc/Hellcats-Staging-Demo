import prisma from "../../components/prisma";
import spendPoints from "../../lib/spendPoints";
import { verifyWalletAuth } from "../../lib/verifyWalletAuth";

export default async function handle(req, res) {
  if (req.method === "POST") {
    try {
      const { title, amount, wallet } = req.body.options;

      // Verify wallet authentication (handles both demo and real wallets)
      const authResult = await verifyWalletAuth(wallet, req, res);

      // if (!authResult.verified) {
      //   console.log("Wallet authentication failed on buyTicketRaffle.js");
      //   return res.status(500).json("Error");
      // }
      const reply = await handleBuyTicketsForUser(wallet, amount, title);
      if (reply.status == "success") {
        return res.status(200).json({ response: "modified" });
      } else if (reply.status == "warning") {
        return res.status(200).json({ response: reply.message });
      } else if (reply.status == "error") {
        console.log(reply);
        return res.status(200).json({ response: "Error, please contact support on discord. Error #1" });
      }
    } catch (error) {
      console.log(error);
      return res.status(200).json({ response: "Error, please contact support on discord. Error #2" });
    }
  } else if (req.method === "GET") {
    let reply = 'Not allowed';
    res.status(201).send(reply);
  }
}

async function handleBuyTicketsForUser(wallet, amount, title) {
  console.log("handleBuyTicketsForUser", wallet, amount);
  let previousData;

  const previousValue = await prisma.marketplace.findUnique({
    where: { title },
  });
  try {
    previousData = JSON.parse(previousValue.tickets_bought);
  } catch (error) {
    previousData = "";
  }
  let pointsToSpend = amount * (await previousValue.price);

  if (previousValue.ticket_cap) {
    let user_current_tickets = parseInt(previousData[wallet]?.amount) || 0;
    if (previousValue.ticket_cap < user_current_tickets + parseInt(amount)) {
      if (previousValue.ticket_cap == user_current_tickets) {
        return { status: "warning", message: "Amount too large, ticket cap reached, you can't buy anymore!" };
      }
      return {
        status: "warning",
        message: "Amount too large, ticket cap reached, you may only buy " + (previousValue.ticket_cap - user_current_tickets) + " more tickets!",
      };
    }
  }
  var startTime = performance.now();
  let spendPointsResponse = await spendPoints(wallet, pointsToSpend);

  if (spendPointsResponse.response === "success") {
    console.log("decremented user balance from: ", wallet, " by: ", amount * previousValue.price + " for buying raffle ticket "+title);
    let addExtraUser = {
      ...previousData,
      [wallet]: {
        amount: parseInt(amount) + parseInt(previousData?.[wallet]?.amount) || parseInt(amount), //get dynamic amount
      },
    };

    const modify = await prisma.marketplace.update({
      where: { title },
      data: {
        tickets_bought: JSON.stringify(addExtraUser),
      },
    });
    if (modify) {
      await prisma.purchases.create({
        data: {
          type: previousValue.type,
          title: previousValue.title,
          amount: parseInt(amount),
          image: previousValue.image,
          date: new Date().getTime().toString(),
          price: previousValue.price,
          currency: previousValue.currency,
          wallet: wallet,
        },
      });
    } else {
      console.log("FATAL ERROR -- Burned points for user but failed to update raffle ticket count!");
      console.log("ERROR REVERT THIS: decremented user balance from: ", wallet, " by: ", amount * previousValue.price + " for buying raffle ticket "+title);
      console.log("Not adding to purchases table!");
    }
    var endTime = performance.now();
    console.log(`spendPoints took ${parseInt(endTime - startTime)} milliseconds`);
    return { status: "success" };
  } else {
    console.log("error on line 64 spendPointsResponse!");
    return { status: "error", error: spendPointsResponse, time: new Date().toString() };
  }
}