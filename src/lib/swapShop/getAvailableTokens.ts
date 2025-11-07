import Moralis from "moralis";
import prisma from "@/components/prisma";
if (!Moralis.Core.isStarted) {
  Moralis.start({ apiKey: process.env.MORALIS_API_KEY });
}
const HellCatsAddress = "0x09421f533497331e1075fdca2a16e9ce3f52312b";

export default async function getAvailableTokens() {
    const allTokens = await Moralis.EvmApi.nft.getWalletNFTs({
      chain: "0x89",
      format: "decimal",
      tokenAddresses: [HellCatsAddress],
      mediaItems: false,
      address: process.env.NEXT_PUBLIC_SWAP_WALLET_PUBLIC_KEY || "0x0d03D54F99518d22620c298f5688Db7bc48d45B0",
    });
  
    //make an array of the token_ids only
    const allTokensInSwapWallet = allTokens.result.map((token: any) => parseInt(token.tokenId));
    const promisedNfts = await prisma.swaps.findMany({
      where: {
        swapFinished: false,
      },
      select: {
        chosenNFT: true,
      },
    });
    const promisedNftsIds = promisedNfts.map((nft: any) => nft.chosenNFT);
    const availableNfts = allTokensInSwapWallet.filter((tokenId) => !promisedNftsIds.includes(tokenId));

    return availableNfts;
  }
  