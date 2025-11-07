import { getCookie } from "cookies-next";
import saveTwitterData from "@/lib/saveTwitterData";
import { TwitterApi } from "twitter-api-v2";

const CLIENT_ID = process.env.TWITTER_CLIENT_ID || "";
const CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET || "";
const CALLBACK_URL = process.env.TWITTER_CALLBACK_URL || "";

export async function twitterLogin(context: any) {
    const { state, code } = context.query;
    let cookieProps = { codeVerifier: "", state: "" };
    const verificationCode = getCookie("verificationCode", context) || "not_set";
    const wallet = getCookie("wallet", context) || "not_set";
  
    console.log("this is wallet ", wallet);
  
    if (typeof verificationCode != "string") {
      return { error: "verificationCode not string", accessToken: "", refreshToken: "", expiresIn: "", userObject: "" };
    }
    try {
      cookieProps = JSON.parse(Buffer.from(verificationCode, "base64").toString("ascii"));
    } catch (error) {
      // console.log('error parsing ',error)
      console.log("cookieProps error ", cookieProps);
    }
  
    // Get the saved codeVerifier from session
    const { codeVerifier, state: sessionState } = cookieProps;
  
    if (!codeVerifier || !state || !sessionState || !code) {
      return { error: "You denied the app or your session expired!", accessToken: "", refreshToken: "", expiresIn: "", userObject: "" };
    }
    if (state !== sessionState) {
      return { error: "Stored tokens didnt match!", accessToken: "", refreshToken: "", expiresIn: "", userObject: "" };
    }
  
    const client = new TwitterApi({ clientId: CLIENT_ID, clientSecret: CLIENT_SECRET });
    return client
      .loginWithOAuth2({ code, codeVerifier, redirectUri: CALLBACK_URL })
      .then(async ({ client: loggedClient, accessToken, refreshToken, expiresIn }) => {
        // Store {accessToken} somewhere, it will be valid until {expiresIn} is hit.
        // If you want to refresh your token later, store {refreshToken} (it is present if 'offline.access' has been given as scope)
        const { data: userObject } = await loggedClient.v2.me({ "user.fields": "profile_image_url" });
        saveTwitterData({ accessToken, refreshToken, userObject, wallet });
        return { accessToken, refreshToken, expiresIn, error: "", userObject };
      })
      .catch((e) => {
        console.log("error ", e);
        return { error: e, accessToken: "", refreshToken: "", expiresIn: "", userObject: "" };
      });
  }
  