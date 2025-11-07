import { ethers } from "ethers";

export default async function handle(req, res) {
  if (req.method === "GET") {
    let signedMessage = req.query.signedMessage;
    if (signedMessage.length < 100) return res.status(405).json({ error: "Empty sign" });
    try {
      const verified = ethers.utils.verifyMessage(process.env.NEXT_PUBLIC_SIGN_MESSAGE, signedMessage).toLocaleLowerCase();

      console.log("Logging in user: "+verified+" " + new Date().toString());
      return res.status(200).json({ verified });
    } catch (error) {
      console.log("Error on verifyFromMessage.js");
      console.log(error);
      return res.status(500).json({ error: "Error" });
    }
  } else {
    return res.status(405).json({ error: "Method not allowed" });
  }
}