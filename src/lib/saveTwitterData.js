import prisma from "@/components/prisma";

export default async function saveTwitterData({ accessToken, refreshToken, userObject, wallet }) {
  try {
    //first check if the user already exists in the database
    const user = await prisma.twitterInfo.findUnique({
      where: {
        twitterId: userObject.id,
      },
    });
    //if the user already exists, update the access token and refresh token
    if (user) {
      const updatedUser = await prisma.twitterInfo.update({
        where: {
          twitterId: userObject.id,
        },
        data: {
          accessToken,
          refreshToken,
          wallet,
        },
      });
      return updatedUser;
    }
    if (!user) {
      //save all info inside database with prisma
      const twitterUser = await prisma.twitterInfo.create({
        data: {
          twitterId: userObject.id,
          twitterName: userObject.name,
          twitterUsername: userObject.username,
          accessToken,
          refreshToken,
          wallet,
        },
      });
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("twitterUser", twitterUser);
      return twitterUser;
    }
  } catch (error) {
    console.log("Error on saveTwitterData", error);
  }
}
