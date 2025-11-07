import WalletDisconnectedMessage from "@/sections/welcomeBot/WalletDisconnectedMessage";
import { Box, Stack, Typography } from "@mui/material";
import { Container } from "@mui/system";
import Page from "../components/Page";
import MainLayout from "../layouts/main";
import { SelectedNftProvider } from "@/contexts/SelectedNftContext";
import { TwitterApi } from "twitter-api-v2";
import { useEffect, useState } from "react";
import LoginToTwitterSection from "@/sections/welcomeBot/SectionLoginToTwitter";
import PostTweetSection from "@/sections/welcomeBot/SectionPostTweet";
import SelectNftSection from "@/sections/welcomeBot/SectionSelectNft";
import { setCookie } from "cookies-next";
import { twitterLogin } from "@/lib/twitterLogin";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

const CLIENT_ID = process.env.TWITTER_CLIENT_ID || "";
const CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET || "";
const CALLBACK_URL = process.env.TWITTER_CALLBACK_URL || "";

export async function getServerSideProps(context: any) {
  const { query } = context;

  if (query.state && query.code) {
    let loginInfo = await twitterLogin(context);
    let accessToken = loginInfo?.accessToken || "";
    let error = loginInfo?.error || "";
    let userObject = loginInfo?.userObject || "";

    if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("this is login info ", loginInfo);

    if (error === "") {
      setCookie("loginInfo", JSON.stringify(loginInfo), {
        secure: true,
        req: context.req,
        res: context.res,
        sameSite: "strict",
      });
    }
    const stringedError = JSON.stringify(error);
    return { props: { state: query.state, code: query.code, accessToken, error: stringedError, userObject } };
  } else {
    const client = new TwitterApi({
      clientId: CLIENT_ID,
      clientSecret: CLIENT_SECRET,
    });
    const { url, codeVerifier, state } = client.generateOAuth2AuthLink(CALLBACK_URL, {
      scope: ["tweet.read", "users.read", "tweet.write", "offline.access"],
    });

    return { props: { url, codeVerifier, state } };
  }
}

export default function Home(props: any) {
  const [walletAddr, setWalletAddr] = useState(false);
  const { address: wallet } = useDemoAccount();

  const { url, error } = props;

  useEffect(() => {
    if (error) {
      let cleanLink = window.location.href.split("?")[0];
      window.location.href = cleanLink;
    }
  }, [error]);

  const base64encoded_props = Buffer.from(JSON.stringify(props)).toString("base64");
  setCookie("verificationCode", base64encoded_props, { secure: true, sameSite: "lax" });

  useEffect(() => {
    if (wallet) {
      setWalletAddr(true);
    } else {
      setWalletAddr(false);
    }
  }, [wallet]);

  return (
    <SelectedNftProvider>
      <Page title="Welcome">
        <MainLayout>
          <Container sx={{ mt: 0, mb: 10 }} maxWidth={false}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={{ xs: 6, md: 5, lg: "7%" }}
              sx={{ maxWidth: 1900, padding: "0 20px" }}
              justifyContent={"space-between"}
            >
              <Box textAlign={{ xs: "center", md: "start" }}>
                <Typography variant="h3">Welcome bot</Typography>
                <Box sx={{ ml: { xs: 0, md: 1 } }}>
                  {!walletAddr && (
                    <Typography variant="h4" sx={{ mt: 3 }}>
                      Spread the word and get reward
                    </Typography>
                  )}

                  <Typography variant="body2" sx={{ mt: 2, maxWidth: 610, mx: { xs: "auto", md: "0" } }}>
                    On this page you can connect your wallet + your Twitter account and share with your followers easily by posting to your Twitter
                    account which will publish the HC/HH you purchased
                  </Typography>
                </Box>

                {walletAddr && (
                  <Box sx={{ mt: 6, pl: { xs: 0, md: 3 } }}>
                    <LoginToTwitterSection url={url} />
                    <SelectNftSection />
                  </Box>
                )}
              </Box>

              {walletAddr && <PostTweetSection />}
            </Stack>

            {!walletAddr && <WalletDisconnectedMessage />}
          </Container>
        </MainLayout>
      </Page>
    </SelectedNftProvider>
  );
}
