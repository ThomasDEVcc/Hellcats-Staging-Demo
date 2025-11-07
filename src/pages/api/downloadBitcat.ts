import axios from "axios";
import { NextApiRequest, NextApiResponse } from "next";
import { Readable } from "stream";

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // get the filename for the file that the user is trying to download
  const filename = req.query.id;

  // external file URL
  const DUMMY_URL = `https://hellcatsnft.com/assets/bitcats/inscriptions/${filename}.webp`;

  // use axios to get a Readable stream response
  const { data } = await axios.get<Readable>(DUMMY_URL, {
    responseType: "stream",
  });

  res.setHeader("content-disposition", `attachment; filename="${filename}.webp"`);

  // pipe the data to the res object
  data.pipe(res);
}

export default handler;

