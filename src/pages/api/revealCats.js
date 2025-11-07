import prisma from "../../components/prisma";
import { verifyWalletAuth } from "../../lib/verifyWalletAuth";
import fs from "fs";
import { refreshMetadataForToken } from "../../lib/refreshMetadataForToken";
import { callUpgradeBot } from "../../lib/callUpgradeBot";

// check if wallet is owner of the NFT
// if yes, delete the unrevealed metadata
// move the new images + metadata to the public folder
// set nft status as revealed && trigger oneplanet API to update metadata
// let user know everthing is okay

export default async function handle(req, res) {
  let array_to_return = [];
  if (req.method === "GET") {
    return res.status(500).json("Not allowed");
  } else if (req.method === "POST") {
    //get the catsToRevealArray from the request body
    const { catsToRevealArray, wallet } = req.body;

    // Verify wallet authentication (handles both demo and real wallets)
    const authResult = await verifyWalletAuth(wallet, req, res);

    if (!authResult.verified) {
      console.log("Wallet authentication failed on revealCats.js");
      return res.status(500).json("Error");
    }
    //change metadata & image for each cat, actually copy files to public folder
    for (let catToReveal of catsToRevealArray) {
      //check if wallet is owner of the NFT
      const nft = await prisma.nfts.findMany({
        where: {
          wallet: wallet,
          token_id: catToReveal.token_id,
          collection: "hellcats",
          nft_status: "not_revealed",
        },
      });
      if (nft.length > 0) {
        const response_for_cat_reveal = await revealCat(catToReveal.token_id);
        array_to_return.push(response_for_cat_reveal);
      } else {
        console.log("2 not cat found to reveal, perhaps already revealed or wrong wallet!", catToReveal.token_id);
        console.log(nft);
      }
    }

    return res.status(201).json(array_to_return);
  }
}

async function revealCat(token_id) {
  let points_per_period = 9; //for normal cats, for uniques change it
  let points_cap = 999; //for normal cats, for uniques change it
  let unique_cats = [73, 123, 383, 509, 518, 546, 549, 569, 608, 1441, 1634, 1733]; //remove 2241
  if (unique_cats.includes(token_id)) {
    points_per_period = 12;
    points_cap = 1332;
  }

  //move appropriate image & metadata from process.env.upgraded_cats_folder to process.env.hellcats_live_folder
  //set nft status as revealed && trigger oneplanet API to update metadata
  //let user know everthing is okay & send their new cat image & metadata to frontend to show slider
  const pre_reveal_metadata = fs.readFileSync(process.env.hellcats_live_folder + token_id, "utf8");
  try {
    //check if metadata is already revealed
    let parsedMetadata = JSON.parse(pre_reveal_metadata);
    if (parsedMetadata.name.includes("hellcats")) {
      return false;
    }
    //copy image
    fs.copyFileSync(`${process.env.upgraded_cats_folder}images/${token_id}.webp`, `${process.env.hellcats_live_folder}images/${token_id}.webp`);
    //copy metadata
    fs.copyFileSync(`${process.env.upgraded_cats_folder}${token_id}`, `${process.env.hellcats_live_folder}${token_id}`);
    //set nft status as revealed
    //change name, points_per_period, cap, etc
    const update_nft_status = await prisma.nfts.updateMany({
      where: {
        token_id: token_id,
        collection: "hellcats",
        nft_status: "not_revealed",
      },
      data: {
        nft_status: "upgraded",
        name: "HellCat #" + token_id,
        nft_metadata_number: token_id,
        latest_change: new Date(),
        points_cap: points_cap,
        points_per_period: points_per_period,
      },
    });
    if (update_nft_status) {
      console.log("updated nft status to revealed for token_id", token_id);
    } else {
      console.log("FATAL ERROR - could not update nft status to revealed for token_id", token_id);
    }
  } catch (error) {
    console.log(error);
  }
  let new_metadata = fs.readFileSync(process.env.hellcats_live_folder + token_id, "utf8");
  refreshMetadataForToken(token_id);
  callUpgradeBot(token_id);
  return { status: "upgraded", token_id, new_metadata }; //return the metadata to frontend to show slider
}