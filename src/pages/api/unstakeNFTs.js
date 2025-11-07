import prisma from "../../components/prisma";
import { verifyWalletAuth } from "../../lib/verifyWalletAuth";
import burnPointsForWallet from "../../lib/burnPointsForWallet";

export default async function handle(req, res) {
  if (req.method === "GET") {
    res.status(201).send("GET");
  } else if (req.method === "POST") {
    try {
      let wallet = req.body.wallet.toLowerCase();
      let nft = req.body.nft;

      // Verify wallet authentication (handles both demo and real wallets)
      const authResult = await verifyWalletAuth(wallet, req, res);

      // if (!authResult.verified) {
      //   console.log("Wallet authentication failed on unstakeNFTs.js");
      //   return res.status(500).json("Error");
      // }

      if (wallet.length == 42) {
        let data = await unstakeNFTs(wallet, nft);
        if (data?.length == 0) {
          return res.status(200).json("Empty");
        } else {
          return res.status(200).json(data);
        }
      } else {
        return res.status(500).json("Error");
      }
    } catch (error) {
      console.log(error);
      return res.status(500).json("Error");
    }
  }

  async function unstakeIndividualNFT(wallet, name) {
    let nft;
    try {
      nft = await prisma.nfts.findMany({
        where: { name },
      });
    } catch (error) {
      console.log("Error on staking NFTS ", name, wallet);
      console.log(error);
    }
    if (nft[0]?.staked == false) {
      console.log("already unstaked");
      return "Already Unstaked";
    } else {
      //update first nft with the name and wallet
      let NftToUpdate = await prisma.nfts.findMany({
        where: { name, wallet },
      });
      //check we only have one
      if (NftToUpdate.length > 1) {
        console.log("Error on unstaking NFTS ", name, wallet);
        console.log("More than one NFT with the same name and wallet");
        return "Can't unstake yet! Possibly unrevealed NFTs";
      }
      let unixTimestamp = Math.round(new Date().getTime() / 1000);
      let update = await prisma.nfts.update({
        where: { id: NftToUpdate[0].id },
        data: { staked: false, date_staked: null, points_balance: 0, latest_change: unixTimestamp.toString() },
      });

      if (update) {
        let pointsToBurn = nft[0].points_balance;
        await burnPointsForWallet(wallet, pointsToBurn, "unstake", nft[0].collection, nft[0].token_id);
        return "Unstaked";
      } else {
        return "Error";
      }
    }
  }

  async function unstakeNFTs(wallet, nfts) {
    if (nfts === undefined) {
      //must unstake all users NFTs based on wallet
      console.log("Unstaking all NFTs for wallet: " + wallet);
      try {
        let nfts = await prisma.nfts.findMany({
          where: { wallet, staked: true },
        });

        Object.keys(nfts).forEach((key) => {
          let nft_name = nfts[key].name;
          unstakeIndividualNFT(wallet, nft_name);
        });
        return "Unstaked all users NFTs " + wallet;
      } catch (error) {
        console.log(error);
        return "Error";
      }
    } else {
      //we have only one NFT
      return await unstakeIndividualNFT(wallet, nfts);
    }
  }
}