import prisma from "@/components/prisma";
import sendNft from "@/lib/transferNFTserver";

async function sendNFT(swap: any) {
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("sending NFT");
  const chosenNft = swap.chosenNFT;
  //send the chosen nft to the user and mark the order as confirmed
  //send the chosen nft to the user
  //mark the order as confirmed
  if (swap.wallet.length != 42) throw new Error("invalid wallet address");
  const senderResponse = await sendNft(chosenNft, swap.wallet);
  if (senderResponse?.hash) {
    await prisma.swaps.update({
      where: {
        id: swap.id,
      },
      data: {
        swapHash: senderResponse.hash,
        swapFinished: true,
      },
    });
    if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("sending nft to user", swap);
  }

  //make a server side function to send an NFT using a private key
}

async function chooseNFT(swap: any) {
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("choosing NFT");
  //choose an NFT for the user
  //save in db as unconfirmed
  //send result to front-end
  //get all NFTs that the wallet from process.env owns using moralis
  //choose one at random, make sure it is not 'promised' to another user as in chosen but transfer not finished

  const chosenNFT = await fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/swapShop/choose`).then((res) => res.json());
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("chosenNFT", chosenNFT);

  await prisma.swaps.update({
    where: {
      id: swap.id,
    },
    data: {
      chosenNFT: parseInt(chosenNFT),
    },
  });
}

export async function checkOrder(body: any) {
  let wallet = body?.erc20Transfers[0]?.from || body.nftTransfers[0]?.from;
  let paymentHash = body?.erc20Transfers[0]?.transactionHash;
  let nftTransferHash = body?.nftTransfers[0]?.transactionHash;
  //if process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development"  console .log this is checkOrder, make sure code is working
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("This is checkOrder");

  //find all transactions made by this wallet that have both a payment or and transfer hash
  let swaps = await prisma.swaps.findMany({
    where: {
      wallet: wallet,
      swapFinished: false,
      paymentHash: paymentHash,
      nftTransferHash: nftTransferHash,
    },
    orderBy: {
      id: "asc",
    },
  });
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("swaps", swaps);
  //check if they have both a payment and nft transfer hash
  let swapsWithBoth = swaps.filter((swap: any) => swap.paymentHash && swap.nftTransferHash);
  if (swapsWithBoth.length > 0) {
    if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT == "development") console.log("swapsWithBoth length > 0");

    //check if both are confirmed
    let swap = swapsWithBoth[0];
    if (swap.paymentStatus && swap.nftReceivedStatus) {
      //send the chosen nft to the user and mark the order as confirmed
      await sendNFT(swap);
    }

    //check if either are unconfirmed
    if (!swap.paymentStatus || !swap.nftReceivedStatus) {
      //check if NFT isn't chosen
      if (swap.chosenNFT == null) {
        //choose an NFT for the user
        await chooseNFT(swap);
      } else {
        console.log("NFT already chosen");
      }
    }
  }
}
