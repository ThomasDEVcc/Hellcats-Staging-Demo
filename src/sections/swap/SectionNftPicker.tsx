import { defaultBorderRadius } from "@/config";
import useResponsive from "@/hooks/useResponsive";
import useSelectedNft from "@/hooks/useSelectedNft";
import useSwapPool from "@/hooks/useSwapPool";
import { NftData } from "@/types/nft";
import { Box, Button, Grid, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import SpinWheelModal from "./SpinWheelModal";
import NftImage from "@/components/NftImage";
import { EmptyWallet } from "@/components/walletTab";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

function SectionNftPicker() {
  const { nftType } = useSwapPool();
  const { nft, selectNft } = useSelectedNft();

  const [modalOpen, setModalOpen] = useState(false);
  const isDesktop = useResponsive("up", "md");

  const { address: wallet } = useDemoAccount();
  const [nfts, setNfts] = useState<Array<any>>([]);
  const [nftTransferHash, setNftTransferHash] = useState("");
  const [usdcTransferHash, setUsdcTransferHash] = useState("");

  useEffect(() => {
    setModalOpen(false);
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("get nfts for swapshop with wallet " + wallet);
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
                //if collection is hellcat
                if (element.collection === "hellcats") {
                  tempFileNamesArray.push({ id, image, name, staked, status, token_id });
                }
              }
              setNfts(tempFileNamesArray);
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

  useEffect(() => {
    selectNft(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nftType]);

  const onNftClick = (idx: number) => {
    selectNft(nfts.find((nft) => nft.id == idx)!);
  };

  const onApproveClick = () => {
    if (!nft) return;
    setModalOpen(true);
  };

  return (
    <Stack alignItems="center">
      <Stack
        alignItems="center"
        sx={(theme) => ({
          border: isDesktop ? `1px solid ${theme.palette.divider}` : "none",
          minWidth: "100%",
        })}
      >
        <Box
          sx={(theme) => ({
            py: { xs: 0, md: 0 },
            borderRadius: theme.shape.borderRadius + "px",
            width: "100%",
          })}
          paddingRight={nfts.length !== 0 ? "15px" : "0px"}
        >
          {nfts.length === 0 && (
            <Box padding={5} sx={{ background: "#eae6e2" }}>
              <EmptyWallet text="The system is reserved exclusively for members of HellCats.<br/>You can find your Cats on the links below!" />
            </Box>
          )}

          {nfts.length > 0 && (
            <Grid
              container
              columns={{ xs: 2, md: 6 }}
              spacing={{ xs: 1.5, md: 2 }}
              sx={{
                maxHeight: {  md: "67vh" },
                overflowY: "scroll",
                marginTop: "15px!important",
                padding: "15px",
                paddingTop: "0px",
                paddingBottom: "0px",
                marginBottom: "0!important",
              }}
            >
              {nfts.map((nftData) => (
                <Grid
                  item
                  xs={1}
                  md={1}
                  key={nftData.id}
                  sx={{ cursor: "pointer", marginTop: "-15px", marginBottom: "15px" }}
                  onClick={() => onNftClick(nftData.id)}
                >
                  <NftItem nftData={nftData} selected={nft?.id == nftData.id} />
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {modalOpen && (
          <SpinWheelModal
            nftTransferHash={nftTransferHash}
            setNftTransferHash={setNftTransferHash}
            usdcTransferHash={usdcTransferHash}
            setUsdcTransferHash={setUsdcTransferHash}
          handleClose={() => {nftTransferHash && usdcTransferHash ? window.location.reload() : setModalOpen(false)}}
          />
        )}
      </Stack>

      {nfts.length > 0 && (
        <Button onClick={onApproveClick} variant="contained" fullWidth={!isDesktop} sx={{ mt: 2, px: 14, borderRadius: 30, mb: 6 }}>
          Swap
        </Button>
      )}
    </Stack>
  );
}

const NftItem = ({ nftData, selected }: { nftData: NftData; selected?: boolean }) => {
  return (
    <Box sx={{ position: "relative" }}>
      <Typography
        variant="body2"
        fontSize={12}
        sx={{
          position: "absolute",
          zIndex: 11,
          top: 6,
          left: 6,
          color: "white",
          bgcolor: selected ? "#C6061E" : "#2C363F",
          py: 0.5,
          px: 1.5,
          borderRadius: defaultBorderRadius + "px",
        }}
      >
        {`#${nftData.token_id}`}
      </Typography>

      {selected && (
        <Box
          sx={{
            position: "absolute",
            zIndex: 10,
            width: "100%",
            height: "100%",
            borderRadius: defaultBorderRadius + "px",
            bgcolor: "rgba(0, 0, 0, 0.35)",
          }}
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <Typography fontWeight={900} fontSize={{ xs: 28, md: 23, lg: 29 }} color="white">
            Selected
          </Typography>
        </Box>
      )}

      <NftImage nftData={nftData} />
    </Box>
  );
};

export default SectionNftPicker;
