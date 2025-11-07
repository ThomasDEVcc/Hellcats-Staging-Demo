import HomeSectionHeader from "@/components/HomeSectionHeader";
import Iconify from "@/components/Iconify";
import NftImage from "@/components/NftImage";
import useResponsive from "@/hooks/useResponsive";
import useSelectedNft from "@/hooks/useSelectedNft";
import useTwitterAccount from "@/hooks/useTwitterAccount";
import { NftData } from "@/types/nft";
import { Box, Button, Card, Grid, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { EmptyWallet } from "@/components/walletTab";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

function SelectNftSection() {
  const { nft, selectNft } = useSelectedNft();
  const { account } = useTwitterAccount();
  const isDesktop = useResponsive("up", "md");
  const [nfts, setNfts] = useState<Array<any>>([]);
  const { address: wallet } = useDemoAccount();

  useEffect(() => {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("get nfts for welcomebot with wallet " + wallet);
      const controller = new AbortController();
      const signal = controller.signal;
      try {
        //fetching all NFTs from the DB
        fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/getNFTsFromDatabase?wallet=${wallet}`, { signal })
          .then((response) => response.json())
          .then((data) => {
            if (data?.nfts?.length > 0) {
              let nfts = data.nfts;
              let tempFileNamesArray = [];
              for (let key of Object.keys(nfts)) {
                let element = nfts[key];
                let name = element.name;
                let staked = element.staked;
                let status = element.nft_status;
                let token_id = element.token_id;
                let id = element.id;
                let image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/${element.nft_metadata_number}.webp`;

                if (status === "not_revealed") {
                  image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/unrevealed_troublemaker.webp`;
                }
                tempFileNamesArray.push({ id, image, name, staked, status, token_id });
              }
              setNfts(tempFileNamesArray);
              if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("nfts", tempFileNamesArray);
            } else {
              setNfts([]);
            }
          });
      } catch (error) {
        console.log(error);
      }
      return () => controller.abort();
    } else {
      //if wallet is not connected
      setNfts([]);
    }
  }, [wallet]);

  const onNftClick = (idx: number) => {
    selectNft(nfts.find((nft) => nft.id == idx)!);
  };

  const onNextClick = () => {
    var element = document.getElementById("post-tweet-section");
    if (!element) return;
    element?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Box sx={{ mt: 6 }}>
      <HomeSectionHeader step={2} title="Select the NFT you want to publish from your wallet" isActive={!!account && !!nft} />

      <Card
        sx={{
          p: { xs: 1.5, lg: 3 },
          mt: 3,
        }}
      >
        {nfts.length === 0 && (
          <EmptyWallet text="The system is reserved exclusively for members of HellCats & HellHounds.<br/>You can find your Cats & Hounds on the links below!" />
        )}

        <Grid container columns={{ xs: 2, md: 4 }} spacing={1.5} sx={{ maxHeight: 510, overflowY: "auto", paddingRight: "12px" }}>
          {nfts.map((nftData) => (
            <Grid item xs={1} md={1} key={nftData.id} sx={{ cursor: "pointer" }} onClick={() => onNftClick(nftData.id)}>
              <NftItem nftData={nftData} selected={nft?.id == nftData.id} />
            </Grid>
          ))}
        </Grid>

        {!isDesktop && (
          <Button onClick={onNextClick} disabled={!nft} variant="contained" fullWidth sx={{ mt: 2, color: "white !important" }}>
            Next
          </Button>
        )}
      </Card>
    </Box>
  );
}

const NftItem = ({ nftData, selected }: { nftData: NftData; selected?: boolean }) => {
  return (
    <Card
      sx={(theme) => ({
        p: { xs: 0.8, lg: 1.2 },
        backgroundColor: "background.paper",
        boxShadow: (theme as any).customShadows.card,
        border: "2px solid",
        borderColor: "transparent",
        ...(selected && {
          borderColor: theme.palette.primary.main,
        }),
      })}
    >
      <Typography
        variant="body2"
        sx={(theme) => ({
          fontFamily: theme.typography.h1.fontFamily,
          fontSize: { xs: 8, md: 11 },
          maxWidth: { xs: "80%", md: 110, lg: "calc(100% - 10px)" },
          textAlign: "start",
          minHeight: "34px",
          mb: 1,
        })}
      >
        {`${nftData.name}`}
      </Typography>

      {selected && <Iconify sx={{ position: "absolute", right: 4, top: 4 }} icon="mdi:check-circle" color="primary.main" width={16} height={16} />}

      <NftImage nftData={nftData} />
    </Card>
  );
};

export default SelectNftSection;
