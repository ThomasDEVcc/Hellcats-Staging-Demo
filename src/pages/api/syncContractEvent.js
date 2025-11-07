import prisma from "../../components/prisma";
const Moralis = require("moralis").default;
import getMetadataNumberForNftBasedOnCollection from "../../lib/getMetadataNumberForNftBasedOnCollection";
import burnPointsForWallet from "../../lib/burnPointsForWallet";

export default async function handle(req, res) {
  if (req.method === "GET") {
    res.status(500).json({ message: "GET request not allowed" });
  } else if (req.method === "POST") {
    let body = req.body;

    try {
      if (body?.nftTransfers?.length > 0) {
        console.log("Inside syncContractEvent, " + body.nftTransfers.length + " nftTransfers");
        //for each nft transfer call mintOrUpdateNFTbasedOnTransferFromAddress
        for (let i = 0; i < body.nftTransfers.length; i++) {
          console.log(body.nftTransfers[i].tokenId + " Hellcat transfer, status: " + body.confirmed);
          let collection;
          let nftTransfers = body.nftTransfers[i];


          if (nftTransfers.contract === "0x895a23EBB9dAE1ABd34eAAE2e11DB3eE6233071A".toLowerCase()) {
            //hellhounds
            collection = "hellhounds";
          } else if (nftTransfers.contract === "0x09421f533497331e1075fdca2a16E9cE3f52312B".toLowerCase()) {
            //helcats
            collection = "hellcats";
          }

          if (nftTransfers.from === "0x0000000000000000000000000000000000000000") {
            if(!body.confirmed) return res.status(200).json({ success: "Success" });
            await mintNFT(collection, nftTransfers.to, nftTransfers.tokenId);
          } else {
            await updateNFT(collection, nftTransfers.from, nftTransfers.to, nftTransfers.tokenId, body.confirmed);
          }
        }
        return res.status(200).json({ success: "Success" });
      } else if (body?.nftApprovals?.length > 0) {
        console.log("Error on syncContractEvent, might be nothing but please check!");
        console.log(body?.nftApprovals);
      }

      return res.status(200).json({ success: "Success" });
    } catch (error) {
      console.log(error);
    }
  }
}
function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function updateNFT(collection, from, to, token_id, confirmed) {
  from = from.toLowerCase();
  to = to.toLowerCase();
  let nft;
  try {
    let nftBasedOnTokenAndOwner;

    if (confirmed == true) {
      nftBasedOnTokenAndOwner = await prisma.nfts.findMany({
        where: {
          token_id: parseInt(token_id),
          collection: collection,
        },
      });
    } else {
      nftBasedOnTokenAndOwner = await prisma.nfts.findMany({
        where: {
          collection: collection,
          token_id: parseInt(token_id),
          wallet: from,
        },
      });
    }
    if (nftBasedOnTokenAndOwner[0]) {
      nft = nftBasedOnTokenAndOwner[0];
      console.log("Points reseting from " + nft?.points_balance + " to 0");
    } else {
      console.log("Error NFT " + token_id + " not found in database or wrong owner " + from);
      return;
    }

    const findNftToUpdate = await prisma.nfts.findMany({
      where: {
        token_id: parseInt(token_id),
        collection: collection,
      },
    });
    if (findNftToUpdate.length > 1) {
      await prisma.logs.create({
        data: {
          log_type: "error",
          log_message: `Error on updateNFT, NFT ${collection} ${token_id} duplicate ${from}`,
          log_data: {
            collection: collection,
            token_id: token_id,
            from: from,
            findNftToUpdate: findNftToUpdate,
          },
        },
      });
      throw new Error(`Error on updateNFT, NFT ${collection} ${token_id} duplicate ${from}`);
    } else {
      //find how many points nft had before resetting balance
      //increment points to burned table for user
      const nftBasedOnTokenAndOwner = await prisma.nfts.findMany({
        where: {
          collection: collection,
          token_id: parseInt(token_id),
        },
      });
      const nft = nftBasedOnTokenAndOwner[0];
      const update_nft = await prisma.nfts.updateMany({
        where: {
          token_id: parseInt(token_id),
          collection: collection,
        },
        data: {
          wallet: to,
          staked: false,
          date_staked: undefined,
          points_balance: 0,
          points_earned: 0,
          latest_change: new Date().getTime().toString(),
        },
      });
      if (update_nft) {
        const points_lost = nft?.points_balance;
        if(process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT !== "production") console.log(nft);
        const burnedPoints = await burnPointsForWallet(nft.wallet, points_lost, "NFT transfered", nft.collection, nft.token_id);
        if (burnedPoints) {
          console.log(`Updated NFT ${collection} ${token_id} from ${from} to ${to}, points reset`);
        } else {
          console.log(`Failed to burn points for transferring NFT ${nft.collection} ${nft.token_id}`);
        }
      } else {
        console.log(`Failed to update NFT ${nft.collection} ${token_id} from ${from} to ${to}`);
      }
    }
  } catch (error) {
    console.log("error on syncContractEvent");
    await prisma.logs.create({
      data: {
        log_type: "error",
        log_message: `Error on syncContractEvent`,
        log_data: {
          error,
        },
      },
    });
    console.log(error);
  }
}

async function getNftMetadata(collection, tokenId) {
  let address;
  if (collection === "hellcats") {
    address = "0x09421f533497331e1075fdca2a16E9cE3f52312B";
  } else if (collection === "hellhounds") {
    address = "0x895a23EBB9dAE1ABd34eAAE2e11DB3eE6233071A";
  }
  return await Moralis.EvmApi.nft.getNFTMetadata({
    address,
    chain: "0x89",
    tokenId,
  });
}
async function mintNFT(collection, tokenId) {
  await sleep(100 * 1000); //wait 100 seconds for moralis to get the metadata
  try {
    let full_response = await getNftMetadata(collection, tokenId);
    let data_response = full_response.data;
    let parsed_Metadata = JSON.parse(data_response.metadata);
    // console.log(`${data_response.name} token_id ${tokenId} metadata received, adding to database! Internal metadata name: ${parsed_Metadata.name}`);
    addToDatabase(collection, data_response, parsed_Metadata);
  } catch (error) {
    console.log("error on syncContractEvent mintNFT");
    console.log("token_id: ", tokenId);
    await prisma.logs.create({
      data: {
        log_type: "error",
        log_message: `Error on syncContractEvent mintNFT`,
        log_data: {
          error,
        },
      },
    });
    console.log(error);
  }
}

async function addToDatabase(collection, data_response, parsed_Metadata) {
  let nft_metadata_number = getMetadataNumberForNftBasedOnCollection(collection, parsed_Metadata);
  try {
    const nft = await prisma.nfts.create({
      data: {
        collection: collection,
        token_id: parseInt(data_response.token_id),
        name: parsed_Metadata.name,
        nft_metadata_number,
        latest_change: new Date().getTime().toString(),
        wallet: data_response.owner_of.toLowerCase(),
        date_staked: "",
        staked: false,
        points_balance: 0,
      },
    });
    if (nft) {
      console.log(`${collection} token_id ${data_response.token_id} added to database!`);
    }
  } catch (error) {
    console.log("Could not add NFT to database" + ` ${collection} token_id ${data_response.token_id}`);
    console.log(error);
  }
}
