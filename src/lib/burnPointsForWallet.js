import prisma from "../components/prisma";

export default async function burnPointsForWallet(wallet, pointsToBurn, reason, collection, token_id) {
  if (!wallet) return;
  if (pointsToBurn === 0) return true;
  if (reason?.length > 0) {
    await prisma.logs.create({
      data: {
        log_type: "burn "+reason,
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
