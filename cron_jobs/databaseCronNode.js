var cron = require("node-cron");
const Moralis = require("moralis").default;
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const apiKey = process.env.MORALIS_API_KEY;
const hellcats_address = "0x09421f533497331e1075fdca2a16e9ce3f52312b";
const hellhounds_address = "0x895a23ebb9dae1abd34eaae2e11db3ee6233071a";
const chain = "0x89";
let nft_not_found_error_counter = 0,
  logs = false;
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

Moralis.start({
  apiKey,
});

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
if (process.argv[2] == "testing") {
  logs = true;
}

async function burnPointsForWallet(wallet, pointsToBurn, reason, collection, token_id) {
  if (reason?.length > 0) {
    await prisma.logs.create({
      data: {
        log_type: "burn",
        log_message: `burning ${pointsToBurn} points for ${wallet} because ${reason} from ${collection} ${token_id}`,
        log_data: {
          wallet: wallet,
          pointsToBurn: pointsToBurn,
          reason: reason,
          collection: collection,
          token_id: token_id,
        },
      },
    });
  } else {
    console.log("no reason given for burning points");
  }
  let burned = await prisma.burned.findUnique({
    where: {
      wallet: wallet,
    },
  });
  if (!burned) {
    await prisma.burned.create({
      data: {
        wallet: wallet,
        points_burned: pointsToBurn,
      },
    });
    return true;
  } else {
    await prisma.burned.update({
      where: {
        wallet: wallet,
      },
      data: {
        points_burned: burned.points_burned + pointsToBurn,
        latest_burn_date: new Date(),
      },
    });
    return true;
  }
}

async function addPointsToNFTs() {
  var startTime = performance.now();
  const stakedNFTs = await prisma.nfts.findMany({
    where: {
      staked: true,
    },
  });
  //get sum of points_balance for all nfts
  const nfts_points_balance = await prisma.nfts.aggregate({
    _sum: {
      points_balance: true,
    },
  });
  const sum_points_balance_predistribution = nfts_points_balance._sum.points_balance;
  if (sum_points_balance_predistribution > 2000000) {
    return false;
  }

  for (let i = 0; i < stakedNFTs.length; i++) {
    let points_cap = stakedNFTs[i].points_cap;
    let points_to_add = stakedNFTs[i].points_per_period;
    let points_balance = stakedNFTs[i].points_balance;
    if (points_balance == points_cap) continue;
    if (points_balance + points_to_add <= points_cap) {
      const updatedNFT = await prisma.nfts.update({
        where: {
          id: stakedNFTs[i].id,
        },
        data: {
          points_balance: { increment: points_to_add },
          points_earned: { increment: points_to_add },
        },
      });
      if (!updatedNFT) {
        let message = `ERROR: NFT ${stakedNFTs[i].name} couldn't update points! from ${stakedNFTs[i].points_balance} to ${
          stakedNFTs[i].points_balance + points_to_add
        } OWNER: ${updatedNFT.wallet}`;
        await prisma.logs.create({
          data: {
            log_type: "error",
            log_message: message,
            log_data: JSON.stringify({
              nft: stakedNFTs[i],
              points_to_add,
            }),
          },
        });
        console.log(message);
      }
    } else {
      //nft has reached points cap
      const updatedNFTToCap = await prisma.nfts.update({
        where: {
          id: stakedNFTs[i].id,
        },
        data: {
          points_balance: points_cap, //just in case the points_balance goes a bit over
        },
      });
      if (updatedNFTToCap) {
        console.log(`NFT ${stakedNFTs[i].name} has reached points cap!`);
      }
    }
  }

  const nfts_points_balance_postdistribution = await prisma.nfts.aggregate({
    _sum: {
      points_balance: true,
    },
  });
  const sum_points_balance_postdistribution = nfts_points_balance_postdistribution._sum.points_balance;
  const points_distributed_today = sum_points_balance_postdistribution - sum_points_balance_predistribution;

  await prisma.logs.create({
    data: {
      log_type: "points_distribution",
      log_message: `Points distribution done ${points_distributed_today} distributed! Sum of points before distribution: ${sum_points_balance_predistribution} Sum of points after distribution: ${sum_points_balance_postdistribution}`,
      log_data: JSON.stringify({
        sum_points_balance_predistribution,
        sum_points_balance_postdistribution,
        points_distributed_today,
        number_of_nfts_distributed_to: stakedNFTs.length,
        unique_wallets_number: stakedNFTs.map((nft) => nft.wallet).filter((value, index, self) => self.indexOf(value) === index).length,
      }),
    },
  });

  var endTime = performance.now();
  console.log(`Adding points to NFTs done! It took ${(endTime - startTime) / 1000} seconds`);
  return true;
}

