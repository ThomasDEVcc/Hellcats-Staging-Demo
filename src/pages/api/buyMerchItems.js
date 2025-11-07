import prisma from "../../components/prisma";
import spendPointsForWallet from "../../lib/spendPoints";
import { SMTPClient } from "emailjs";
import { verifyWalletAuth } from "../../lib/verifyWalletAuth";

const howManyItemsCanUserBuy = process.env.NEXT_PUBLIC_HOW_MANY_ITEMS_USER_CAN_BUY;
export default async function handle(req, res) {
  if (req.method === "POST") {
    try {
      const { userFormData, transaction, status, cart } = req.body;
      let transactionHash, wallet;
      if (status === "pending") {
        transactionHash = transaction.hash;
        wallet = transaction.from.toLowerCase();
      } else if (status === "confirmed") {
        transactionHash = transaction.transactionHash;
        wallet = transaction.from.toLowerCase();
      }

      // Verify wallet authentication (handles both demo and real wallets)
      const authResult = await verifyWalletAuth(wallet, req, res);

      // if (!authResult.verified) {
      //   console.log("Wallet authentication failed on buyMerchItems.js");
      //   return res.status(500).json("Error");
      // }
      const reply = await handleBuyMerchForUser(wallet.toLowerCase(), userFormData, cart, transactionHash, status);

      if (reply.purchase_status == "success") {
        return res.status(200).json({ status: "succes", response: "Order added to database" });
      } else if (reply.purchase_status == "order_completed") {
        return res.status(200).json({ status: "order_completed", response: "Order marked as checked & completed" });
      } else if (reply.purchase_status == "warning") {
        return res.status(200).json({ status: "warning", response: reply.response });
      } else if (reply.purchase_status == "error") {
        console.log("Error on buymerchitems.js !!!!!!");
        console.log(reply);
        return res.status(200).json({ status: "error", response: reply.response });
      }
    } catch (error) {
      console.log(error);
      return res.status(200).json({ status: "error", response: "Error, please contact support on discord. Error #3" });
    }
  } else if (req.method === "GET") {
    let reply = "Not allowed";
    return res.status(201).send(reply);
  }
}

async function handleBuyMerchForUser(wallet, userFormData, cart, transactionHash, status) {
  const amount = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity, 0);

  const client = new SMTPClient({
    user: process.env.mail,
    password: process.env.emailpassword,
    host: "SMTP.titan.email",
    ssl: true,
    timeout: 10000,
  });

  //check if merchPurchaseCount + amount is over howManyItemsCanUserBuy
  const merchPurchased = await prisma.purchases.findMany({
    where: {
      wallet: wallet.toLowerCase(),
      type: "merch",
    },
  });
  //foreach purchase found, add their amounts to merchPurchasedCount
  let merchPurchasedCount = 0;
  
  merchPurchased.forEach((purchase) => {
    if(purchase.type == "merch"){
      merchPurchasedCount += parseInt(purchase.amount);
    }
  });


  if (merchPurchasedCount + amount > howManyItemsCanUserBuy) {
    console.log("Refund user because he has already bought " + howManyItemsCanUserBuy + " items!", wallet, merchPurchasedCount, amount);
    return {
      purchase_status: "warning",
      response:
        "You have already bought " +
        howManyItemsCanUserBuy +
        " items, you can't buy anymore! Contact support on Discord for refund if you already paid!",
    };
  }

  var startTime = performance.now();

  const placingOrderResponse = await buyMerchItemsCreateOrderSpendPoints(cart, wallet, transactionHash, userFormData, status);
  if (placingOrderResponse.purchase_status != "success") {
    //order failed to be placed, refund points, show error etc
    console.log("\r\n"+`ERROR FAILED TO PLACE ORDER! wallet: ${wallet} --  transaction hash: ${transactionHash}`);
    console.log("\r\n"+JSON.stringify(userFormData)+"\r\n")
    console.log("\r\n"+JSON.stringify(cart)+"\r\n")

  }

  var endTime = performance.now();
  console.log(`spendPoints & placingOrder on buyMerchItems took ${parseInt(endTime - startTime)} milliseconds`);

  //then email
  let message_text = "Email: " + userFormData.email + "\r\n";
  message_text += "First Name: " + userFormData.first_name + "\r\n";
  message_text += "Last Name: " + userFormData.last_name + "\r\n";
  message_text += "Country: " + userFormData.country + "\r\n";
  message_text += "State/County: " + userFormData.state_county + "\r\n";
  message_text += "Town/City: " + userFormData.town_city + "\r\n";
  message_text += "Street Address: " + userFormData.street_address + "\r\n";
  message_text += "Zip code: " + userFormData.zip_code + "\r\n";
  message_text += "Region: " + userFormData.region + "\r\n";
  message_text += "Wallet: " + wallet + "\r\n \r\n";
  cart.map(
    (item) => (message_text += "Item: " + item.product.item.title + " - " + item.product.itemQuantity + "x - " + item.options.itemSize + "\r\n")
  );
  message_text += "Transaction hash, please check USDC amount: https://polygonscan.com/tx/" + transactionHash + "\r\n";
  let receiverEmail =
    process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development" ? process.env.development_orders_email : process.env.production_orders_email;
  try {
    await client.sendAsync({
      from: process.env.mail,
      to: receiverEmail,
      subject: "New order - HellCats Merch store",
      text: message_text,
    });
    return { purchase_status: "success" }; //OR NOT IF ERRORED OUT
  } catch (e) {
    console.log("Error sending email");
    console.log(e);
    return { purchase_status: "warning" };
  }
}

