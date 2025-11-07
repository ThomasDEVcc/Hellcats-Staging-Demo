import { forwardRef } from "react";
// next
import Head from "next/head";
// @mui
import { Box } from "@mui/material";
import React from "react";
import { TwitterProvider } from "@/contexts/TwitterContext";

// ---------------
// eslint-disable-next-line react/display-name
const Page = forwardRef(
  (
    {
      children,
      title = "",
      ...other
    }: {
      children: React.ReactNode;
      title?: string;
    },
    ref
  ) => {
    return (
      <>
        <Head>
          <title>{`${title} | ${process.env.NEXT_PUBLIC_PROJECT_NAME}`}</title>
          <meta name="title" content={title} />
        </Head>

        <Box ref={ref} {...other} className="versionTwo">
          <TwitterProvider>{children}</TwitterProvider>
        </Box>
      </>
    );
  }
);

export default Page;
