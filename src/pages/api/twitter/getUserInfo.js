//get user info from twitter using the twitter v2 api and the twitter-api-v2 npm package
//use the access token as a bearer token

import { TwitterApi } from "twitter-api-v2";

export default async function handler(req, res) {
   try {
    const accessToken = req.body.accessToken || req.query.accessToken;
    const client = new TwitterApi(accessToken);

    //get the user profile_banner
    // const profile_banner = await client.v2.userByUsername('hellcats_nft', { 'user.fields': 'profile_banner_url' })
    // console.log(profile_banner.data.data.profile_banner_url)

    //get user info
    const user = await client.v2.me()   
    res.status(200).json( user );
   } catch (error) {
    // console.log(error)
    res.status(400).json({ error });
   }
}

