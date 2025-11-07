import { NextApiRequest, NextApiResponse } from "next/types";
import prisma from "@/components/prisma";
import { checkOrder } from "@/lib/swapShop/checkOrder";

const USDCprice = 25 * 10 ** 6;
const HellCatsAddress = "0x09421f533497331e1075fdca2a16e9ce3f52312b";

export default async function handle(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    res.status(500).json({ message: "GET request not allowed" });
  } else if (req.method === "POST") {
    let body = req.body;
    try {
      const wallet = body?.erc20Transfers[0]?.from || body.nftTransfers[0]?.from;
      console.log("this is wallet from swap payment handler", wallet);
      if (wallet?.toLowerCase() == process.env.NEXT_PUBLIC_SWAP_WALLET_PUBLIC_KEY?.toLowerCase()) return res.status(200).json({ success: "Success" });

      if (body?.nftTransfers[0]?.contract == HellCatsAddress) {
        await handleNFTtransfer(body);
      }

      if (body?.erc20Transfers[0]?.contract == "0x2791bca1f2de4661ed88a30c99a7a9449aa84174") {
        await handleUSDCtransfer(body);
      }
      //check if we have both unconfirmed payment &  unconfirmed NFT transfer
      //check if we have both confirmed payment & confirmed NFT transfer

      await checkOrder(body);

      return res.status(200).json({ success: "Success" });
    } catch (error) {
      console.log("error on swapshop handler", error);
    }
  }
}

async function handleUSDCtransfer(body: any) {
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("erc20 transfer received", body.confirmed);
  let wallet = body.erc20Transfers[0].from;
  let paymentHash = body.erc20Transfers[0].transactionHash;
  let amount = parseInt(body.erc20Transfers[0].value);
  if (amount < USDCprice && process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT != "development") {
    console.log("wrong amount of USDC sent", amount);
    return;
  }

  if (body.confirmed) {
    //update the order for this wallet
    await confirmedPayment(wallet, paymentHash);
  } else {
    //create a new order for this wallet
    await unconfirmedPayment(wallet, paymentHash);
  }
}

async function handleNFTtransfer(body: any) {
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("NFT transfer received", body.confirmed);
  let wallet = body.nftTransfers[0].from;
  let nftTransferHash = body.nftTransfers[0].transactionHash;
  let nftReceived = parseInt(body.nftTransfers[0].tokenId);

  if (body.confirmed) {
    //update the order for this wallet
    await confirmedNFTtransfer(wallet, nftTransferHash, nftReceived);
  } else {
    //create a new order for this wallet
    await unconfirmedNFTtransfer(wallet, nftTransferHash, nftReceived);
  }
}

async function unconfirmedNFTtransfer(wallet: string, nftTransferHash: string, nftReceived: number) {
  //check if wallet already has an order, if they do, add this payment to it
  let swaps = await prisma.swaps.findMany({
    where: {
      wallet: wallet,
      swapFinished: false,
      nftTransferHash: null,
    },
    orderBy: {
      id: "asc",
    },
  });
  if (swaps.length > 0) {
    //add this payment to the oldest order
    let swap = swaps[0];
    await prisma.swaps.update({
      where: {
        id: swap.id,
      },
      data: {
        nftTransferHash: nftTransferHash,
        nftReceived: nftReceived,
        nftReceivedStatus: false,
      },
    });
  } else {
    //create a new order
    await prisma.swaps.create({
      data: {
        wallet: wallet,
        nftTransferHash: nftTransferHash,
        nftReceived: nftReceived,
        nftReceivedStatus: false,
      },
    });
  }
}
async function confirmedNFTtransfer(wallet: string, nftTransferHash: string, nftReceived: number) {
  //find all orders from wallet
  let swaps = await prisma.swaps.findMany({
    where: {
      wallet: wallet,
      swapFinished: false,
      nftTransferHash: nftTransferHash,
      nftReceived: nftReceived,
    },
    orderBy: {
      id: "asc",
    },
  });

  if (swaps.length == 0) {
    console.log("no swaps found for this nft transfer", wallet, nftTransferHash, nftReceived);
    return;
  }

  //confirm the oldest order
  let swap = swaps[0];
  await prisma.swaps.update({
    where: {
      id: swap.id,
    },
    data: {
      nftReceivedStatus: true,
    },
  });
}

async function unconfirmedPayment(wallet: string, paymentHash: string) {
  //check if wallet already has an order, if they do, add this payment to it
  let swaps = await prisma.swaps.findMany({
    where: {
      wallet: wallet,
      swapFinished: false,
      paymentHash: null,
    },
    orderBy: {
      id: "asc",
    },
  });
  if (swaps.length > 0) {
    //add this payment to the order
    await prisma.swaps.update({
      where: {
        id: swaps[0].id,
      },
      data: {
        paymentHash: paymentHash,
      },
    });
    return;
  } else {
    //create a new order
    await prisma.swaps.create({
      data: {
        wallet: wallet,
        paymentHash: paymentHash,
        paymentStatus: false,
      },
    });
  }
}
async function confirmedPayment(wallet: string, paymentHash: string) {
  //find all orders from wallet
  let swaps = await prisma.swaps.findMany({
    where: {
      wallet: wallet,
      swapFinished: false,
      paymentHash: paymentHash,
    },
    orderBy: {
      id: "asc",
    },
  });

  if (swaps.length == 0) {
    console.log("no swaps found for this payment", wallet, paymentHash);
    return;
  }

  //confirm the oldest order
  let swap = swaps[0];
  await prisma.swaps.update({
    where: {
      id: swap.id,
    },
    data: {
      paymentStatus: true,
    },
  });
}

///all possible cases
///we get an unconfirmed usdc payment
///we get a confirmed usdc payment
///we get an unconfirmed nft transfer
///we get a confirmed nft transfer
//in each case we need to check if the wallet has an order, if they do, add this transaction to it
//if they dont, create a new order
//if they have multiple orders, add it to the oldest unconfirmed order
//every time we get a transaction, check if we have both a confirmed usdc payment and a confirmed nft transfer, if we do, send the chosen nft & mark swapFinished
//if we have both but one or both are unconfirmed, do chose the NFT and tell front-end to wait for confirmation
