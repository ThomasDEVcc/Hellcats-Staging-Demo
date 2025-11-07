import prisma from "../../components/prisma";
import { verifyWalletAuth } from "../../lib/verifyWalletAuth";

export default async function handle(req, res) {
  if (req.method === "GET") {
    res.status(201).send("GET");
  } else if (req.method === "POST") {
    try {
      let wallet = req.body.wallet.toLowerCase();
      let nfts = req.body.nft;

      // Verify wallet authentication (handles both demo and real wallets)
      const authResult = await verifyWalletAuth(wallet, req, res);

      // if (!authResult.verified) {
      //   console.log("Wallet authentication failed on stakeNFTs.js");
      //   return res.status(500).json("Error");
      // }

      if (wallet.length == 42) {
        let data = await stakeNFTs(wallet, nfts);
        if (data?.length == 0) {
          return res.status(200).json("Empty");
        } else {
          return res.status(200).json(data);
        }
      } else {
        return res.status(500).json("Error");
      }
    } catch (error) {
      console.log("Error on stakeNFTs.js");
      console.log(req.body)
      console.log(error);
      return res.status(500).json("Error");
    }
  }

  async function stakeIndividualNFT(name, wallet) {
    let nft;
    try {
      nft = await prisma.nfts.findMany({
        where: { name },
      });
    } catch (error) {
      console.log("Error on staking NFTS ", name, wallet);
      console.log(error);
    }
    if (nft[0]?.nft_status != "revealed" && nft[0]?.nft_status != "upgraded") {
      return "NFT not revealed yet";
    }
    if (nft[0]?.staked == true) {
      return "Already Staked";
    } else {
      //update first nft with the name and wallet
      let NftToUpdate = await prisma.nfts.findMany({
        where: { name, wallet },
      });
      //check we only have one
      if (NftToUpdate.length > 1) {
        console.log("Error on staking NFTS ", name, wallet);
        console.log("More than one NFT with the same name and wallet");
        return "Can't stake yet! Possibly unrevealed NFTs";
      }
      let unixTimestamp = Math.round(new Date().getTime() / 1000);
      let update = await prisma.nfts.update({
        where: { id: NftToUpdate[0].id },
        data: { staked: true, date_staked: new Date(), latest_change: unixTimestamp.toString(), },
      });

      if (update) {
        return "Staked";
      } else {
        return "Error";
      }
    }
  }

  async function stakeNFTs(wallet, nfts) {
    if (nfts === undefined) {
      //must stake all users NFTs based on wallet
      try {
        let nfts = await prisma.nfts.findMany({
          where: { wallet, staked: false },
        });

        Object.keys(nfts).forEach((key) => {
          stakeIndividualNFT(nfts[key].name, wallet);
        });
        return "Staked all users NFTs " + wallet;
      } catch (error) {
        console.log("Error on staking all users NFTs " + wallet);
        console.log(error);
        return "Error";
      }
    } else {
      //we have only one NFT

      let stake_response = await stakeIndividualNFT(nfts, wallet);
      if (stake_response == "Staked") {
        return `Staked NFT nr. ${nfts} `;
      }
      if (stake_response == "Already Staked") {
        return `NFT nr. ${nfts}  collection is already staked`;
      }
    }
  }
}