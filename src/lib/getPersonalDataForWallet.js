import prisma from "../components/prisma";

export default async function getPersonalDataForWallet(wallet) {
    const statsForWallet = await prisma.nfts.aggregate({
      where: { wallet },
      _sum: { points_balance: true, special_points_balance: true},
    });
    const statsForStaked = await prisma.nfts.aggregate({
      where: { wallet, staked: true },
      _sum: { points_per_period: true, points_cap: true },
    });

    if (statsForWallet) {
      const pointsBurnedForWallet = await prisma.burned.findUnique({
        where: {
          wallet: wallet,
        },
        select: {
          points_burned: true,
        },
      });
      let userData = {
        wallet: wallet,
        TMTbalance: statsForWallet?._sum?.points_balance || 0,
        TMTEarnedDaily: statsForStaked?._sum?.points_per_period || 0,
        SpecialTMTBalance: statsForWallet?._sum?.special_points_balance || 0,
        totalTMTBurned: pointsBurnedForWallet?.points_burned || 0,
        maxTMTAvailable: statsForStaked?._sum?.points_cap || 0,
      };

      return { userData };
    } else {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("user not found");
      return { userData: null };
    }
  }