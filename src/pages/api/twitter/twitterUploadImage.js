//create a backend api to upload image to twitter
//https://developer.twitter.com/en/docs/twitter-api/v1/media/upload-media/api-reference/post-media-upload

import { TwitterApi } from "twitter-api-v2";

export default async function handler(req, res) {
  try {
    const image = req.body.image || req.query.image;
    const client = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_TOKEN_SECRET,
    });
  
    const directImageURL = process.env.LIVE_ASSETS_FOLDER+image.split("/nft-assets/")[1];
    const media = await client.v1.uploadMedia(directImageURL, { additionalOwners: [req.body.owner] });
  
  
    res.status(200).json({ media });
  } catch (error) {
    console.log('This is an error from twitterUploadImage.js', error)
  }
}
