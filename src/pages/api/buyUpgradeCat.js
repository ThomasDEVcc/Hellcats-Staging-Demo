import prisma from "../../components/prisma";
import { verifyWalletAuth } from "../../lib/verifyWalletAuth";
import fs from "fs";
import { refreshMetadataForToken } from "../../lib/refreshMetadataForToken";
// - payment, ask user to wait till confirmation, then when confirmed on front-end ask backend to confirm payment, trigger upgrade then inform user, remove them from cats to upgrade area & show popups

// - after payment confirmation on the backend & upgrade triggered, (check if owner) update nft_status in database to "not_revealed", change name, unstake, etc basically reset.
//  replace metadata on server with unrevealed & trigger oneplanet refresh,

//  - add logs to backend from the libs await file while the transaction is pending, when confirmed send again

export default async function handle(req, res) {
  if (req.method === "POST") {
    try {
      const { upgradeCatsArray, hash } = req.body;
      console.log("upgradeCatsArray", upgradeCatsArray);
      console.log("hash", hash);
      let wallet = req.body.wallet.toLowerCase();

      // Verify wallet authentication (handles both demo and real wallets)
      const authResult = await verifyWalletAuth(wallet, req, res);

      if (!authResult.verified) {
        console.log("Wallet authentication failed on buyUpgradeCat.js");
        return res.status(500).json("Error");
      }
      let array_to_return = [];
      //use hash to add order to db
      for (let catToUpgrade of upgradeCatsArray) {
        //check if wallet is owner of the NFT
        const nft = await prisma.nfts.findMany({
          where: {
            wallet: wallet,
            token_id: catToUpgrade.token_id,
            collection: "hellcats",
            nft_status: "revealed",
          },
        });
        if (nft.length > 0) {
          const response_for_cat_upgrade = await upgradeCatToUnrevealed(catToUpgrade.token_id, hash);
          array_to_return.push(response_for_cat_upgrade);
        } else {
          console.log("1 not cat found to upgrade, perhaps already upgraded or wrong wallet!", catToUpgrade.token_id);
          console.log(nft);
        }
      }

      return res.status(201).json(array_to_return);
    } catch (error) {
      console.log("Error on buyUpgradeCat.js");
      console.log(error);
      res.status(500).json({ error: "Error" });
    }
  }
}

async function upgradeCatToUnrevealed(token_id, hash) {
  if (!token_id) return console.log("no token_id provided to upgradeCatToUnrevealed function");
  let points_per_period = 0; //for normal cats, for uniques change it
  let points_cap = 0; //for normal cats, for uniques change it

  //move appropriate image & metadata from process.env.upgraded_cats_folder to process.env.hellcats_live_folder
  //set nft status as revealed && trigger oneplanet API to update metadata
  //let user know everthing is okay & send their new cat image & metadata to frontend to show slider
  const post_upgrade_metadata = {
    name: "Unrevealed Troublemaker",
    description: "The HellCats are a group of 2,500 troublemakers randomly generated on the Polygon Blockchain!",
    image: "https://hellcatsnft.com/nft-assets/hellcats/images/unrevealed_troublemaker.webp",
    attributes: [
      {
        trait_type: "Unrevealed",
        value: "Upgraded",
      },
    ],
  };
  try {
    //overwrite file from live_folder with new metadata
    fs.writeFileSync(`${process.env.hellcats_live_folder}${token_id}`, JSON.stringify(post_upgrade_metadata));
  } catch (error) {
    console.log("Error moving file from upgraded_cats_folder to hellcats_live_folder", error);
  }
  try {
    //set nft status as revealed
    //change name, points_per_period, cap, etc
    const update_nft_status = await prisma.nfts.updateMany({
      where: {
        token_id: token_id,
        collection: "hellcats",
        nft_status: "revealed",
      },
      data: {
        nft_status: "not_revealed",
        name: "Unrevealed Troublemaker",
        latest_change: new Date(),
        points_cap: points_cap,
        points_per_period: points_per_period,
      },
    });
    if (update_nft_status) {
      console.log("Updated nft status to not_revealed for token_id", token_id, hash.transactionHash);
    } else {
      console.log("FATAL ERROR - could not update nft status to not_revealed for token_id", token_id);
    }
  } catch (error) {
    console.log(error);
  }
  refreshMetadataForToken(token_id);
  return { status: "upgraded", token_id, post_upgrade_metadata }; //return the metadata to frontend to show slider
}