const startHellsSmallRefresh = async () => {
  const hellcats_count = await prisma.nfts.findMany({
    where: { collection: "hellcats" },
  });
  const hellhounds_count = await prisma.nfts.findMany({
    where: { collection: "hellhounds" },
  });

  await getAllMetadataFromACollectionSequentially(hellcats_address, hellcats_count.length, 2500);
  await getAllMetadataFromACollectionSequentially(hellhounds_address, hellhounds_count.length, 5000);
  const timeNow = new Date();
  console.log("Adding new nfts to DB! " + timeNow.toString());
  return;
};

const startHellsRefresh = async () => {
  //perhaps this can be reworked in the future to call something like
  /// getAllMetadataFromACollectionSequentiallyForEachNFt
  // and get the contract address/token_id from the database & query the contract for the metadata
  //so I don't have to hardcode the contract addresses here
  await getAllMetadataFromACollectionSequentially(hellcats_address, 1, 2500);
  await getAllMetadataFromACollectionSequentially(hellhounds_address, 1, 5000);
  const timeNow = new Date();
  await sleep(1000);
  console.log("All collections refreshed and updated to database done! " + timeNow.toString());
  return;
};
async function getAllMetadataFromACollectionSequentially(address, start, end) {
  let sleepTime = 200;
  console.log(`${address} start: ${start} end: ${end}`);

  for (let i = start; i <= end; i++) {
    try {
      let full_response = await getNftMetadata(address, i);
      let data_response = full_response;
      if (data_response?.metadata === undefined) {
        console.log("data response is undefined, continuing");
        continue;
      }
      let parsed_Metadata = JSON.parse(data_response?.metadata);
      if (logs) console.log(`${data_response.name} token_id ${i} metadata received! Internal metadata name: ${parsed_Metadata.name}`);
      refreshDatabaseInfoForNFT(address, data_response, parsed_Metadata);
    } catch (error) {
      await sleep(3000);
      if (error.message === "Cannot read properties of null (reading 'data')") {
        let which_collection;
        address === hellcats_address ? (which_collection = "Hellcats") : (which_collection = "Hellhounds");

        console.log(`${which_collection} ${i} not found trying to refresh metadata...`);
        await refreshMetadataForNFT(address, i, "uri");
        if (nft_not_found_error_counter > 2) {
          console.log(`Too many errors, stop, no more new NFTs in ${which_collection} to add to database, try again later `);
          nft_not_found_error_counter = 0;
          return false;
        }
      } else if (error.message === "[C0006] Request failed, Too Many Requests(429): Rate limit exceeded.") {
        console.log("Rate limit exceeded inside getAllMetadataFromACollectionSequentially, try again later");
        await sleep(sleepTime);
        console.log(sleepTime);
        sleepTime += 1000;
        i--;
      } else {
        if (error.message === "Cannot read properties of null (reading 'name')") {
          //error on reading metadata, must refresh
          await sleep(sleepTime);
          await refreshMetadataForNFT(address, i, "uri");
          await sleep(sleepTime);
          await refreshMetadataForNFT(address, i, "metadata");
          console.log(sleepTime);
          await sleep(1000);
          sleepTime += 1000;
          i--;
        } else {
          console.log("unknown error");
          console.log(error.message);
        }
      }
    }
  }

  return true;
}

