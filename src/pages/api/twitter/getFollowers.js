//get user info from twitter using the twitter v2 api and the twitter-api-v2 npm package
//use the access token as a bearer token

import { TwitterApi } from "twitter-api-v2";

export default async function handler(req, res) {
   try {
    const accessToken = req.body.accessToken || req.query.accessToken;
    const client = new TwitterApi(accessToken);

  const followers_list = await client.v2.followers('1617287958406791168', { 'user.fields': 'profile_banner_url' }) 
    res.status(200).json( followers_list );
   } catch (error) {
    // console.log(error)
    res.status(400).json({ error });
   }
}

