import HomeSectionHeader from "@/components/HomeSectionHeader";
import useTwitterAccount from "@/hooks/useTwitterAccount";
import { Avatar, Box, Button, Card, Stack, Typography } from "@mui/material";
import { getCookie, deleteCookie } from "cookies-next";
import { useEffect } from "react";

/* eslint-disable react/no-unstable-nested-components  */

function LoginToTwitterSection(props: any) {
  const { account, connectAccount, disconnectAccount } = useTwitterAccount();
  const { url } = props;
  const loginInfoFromCookie = getCookie("loginInfo");

  useEffect(() => {
    if (typeof loginInfoFromCookie == "string" && !account) {
      let loginInfo = JSON.parse(loginInfoFromCookie);
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("this is login info ", loginInfo);
      connectAccount(loginInfo);
    }
  }, [loginInfoFromCookie, account, connectAccount]);

  const handleClick = () => {
    if (account) {
      deleteCookie("loginInfo");
      disconnectAccount();
      return;
    }
    if (url) {
      window.location.href = url;
      return;
    }
    //redirect the user to the same page without the state and code
    let cleanLink = window.location.href.split("?")[0];
    window.location.href = cleanLink;
  };

  const NotLoggedInView = () => {
    return (
      <>
        <Typography color="primary">Please login to your Twitter account for authorization</Typography>

        <Button onClick={handleClick} variant="contained" color="info" sx={{ px: { md: 2, lg: 7 }, whiteSpace: "nowrap" }}>
          Login to Twitter
        </Button>
      </>
    );
  };

  const LoggedInView = () => {
    return (
      <>
        <Typography color="primary">You are connected to your Twitter account</Typography>

        <Button onClick={handleClick} startIcon={<Avatar src={account?.profile_image_url} />} size="small" color="info">
          {account?.name}
        </Button>
      </>
    );
  };

  return (
    <Box>
      <HomeSectionHeader step={1} title="Are you ready to RaiseHell and be rewarded?" />

      <Card sx={{ py: 2.2, px: 3, mt: 3 }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          textAlign={{ xs: "center", md: "start" }}
        >
          {account ? <LoggedInView /> : <NotLoggedInView />}
        </Stack>
      </Card>
    </Box>
  );
}

export default LoginToTwitterSection;