async function buyMerchItemsCreateOrderSpendPoints(cart, wallet, transactionHash, userFormData, status) {
  let response = { purchase_status: "pending" };
  // cart.map(async (item) => {
  for (let i = 0; i < cart.length; i++) {
    let item = cart[i];
    let amount = item.product.itemQuantity;
    let price = item.product.item.price;
    let title = item.product.item.title;
    let size = item.options.itemSize;
    let pointsToSpendForEachItem = amount * price;
    let spendPointsResponse = await spendPointsForWallet(wallet, pointsToSpendForEachItem);
    if (spendPointsResponse.response === "success") {
      console.log("decremented user balance from: ", wallet, " by: ", amount * price + " for buying " + title);
      // then modify stock
      let itemMerchSizesFromDBParsed;
      const itemMerchSizesFromDB = await prisma.marketplace.findUnique({
        where: { title },
      });
      try {
        itemMerchSizesFromDBParsed = JSON.parse(itemMerchSizesFromDB.tickets_bought);
        let newStock = itemMerchSizesFromDBParsed[size].amount - amount;
        if (newStock < 0) {
          console.log("Refund user because stock is not enough!", wallet, newStock, amount);
          return {
            purchase_status: "warning",
            response: "Stock is not enough, you can't buy anymore! Contact support on Discord for refund if you already paid!",
          };
        }
        itemMerchSizesFromDBParsed[size].amount = newStock;
      } catch (error) {
        console.log("Error parsing tickets_bought from DB for item: ", title);
        console.log("Must refund user!");
        console.log(error);
      }
      const modifyStock = await prisma.marketplace.update({
        where: { title },
        data: {
          tickets_bought: JSON.stringify(itemMerchSizesFromDBParsed),
        },
      });
      //then add order to purchases, transaction hash to purchases_extra_details
      if (modifyStock) {
        await prisma.purchases.create({
          data: {
            type: itemMerchSizesFromDB.type,
            title: itemMerchSizesFromDB.title,
            amount: parseInt(amount),
            image: itemMerchSizesFromDB.image,
            date: new Date().getTime().toString(),
            price: itemMerchSizesFromDB.price,
            currency: itemMerchSizesFromDB.currency,
            wallet: wallet,
            purchases_extra_details: JSON.stringify({
              status: status,
              transactionHash: transactionHash,
              size: size,
              amount: amount,
              userFormData: JSON.stringify(userFormData),
            }),
          },
        });
        response[title + " " + size] = { item_status: "success" };
      } else {
        console.log("FATAL ERROR -- Burned points for user but failed to create order!");
        console.log(
          "ERROR REVERT THIS: decremented user balance from: ",
          wallet,
          " by: ",
          amount * itemMerchSizesFromDB.price + " for buying merch item " + title
        );
        console.log("Not adding to purchases table!");
      }
    } else {
      console.log("error on line 172 spendPointsResponse inside buyMerchItem!");
      console.log(spendPointsResponse);
      return { status: "error", error: spendPointsResponse, time: new Date().toString() };
    }
  }
  response.purchase_status = "success";
  return response;
}