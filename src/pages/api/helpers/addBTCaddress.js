import formidable from "formidable";
import prisma from "@/components/prisma";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  try {
    const form = new formidable.IncomingForm();
    //get data from form
    form.parse(req, async function (err, fields) {
      const parsedFields = JSON.parse(fields.whitelistData);
      console.log("parsedFields", parsedFields);
      const isWhitelistCreated = await createWhitelistFromFields(parsedFields);
      if (isWhitelistCreated === true) {
        return res.status(201).json({ status: "success" });
      }
      return res.status(201).json({ status: "false" });
    });
  } catch (error) {
    return res.status(406).json({ status: "error", error: error });
  }
}

async function createWhitelistFromFields(parsedFields) {
  const insertWhitelist = await prisma.whitelist.create({
    data: {
      btc_address: parsedFields.btc_address,
      whitelist_spots: parseInt(parsedFields.whitelistSpots),
      free_mint_spots: parseInt(parsedFields.freeMintSpot),
    },
  });
  if (insertWhitelist) {
    return true;
  }
  return false;
}
