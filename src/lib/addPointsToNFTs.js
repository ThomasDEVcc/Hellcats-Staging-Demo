import prisma from "../components/prisma";

export async function addSpecialPointsToNFTs(wallet, pointsToAdd) {
  const stakedNFTs = await prisma.nfts.findMany({
    where: {
      wallet: wallet.toLowerCase(),
    },
    orderBy: {
      points_balance: "asc",
    },
  });
  let pointsToAddWhile = pointsToAdd;
  let loop_counter = 0;

  try {
    while (pointsToAddWhile > 0) {
      if (!stakedNFTs[loop_counter]) loop_counter = 0;

      const updatedNFT = await prisma.nfts.update({
        where: {
          id: stakedNFTs[loop_counter].id,
        },
        data: {
          special_points_balance: { increment: 1 },
        },
      });
      loop_counter++;
      if (updatedNFT) {
        pointsToAddWhile--;
      }
      if (!updatedNFT) {
        let message = `ERROR: NFT ${stakedNFTs[loop_counter].name} couldn't update points! from ${
          stakedNFTs[loop_counter].special_points_balance
        } to ${stakedNFTs[loop_counter].special_points_balance + pointsToAdd} OWNER: ${updatedNFT.wallet}`;
        await prisma.logs.create({
          data: {
            log_type: "error",
            log_message: message,
            log_data: JSON.stringify({
              nft: stakedNFTs[loop_counter],
              pointsToAdd,
            }),
          },
        });
        console.log(message);
      }
    }
  } catch (error) {
    if(error.message.includes('Cannot read properties of undefined')){
        return false;
    }
    console.log("Error while adding special points to NFTs: ", error.message);
  }
  await prisma.logs.create({
    data: {
      log_type: "admin_special_points_distribution",
      log_message: `Special points to user ${wallet} distribution done, ${pointsToAdd} distributed!`,
      log_data: JSON.stringify({
        number_of_nfts_trying_to_distribute_to: stakedNFTs.length,
        pointsToAdd,
        wallet,
      }),
    },
  });

  return true;
}

export async function addNormalPointsToNFTs(wallet, pointsToAdd) {

  let stakedNFTs = await prisma.nfts.findMany({
    where: {
      wallet: wallet.toLowerCase(),
    },
    orderBy: {
      points_balance: "asc",
    },
  });
  let pointsToAddWhile = pointsToAdd;
  let loop_counter = 0;

  try {
    while (pointsToAddWhile > 0) {
      if (!stakedNFTs[loop_counter]) loop_counter = 0;

      const updatedNFT = await prisma.nfts.update({
        where: {
          id: stakedNFTs[loop_counter].id,
        },
        data: {
          points_balance: { increment: 1 },
        },
      });
      loop_counter++;
      if (updatedNFT) {
        pointsToAddWhile--;
      }
      if (!updatedNFT) {
        let message = `ERROR: NFT ${stakedNFTs[loop_counter].name} couldn't update points! from ${stakedNFTs[loop_counter].points_balance} to ${
          stakedNFTs[loop_counter].points_balance + pointsToAdd
        } OWNER: ${updatedNFT.wallet}`;
        await prisma.logs.create({
          data: {
            log_type: "error",
            log_message: message,
            log_data: JSON.stringify({
              nft: stakedNFTs[loop_counter],
              pointsToAdd,
            }),
          },
        });
        console.log(message);
      }
    }
  } catch (error) {
    if(error.message.includes('Cannot read properties of undefined')){
        return false;
    }
    console.log("Error on distributing normal points", error.message);
  }

  await prisma.logs.create({
    data: {
      log_type: "admin_normal_points_distribution",
      log_message: `Normal points to user ${wallet} distribution done, ${pointsToAdd} distributed!`,
      log_data: JSON.stringify({
        number_of_nfts_trying_to_distribute_to: stakedNFTs.length,
        pointsToAdd,
        wallet,
      }),
    },
  });

  return true;
}
