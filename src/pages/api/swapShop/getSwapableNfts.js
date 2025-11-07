// import prisma from "@/components/prisma";
import Moralis from "moralis";
if (!Moralis.Core.isStarted) {
  Moralis.start({ apiKey: process.env.MORALIS_API_KEY });
}

export default async function handler(req, res) {
  let response = await getSwapableNfts();
  res.status(200).json(response);
}

async function getSwapableNfts() {
  try {
    const swapWalletNfts = await getHellcatsForWallet();
    //make an array from the response
    const swapWalletNftsArray = swapWalletNfts.map((nft) => {
      return { id: nft.tokenId, name: nft.metadata.name, image: nft.metadata.image, token_id: nft.tokenId };
    });

    //get all the 'promised' nfts from the db, those where swapFinished is false and chosenNFT is a number
    // const dbNfts = await prisma.swaps.findMany({
    //   where: {
    //     swapFinished: false,
    //     chosenNFT: {
    //       not: null,
    //     },
    //   },
    //   select: {
    //     chosenNFT: true,
    //   },
    // });
    // const dbNftsArray = dbNfts.map((nft) => {
    //   return parseInt(nft.chosenNFT);
    // });

    //create a const that contains the that are in the wallet but not in the db
    // the arrays are different, one contains numbers and the other strings
    const swapableNfts = swapWalletNftsArray.filter(() => {
      // return !dbNftsArray.includes(parseInt(nft.id));
      return true;
    });
    //replace the id with its index in the array, make sure it is a number
    swapableNfts.forEach((nft) => {
      nft.id = swapWalletNftsArray.indexOf(nft)+1;
    });


    return swapableNfts;
  } catch (e) {
    console.error("error on getSwapableNfts", e);
  }
}

async function getHellcatsForWallet(wallet = process.env.NEXT_PUBLIC_SWAP_WALLET_PUBLIC_KEY) {
  try {
    const response = await Moralis.EvmApi.nft.getWalletNFTs({
      chain: "0x89",
      format: "decimal",
      limit: 100,
      tokenAddresses: ["0x09421f533497331e1075fdca2a16E9cE3f52312B"],
      mediaItems: false,
      address: wallet,
    });
    return response.result;
  } catch (e) {
    console.error(e);
  }
}