async function refreshMetadataForNFT(address, tokenId, flag) {
  let which_collection;
  address === hellcats_address ? (which_collection = "Hellcats") : (which_collection = "Hellhounds");
  await sleep(200);

  try {
    let response = await Moralis.EvmApi.nft.reSyncMetadata({
      address,
      chain,
      tokenId,
      flag,
      mode: "sync",
    });
    if (response.data.status) {
      console.log(`${which_collection} token_id ${tokenId} refreshed!`);
      // console.log(response.data);
      // console.log(flag);
    } else {
      console.log(response.data);
    }
  } catch (error) {
    if (error.message === "[C0006] Request failed, Not Found(404): Unknown error (no error info returned from API)") {
      console.log(`${which_collection} token_id ${tokenId} not minted yet!`);
      nft_not_found_error_counter++;
    } else if (error.message === "[C0006] Request failed, Too Many Requests(429): Rate limit exceeded.") {
      await sleep(3000);
      console.log("Rate limit exceeded inside refreshMetadataForNFT, try again later");
      refreshMetadataForNFT(address, tokenId, "uri");
    } else {
      console.log(error.message);
    }
  }
}

function getMetadataNumberForNftBasedOnCollection(which_collection, parsed_Metadata) {
  let nft_metadata_number = 0;

  if (parsed_Metadata === null) return;
  try {
    if (which_collection === "hellhounds") {
      try {
        nft_metadata_number = parsed_Metadata.image.split("/images/")[1].replace(".png", "");
      } catch (error) {
        nft_metadata_number = 7777;
      }
    }
    if (which_collection === "hellcats") {
      try {
        nft_metadata_number = parsed_Metadata.name.split("HellCat ")[1].replace("#", "");
      } catch (error) {
        nft_metadata_number = 8888;
      }
    }
  } catch (error) {
    console.log("Error on parsing metadata, the intermittent error on Moralis API, try again later " + new Date().toString());
    console.log("this is parsed metadata below");
    console.log(parsed_Metadata);
    console.log(error);
  }
  return nft_metadata_number;
}

