import prisma from "../../../components/prisma";

export default async function handler(req, res) {
  //get the title from the post request
  //afterwards make sure we sanitize the title
  //sanitizing means we make everything lowercase
  //we remove "RAFFLE - " if found
  //search in database for the title, non case sensitive
  //if found, delete the raffle
  //if not found, return error
  if (req.method === "POST") {
    try {
      const title = req.body.title;
      const sanitizedTitle = title.toLowerCase().replace("raffle - ", "");
      const raffle = await prisma.marketplace.findFirst({
        where: {
          title: {
            contains: sanitizedTitle,
          },
        },
      });
      if (raffle) {
        const deletedRaffle = await prisma.marketplace.delete({
          where: {
            id: raffle.id,
          },
        });
        if (deletedRaffle) {
          res.status(200).json({ message: "Raffle deleted" });
        } else {
          res.status(200).json({ message: "Raffle not deleted" });
        }
      }else{
        console.log(raffle)
        res.status(200).json({ message: "Raffle not found" });
      }
    } catch (error) {
      console.log(error);
      res.status(406).json({ message: "Raffle error" });
    }
  }
}
