import prisma from "../components/prisma";
import burnPointsForWallet from "./burnPointsForWallet";

export default async function spendPointsForWallet(wallet, pointsToSpend) {
  let totalPointsWalletHasOnNfts = 0;

  const allNFTsOwnedByWallet = await prisma.nfts.findMany({
    where: { wallet },
    orderBy: {
      points_balance: "desc",
    },
  });
  if (!allNFTsOwnedByWallet) return { response: "wallet not found" };

  // add all the points_balace of the nfts owned by the wallet
  for (let i = 0; i < allNFTsOwnedByWallet.length; i++) {
    totalPointsWalletHasOnNfts += allNFTsOwnedByWallet[i].points_balance;
  }
  const walletPointsPreSpend = totalPointsWalletHasOnNfts; //also use in case of error, to refund to

  if (walletPointsPreSpend < pointsToSpend) {
    return { response: "wallet doesnt have enough points" };
  }
  //soft nfts based on highest points_balance first
  const sortedNFTsOwnedByWallet = allNFTsOwnedByWallet.sort((a, b) => {
    if (a.points_balance > b.points_balance) return -1;
    if (a.points_balance < b.points_balance) return 1;
    return 0;
  });
  const sortedNFTsOwnedByWalletBackup = sortedNFTsOwnedByWallet; //just in case of error
  // console.log(sortedNFTsOwnedByWallet)
  try {
    if (totalPointsWalletHasOnNfts < pointsToSpend) {
      console.log(
        "wallet doesnt have enough points on nfts, NOT NORMAL REFUND!?!",
        wallet,
        " wants to spend " + pointsToSpend + " but only has " + totalPointsWalletHasOnNfts + " on nfts"
      );
      return false;
    } else {
      let pointsLeftToSpend = pointsToSpend;
      let loop_counter = 0;
      sortedNFTsOwnedByWallet[loop_counter].points_to_burn = 0;

      while (pointsLeftToSpend > 0) {
        if (!sortedNFTsOwnedByWallet[loop_counter]) loop_counter = 0;
        if (sortedNFTsOwnedByWallet[loop_counter]?.points_balance === 0) loop_counter = 0;
        sortedNFTsOwnedByWallet[loop_counter].points_balance -= 1;
        sortedNFTsOwnedByWallet[loop_counter].points_to_burn += 1;
        // console.log(`decrement item ${sortedNFTsOwnedByWallet[loop_counter]?.name} by 1`);

        pointsLeftToSpend--;
        loop_counter++;
      } 

      Object.keys(sortedNFTsOwnedByWallet).forEach(async (key) => {
        let pointsBurnedForNFT = sortedNFTsOwnedByWallet[key].points_to_burn;
        let wallet = sortedNFTsOwnedByWallet[key].wallet;
        if(pointsBurnedForNFT > 0){
         burnPointsForWallet(wallet, pointsToSpend, `spending ${pointsToSpend} points`, sortedNFTsOwnedByWallet[key].collection, sortedNFTsOwnedByWallet[key].token_id); 
        }

        const updateNft = await prisma.nfts.update({
          where: { id: sortedNFTsOwnedByWallet[key].id },
          data: {
            points_balance: sortedNFTsOwnedByWallet[key].points_balance,
          },
        });
        if (!updateNft) {
          await prisma.logs.create({
            data: {
              log_type: "error",
              log_message: `Error updating nft ${sortedNFTsOwnedByWallet[key].name} for wallet ${wallet} inside spendPoints`,
              log_data: JSON.stringify(sortedNFTsOwnedByWalletBackup),
            },
          });
          console.log(`Error updating nft ${sortedNFTsOwnedByWallet[key].name} for wallet ${wallet} inside spendPoints`);
          revertPointsForNfts(sortedNFTsOwnedByWalletBackup, wallet);
          return { response: `Error updating nft ${sortedNFTsOwnedByWallet[key].name} for wallet ${wallet} inside spendPoints` };
        }
      });
      console.log("spendPointsForWallet success, points spent: " + pointsToSpend + " wallet: " + wallet);
      return { response: "success" };
    }
  } catch (error) {
    console.log("FATAL ERROR IN spendPointsForWallet, REVERTING POINTS BACK TO WALLET", error);
    await prisma.logs.create({
      data: {
        log_type: "error",
        log_message: "FATAL ERROR IN spendPointsForWallet, REVERTING POINTS BACK TO WALLET",
      },
    });
    revertPointsForNfts(sortedNFTsOwnedByWalletBackup, wallet);
  }
}

async function revertPointsForNfts(sortedNFTsOwnedByWalletBackup, wallet) {
  console.log("reverting points for wallet " + wallet);
  Object.keys(sortedNFTsOwnedByWalletBackup).forEach(async (key) => {
    const updateNft = await prisma.nfts.update({
      where: { id: sortedNFTsOwnedByWalletBackup[key].id },
      data: {
        points_balance: sortedNFTsOwnedByWalletBackup[key].points_balance,
      },
    });
    if (!updateNft) {
      await prisma.logs.create({
        data: {
          log_type: "error",
          log_message: `Error updating nft ${sortedNFTsOwnedByWalletBackup[key].name} for wallet ${wallet} inside spendPoints`,
          log_data: JSON.stringify(sortedNFTsOwnedByWalletBackup),
        },
      });
      console.log(`Error updating nft ${sortedNFTsOwnedByWalletBackup[key].name} for wallet ${wallet} inside spendPoints`);
      return { response: `Error updating nft ${sortedNFTsOwnedByWalletBackup[key].name} for wallet ${wallet} inside spendPoints` };
    }
  });
  await prisma.logs.create({
    data: {
      log_type: "error",
      log_message: `reverted points for NFTs owned by wallet ${wallet}`,
      log_data: JSON.stringify(sortedNFTsOwnedByWalletBackup),
    },
  });
  console.log(`reverted points for NFTs owned by wallet ${wallet}`);
}
