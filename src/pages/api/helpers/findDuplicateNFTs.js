import prisma from "../../../components/prisma";

export default async function handler(req, res) {
  if (req.method === "GET") {

    const allHellcats = await prisma.nfts.findMany({
      where: {
        collection: "hellcats",
      },
      select: {
        token_id: true,
      },
    });

    //foreach hellcats push token id to array
    let allHellcatsArray = [];
    allHellcats.forEach((element) => {
        allHellcatsArray.push(element.token_id);
    });
    

    //search inside allHellcats array for duplicates, elements that have the same token_id

    const duplicateElements = allHellcatsArray.filter((e, i, a) => a.indexOf(e) !== i) // [2, 4]

    res.status(500).json({ duplicateElements });
  }

}
