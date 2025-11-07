import { NextApiRequest, NextApiResponse } from "next/types";
//import a json file to use its data
import weights from "@/lib/swapShop/weights.json";
import getAvailableTokens from "@/lib/swapShop/getAvailableTokens";
import Chance from "chance";
const chance = new Chance();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const availableNfts = await getAvailableTokens();

  //find the weight for each nft inside availableNfts, create a new array with the weights inside
  const availableNftsWeights = availableNfts.map((nft) => {
    const nftWeight = weights.find((weight) => weight.id == nft.toString())!;
    if (!nftWeight) {
      const randomWeight = chance.integer({ min: 1, max: 2500 });
      return { id: nft.toString(), weight: randomWeight.toString() };
    }
    return nftWeight;
  });

  //split the availableNftsWeights array into two arrays, one with the weights and one with the ids
  const availableNftsWeightsIds = availableNftsWeights.map((nft) => nft.id);
  const availableNftsWeightsWeights = availableNftsWeights.map((nft) => parseInt(nft.weight));
  const chosenNft = chance.weighted(availableNftsWeightsIds, availableNftsWeightsWeights);

  res.status(200).json(chosenNft);
}