async function refreshDatabaseInfoForNFT(address, data_response, parsed_Metadata) {
  let which_collection;
  address === hellcats_address ? (which_collection = "hellcats") : (which_collection = "hellhounds");
  let nft_metadata_number = getMetadataNumberForNftBasedOnCollection(which_collection, parsed_Metadata);
  if (parsed_Metadata === null) {
    console.log("parsed_Metadata is null, try again later");
    return;
  }
  try {
    const findNFT = await prisma.nfts.findMany({
      where: {
        collection: which_collection,
        token_id: parseInt(data_response.token_id),
      },
    });
    if (findNFT.length > 0) {
      if (logs) console.log("NFT already in database, updating...");
      updateNFTinDatabase(which_collection, data_response, parsed_Metadata);
      return;
    }
    let token_id = parseInt(data_response.token_id);
    const nft = await prisma.nfts.create({
      data: {
        collection: which_collection,
        token_id: token_id,
        name: parsed_Metadata.name,
        nft_metadata_number: parseInt(nft_metadata_number),
        latest_change: new Date().getTime().toString(),
        wallet: data_response.owner_of.toLowerCase(),
        nft_status: parsed_Metadata.name === "HellCat #" + token_id ? "revealed" : "not_revealed",
      },
    });
    if (nft) {
      console.log(`${parsed_Metadata.name} token_id ${data_response.token_id} added to database!`);
    }
  } catch (error) {
    console.log(error);
    if (error.code === "P2002") {
      updateNFTinDatabase(which_collection, data_response, parsed_Metadata);
    } else {
      console.log("Could not add NFT to database" + ` ${which_collection} token_id ${data_response.token_id}`);
      console.log(error);
    }
  }
}
async function updateNFTinDatabase(which_collection, data_response, parsed_Metadata) {
  let nft_metadata_number = getMetadataNumberForNftBasedOnCollection(which_collection, parsed_Metadata);
  if (logs) console.log("updating NFT in database...");
  try {
    const nftFindMany = await prisma.nfts.findMany({
      where: {
        collection: which_collection,
        token_id: parseInt(data_response.token_id),
      },
    });
    let nft = nftFindMany[0];

    const nft_wallet = nft?.wallet?.toLowerCase() || "0x000000000";
    const moralisOwner = data_response.owner_of.toLowerCase();
    if (logs) console.log("nft_wallet", nft_wallet);
    if (logs) console.log("moralisOwner", moralisOwner);
    if (logs) console.log("nft.name", nft.name);
    if (logs) console.log("parsed_Metadata.name", parsed_Metadata.name);
    if (nft_wallet !== moralisOwner || nft.name !== parsed_Metadata.name) {
      if (nft_wallet !== moralisOwner) {
        let from = nft_wallet;

        let token_id = parseInt(data_response.token_id);
        let to = data_response.owner_of.toLowerCase();
        const update_nft = await prisma.nfts.updateMany({
          where: {
            token_id: parseInt(token_id),
            collection: which_collection,
          },
          data: {
            wallet: to,
            staked: false,
            date_staked: undefined,
            points_balance: 0,
            points_earned: 0,
            latest_change: new Date().getTime().toString(),
            name: parsed_Metadata.name,
            nft_metadata_number: parseInt(nft_metadata_number),
          },
        });
        if (update_nft) {
          const points_lost = nft.points_balance;
          const burnedPoints = await burnPointsForWallet(nft.wallet, points_lost, "NFT transfered", nft.collection, nft.token_id);
          if (burnedPoints) {
            console.log(
              `${data_response.name} token_id ${data_response.token_id} points reset, unstaked and owner updated! Old owner: ${from} New owner: ${to}`
            );
          } else {
            console.log(`Error: Failed to burn points for transferring NFT ${nft.collection} ${nft.token_id}`);
          }
        } else {
          console.log(`Error: Failed to update NFT ${which_collection} ${token_id} from ${from} to ${to}`);
        }
      } else {
        console.log("Moralis owner is the same as the NFT owner, update just the name and metadata number");
        console.log("nft owner", nft_wallet)
        console.log("moralis owner", moralisOwner)
        const update_nft = await prisma.nfts.updateMany({
          where: {
            token_id: parseInt(data_response.token_id),
            collection: which_collection,
          },
          data: {
            name: parsed_Metadata.name,
            nft_metadata_number: parseInt(nft_metadata_number),
          },
        });
        if (update_nft) {
          console.log(`${data_response.name} token_id ${data_response.token_id} name and metadata number updated!`);
        }
      }
    } else {
      if (logs) console.log("NFT already up to date, no need to update");
    }
  } catch (error) {
    console.log("error on line 169\n");
    console.log("Could not update NFT in database" + ` ${which_collection} token_id ${data_response.token_id}\n`);
    console.log(error);
    // console.log(parsed_Metadata)
  }
}
async function getNftMetadata(address, tokenId) {
  if (logs) console.log("getting metadata for " + tokenId + " " + address);
  await sleep(100);
  const response = await Moralis.EvmApi.nft.getNFTMetadata({
    address,
    chain,
    tokenId,
  });
  let response_to_return;
  try {
    response_to_return = response.toJSON();
    // let urlToGetMetadataFrom = response_to_return.token_uri;
    // let metadataResponse = await fetch(urlToGetMetadataFrom);
    // let metadata = await metadataResponse.json();
    // response_to_return.metadata = JSON.stringify(metadata);
    return response_to_return;
  } catch (error) {
    console.log("Error on getNFTmetadata moralis is screwing up again ", tokenId, address);
    // console.log(error);
    return;
  }
}

