import { PrismaClient } from "@prisma/client";

let prisma: any;
/* eslint-disable no-unused-vars  */
declare global {
  var prisma : PrismaClient | undefined;
}

if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "production") {
  prisma = new PrismaClient();
}
else {
  if (!global.prisma) {
    global.prisma = new PrismaClient();
  }

  prisma = global.prisma;
}

export default prisma;