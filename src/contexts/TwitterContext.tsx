import PostSuccessfullModal from "@/sections/welcomeBot/PostSuccessfullModal";
import { createContext, useState } from "react";
import React from "react";

/* eslint-disable no-unused-vars  */

type TwitterAccount = {
  id: string;
  name: string;
  username: string;
  profile_image_url: string;
  accessToken: string;
};

type TwitterAccountContextType = {
  account: TwitterAccount | undefined;
  connectAccount: (loginInfo: any) => void;
  disconnectAccount: () => void;

  tweetToPost: string | undefined;
  setTweetToPost: (tweet: string) => void;
  postTweet: (nft: any) => void;
  postedTweet: string | undefined;
  setPostedTweet: (tweet: string) => void;
};

const TwitterAccountContext = createContext<TwitterAccountContextType>({
  account: undefined,
  connectAccount: (loginInfo) => {},
  disconnectAccount: () => {},

  tweetToPost: undefined,
  setTweetToPost: () => {},
  postTweet: (nft) => {},
  postedTweet: undefined,
  setPostedTweet: () => {},
});

const TwitterAccountProvider = ({ children }: { children: React.ReactNode }) => {
  const [account, setAccount] = useState<TwitterAccount | undefined>();
  const [tweetToPost, setTweetToPost] = useState<string | undefined>("I've joined the Troublemakers, ready to #RaiseHell @hellcatsnft");
  const [postedTweet, setPostedTweet] = useState<string | undefined>();
  const [modalOpen, setModalOpen] = useState(false);

  const connectAccount = (loginInfo: any) => {
    setAccount({
      id: loginInfo.userObject.id,
      name: loginInfo.userObject.name,
      username: loginInfo.userObject.username,
      profile_image_url: loginInfo.userObject.profile_image_url,
      accessToken: loginInfo.accessToken,
    });
  };

  const disconnectAccount = () => {
    console.log("disconnected");
    setAccount(undefined);
  };

  const postTweet = async (nft: any) => {
    const imageToUpload = nft.image;
    //make an api request to upload the image
    const uploadImageResponse = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/twitter/twitterUploadImage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: imageToUpload,
        owner: account?.id,
      }),
    });
    const uploadImageResponseJson = await uploadImageResponse.json();
    console.log("this is the upload image response", uploadImageResponseJson);
    const postTweetResponse = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/twitter/postTweet`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tweetText: tweetToPost,
        mediaId: uploadImageResponseJson.media,
        accessToken: account?.accessToken,
        account: account,
      }),
    });
    const postTweetResponseJson = await postTweetResponse.json();
    if(process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("this is the post tweet response", postTweetResponseJson);
    if (postTweetResponseJson.error) {
      console.log("error posting tweet", postTweetResponseJson.error)
      alert("Error posting tweet. Disconnect account & reconnect, then try again! Contact support on discord if the issue persists.");
      return;
    }
    setPostedTweet(postTweetResponseJson?.data?.id);
    setModalOpen(true);
  };

  return (
    <TwitterAccountContext.Provider
      value={{
        account,
        connectAccount,
        disconnectAccount,

        tweetToPost,
        setTweetToPost,
        postTweet,
        postedTweet,
        setPostedTweet,
      }}
    >
      {children}
      {modalOpen && <PostSuccessfullModal handleClose={() => setModalOpen(false)} />}
    </TwitterAccountContext.Provider>
  );
};

export { TwitterAccountContext as TwitterContext, TwitterAccountProvider as TwitterProvider };
