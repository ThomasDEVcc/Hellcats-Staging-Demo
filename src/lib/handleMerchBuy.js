// import TransferUSDC from "./transferUSDC";
import { Notify } from "notiflix/build/notiflix-notify-aio";
 
export default async function handleMerchBuy(userFormData, cart, wallet) {
  const merchItemQuantity = cart.reduce((accumulator, item) => accumulator + item.product.itemQuantity, 0);
  let usdcAmount = 55;
  const howManyItemsCanUserBuy = process.env.NEXT_PUBLIC_HOW_MANY_ITEMS_USER_CAN_BUY;
  if (userFormData.region === "asia") {
    usdcAmount = 55;
  } else if (userFormData.region === "europe") {
    usdcAmount = 40;
  } else if (userFormData.region === "america") {
    usdcAmount = 20;
  }

  //fetch count from getUsersMerchPurchasesCount   api make sure users can't buy more than 2 items
  await fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/getUsersMerchPurchasesAmount", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      wallet: wallet,
    }),
  })
    .then((response) => response.json())
    .then((response) => {
      let merchQuantity = parseInt(merchItemQuantity);
      if (response.response >= howManyItemsCanUserBuy || response.response + merchQuantity > howManyItemsCanUserBuy) {
        if (response.response == howManyItemsCanUserBuy) {
          Notify.warning(`You have already bought ${response.response} items, you can't buy anymore!`);
        } else if (response.response + merchQuantity > howManyItemsCanUserBuy) {
          let howManyItemsCanUserStillBuy = howManyItemsCanUserBuy - response.response;
          if (howManyItemsCanUserStillBuy > 0) {
            Notify.warning(
              `You have already bought ${response.response} items, you can only buy ${
                howManyItemsCanUserBuy - response.response
              } more, please modify amount!`
            );
          } else {
            Notify.warning(`You have already bought ${response.response} items, you can't buy anymore!`);
          }
        }
        throw new Error(`You already bought ${howManyItemsCanUserBuy} items, you can't buy anymore!`);
      }
    });

  //fetch stocks from getStocksForMerchItem api make sure there are enough items in stock
  await fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/getStocksForMerchItem", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      cart,
    }),
  })
    .then((response) => response.json())
    .then((response) => {
      if (Object.keys(response.response).length > 0) {
        let responseString = "";
        Object.keys(response.response).forEach((key) => {
          responseString += response.response[key] + "\n";
        });
        responseString += "Please modify your cart!";
        Notify.warning(responseString);
        throw new Error("Not enough items in stock!");
      }
    });
  // let result = await TransferUSDC(usdcAmount);
  const result = ""

  if (result?.status === "mined") {
    // send unconfirmed order to API
    const sentPendingTransaction = await fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/buyMerchItems", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userFormData: { ...userFormData },
        cart,
        transaction: result?.nftTx,
        status: "pending",
      }),
    });
    let response = await sentPendingTransaction.json();
    let finalUserFriendlyResponse = handleResponse(response);
    fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/waitTransaction", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        transactionHash: result?.nftTx?.hash,
        cart: cart,
        userFormData: { ...userFormData },
      }),
    });
    //send result to api and wait it on server side
    return finalUserFriendlyResponse;
  } else {
    Notify.warning(result);
  }

  function handleResponse(response) {
    if (response?.status === "succes") {
      console.log("Payment sending!");
      return "succes";
    } else if (response?.status === "warning") {
      console.log("Warning, something is wrong!");
      console.log(response);
      return "warning";
    } else {
      console.log(response);
      Notify.failure("Error, please contact support on discord! ");
      Notify.failure(response?.response);
    }
  }
}
