import prisma from "../../../components/prisma";

export default async function handler(req, res) {
  if (req.method === "GET") {
    const findNftToUpdate = await prisma.nfts.findMany({
      where: {
        token_id: parseInt(1136),
        collection: "hellhounds",
      },
    });

    if (findNftToUpdate.length > 1) {
      console.log("baaaaaa");
    }
    res.status(500).json({ message: findNftToUpdate.length });
  }
}
