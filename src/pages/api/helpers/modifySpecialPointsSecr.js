import { addSpecialPointsToNFTs } from "../../../lib/addPointsToNFTs";

export default async function handle(req, res) {
  if (req.method === "POST") {
    try {
      const addPoints = await addSpecialPointsToNFTs(req.body.wallet, req.body.pointsToAdd);
      if (addPoints) {
        return res.status(200).json({ response: "modified" });
      } else {
        return res.status(200).json({ response: "failed" });
      }
    } catch (error) {
      console.log(error);
      return res.status(200).json({ response: "error" });
    }
  } else if (req.method === "GET") {
    res.status(201).send("GET not allowed");
  }
}
