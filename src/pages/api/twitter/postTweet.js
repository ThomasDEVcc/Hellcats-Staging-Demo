//make an api to post a tweet using the twitter v2 api and the twitter-api-v2 npm package
//use the access token as a bearer token

import { TwitterApi } from "twitter-api-v2";

async function postToDiscord(tweetURL) {
  const discordPostURL = "https://discord.com/api/webhooks/1103575512640667678/-w89EzVi3ZPSBcyi2nXaQZ_KK4JLgmwhfnxusdvouho5Km38OFtrX0uiomU4_woYNCjR";

  //post a message to discord
  const discordResponse = await fetch(discordPostURL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      content: tweetURL,
    }),
  });
  if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("discordResponse", discordResponse.status);
}

export default async function handler(req, res) {
  try {
    const { accessToken, mediaId, tweetText, account } = req.body;
    const client = new TwitterApi(accessToken);
    //post a tweet
    const tweetResponse = await client.v2.tweet({ text: tweetText, media: { media_ids: [mediaId] } });
    if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("tweetResponse", tweetResponse);
    let tweetURL = `https://twitter.com/${account?.username}/status/${tweetResponse.data.id}`;
    if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("tweetURL", tweetURL);
    postToDiscord(tweetURL);
    res.status(200).json(tweetResponse);
  } catch (error) {
    console.log(error)
    res.status(400).json({ error });
  }
}
