import { ethers } from "ethers";
import prisma from "../../components/prisma";

async function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export default async function handle(req, res) {
  if (req.method === "GET") {
    res.status(500).json({ message: "Not allowed" });
  } else if (req.method === "POST") {
    let { transactionHash, cart, userFormData } = req.body;
    const provider = new ethers.providers.JsonRpcProvider("https://rpc-mainnet.maticvigil.com");
    await sleep(60 * 1000 * 10); //check TX after 10 minutes
    let txn_test = await provider.getTransaction(transactionHash);
    if (txn_test) {
      if (txn_test.blockNumber) {
        let wallet = txn_test.from.toLowerCase();
        let completedInDB = await markCompleted(transactionHash, wallet, cart, userFormData);
        if (completedInDB) {
          console.log("Transaction confirmed, marked as completed!");
          return res.status(200).json({ success: "Success" });
        } else {
          console.log("Error on marking as completed!");
          return res.status(500).json({ message: "Error on marking as completed!" });
        }
      }
    }
  }
}

async function markCompleted(transactionHash, wallet, cart, userFormData) {
  let updateOrder;
  cart.map(async (item) => {
    let amount = item.product.itemQuantity;
    let size = item.options.itemSize;
    try {
      //mark order as completed
      updateOrder = await prisma.purchases.updateMany({
        where: {
          type: "merch",
          wallet: wallet,
          purchases_extra_details: JSON.stringify({
            status: "pending",
            transactionHash: transactionHash,
            size: size,
            amount: amount,
            userFormData: JSON.stringify(userFormData),
          }),
        },
        data: {
          purchases_extra_details: JSON.stringify({
            status: "confirmed",
            transactionHash: transactionHash,
            cart: cart,
            userFormData: JSON.stringify(userFormData),
          }),
        },
      });
    } catch (error) {
      console.log('Error on "mark order as completed" on buymerchitems.js !!');
      console.log(error);
    }
  });

  if (updateOrder) {
    return true;
  } else {
    return false;
  }
}