async function checkListedNFTs() {
  async function handleIndividualNFTlisting(collection, token_id, listedStatus) {
    if (listedStatus) {
      token_id = parseInt(token_id);
      let nft = await prisma.nfts.findMany({
        where: { token_id, collection },
      });

      if (!nft[0].staked) return; //if not staked, do nothing
      let nftsToUpdate = await prisma.nfts.findMany({
        where: { token_id: nft[0].token_id, collection },
      });
      if (nftsToUpdate.length > 1) {
        console.log("FATAL ERROR!----more than one nft found with same token_id and collection");
        console.log(nftsToUpdate);
        return;
      }
      let update = await prisma.nfts.update({
        where: { id: nftsToUpdate[0].id },
        data: { staked: false, date_staked: "", points_balance: 0 },
      });

      if (update) {
        //find out how many points were lost after update to points_balanc
        let points_lost = nftsToUpdate[0].points_balance;
        if (points_lost === 0) return;
        const burnedPoints = await burnPointsForWallet(
          nftsToUpdate[0].wallet,
          points_lost,
          "NFT listed",
          collection,
          nftsToUpdate[0].token_id
        );
        if (burnedPoints) {
          console.log(`${collection} token_id ${token_id} points reset, unstaked!`);
        } else {
          console.log(`Failed to unstake for listing NFT ${collection} ${token_id}`);
        }
      } else {
        console.log(`Failed to update NFT ${collection} ${token_id}`);
      }
    }
  }

  // hellcats listed
  const hellcats_listed = await fetch("https://planet.oneplanetnft.cloud/hc/listed-nfts/" + hellcats_address, {
    headers: { "PLANET-API-KEY": "zLKZdA6MQUWXfDwE" },
  }).then((result) => {
    return result.json();
  });

  Object.keys(hellcats_listed).forEach((key) => {
    if (hellcats_listed[key].listed) {
      handleIndividualNFTlisting("hellcats", hellcats_listed[key].tokenId, hellcats_listed[key].listed);
    }
  });

  await sleep(2000);

  // hellcats listed
  const hellcats_listed_MAGIC_EDEN = await fetch("https://us-east1-nfts-376023.cloudfunctions.net/hc-listed-me-temp", {}).then((result) => {
    return result.json();
  });

  Object.keys(hellcats_listed_MAGIC_EDEN).forEach((key) => {
    if (hellcats_listed_MAGIC_EDEN[key].listed) {
      handleIndividualNFTlisting("hellcats", hellcats_listed_MAGIC_EDEN[key].tokenId, hellcats_listed_MAGIC_EDEN[key].listed);
      if (logs) console.log("Hellcat listed on magic eden", hellcats_listed_MAGIC_EDEN[key].tokenId);
    }
  });

  await sleep(2000);

  // hellhounds listed
  const hellhounds_listed = await fetch("https://planet.oneplanetnft.cloud/hc/listed-nfts/" + hellhounds_address, {
    headers: { "PLANET-API-KEY": "zLKZdA6MQUWXfDwE" },
  }).then((result) => {
    return result.json();
  });

  Object.keys(hellhounds_listed).forEach((key) => {
    if (hellhounds_listed[key].listed) {
      handleIndividualNFTlisting("hellhounds", hellhounds_listed[key].tokenId, hellhounds_listed[key].listed);
    }
  });

  return true;
}

async function midnightJob() {
  try {
    const checkListed = await checkListedNFTs();
    if (checkListed) {
      console.log("All NFTs are unstaked, starting midnight job");
    } else {
      console.log("Could not unstake all NFTs, try again later");
    }
  } catch (error) {
    console.log("Error checking listed nfts");
    console.log(error);
  }
  const addingPointsToNFTs = await addPointsToNFTs();

  if (!addingPointsToNFTs) {
    console.log("Midnight job FAILED ERROR!!!!!! points are not added to NFTs or users");
  } else {
    console.log("Midnight job done, added all points to NFTs and users " + new Date().toString());
  }
}

cron.schedule("0 0 * * *", async () => {
  console.log("running a task every midnight");

  midnightJob().catch((error) => {
    console.log("error on midnight job");
    console.log(error);
  });
});

cron.schedule("0 12 * * *", () => {
  console.log("running a task every midday");
  startHellsRefresh();
});

cron.schedule("30 */4 * * *", () => {
  console.log("running a task every 4 hours");
  startHellsSmallRefresh();
});

console.log("databaseCronNode.js V2023 has started! moralis pro plan  ");

console.log("moralis api key", process.env.MORALIS_API_KEY);

startHellsRefresh();