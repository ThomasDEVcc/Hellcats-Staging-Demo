import NftImage from "@/components/NftImage";
import useResponsive from "@/hooks/useResponsive";
import useSelectedNft from "@/hooks/useSelectedNft";
import { NftData } from "@/types/nft";
import { Box, Button, DialogContent, Modal, Paper, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import "swiper/css";
import { Swiper, SwiperSlide, useSwiperSlide } from "swiper/react";
import { Swiper as SwiperClass } from "swiper/types";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import { setIntervalAsync, clearIntervalAsync } from "set-interval-async/fixed";
import React from "react";
import SwapButton from "@/components/swapComponents/swapButton";


// FLOW //
// 1. User clicks on "Send NFT" button
// 2. We start a waiting spinner
// 3. User approves the transaction
// 4. We wait for the transaction to be confirmed
// 5. We start the spinning wheel
// 6. We wait for the server to receive the transaction
// 7. Server decides the prize and sends it back to the client
// 8. We stop the spinning wheel

//perhaps ask alex to make a function for slider to slide to the index received from API and announce the winner

/* eslint-disable no-unused-vars  */

enum SpinWheelState {
  Idle,
  Picking,
  Picked,
}

type OnRandomPick = (pickedIndex: number) => void;

function SpinWheelModal({
  handleClose,
  nftTransferHash,
  usdcTransferHash,
  setNftTransferHash,
  setUsdcTransferHash,
}: {
  handleClose: () => void;
  nftTransferHash: string;
  usdcTransferHash: string;
  setNftTransferHash: (hash: string) => void;
  setUsdcTransferHash: (hash: string) => void;
}) {
  const { nft } = useSelectedNft();
  const [spinWheelState, setSpinWheelState] = useState(SpinWheelState.Idle);
  const [nftWon, setNftWon] = useState<NftData | null>(null);
  const [availableNfts, setAvailableNfts] = useState<NftData[]>([]);
  const { address: wallet } = useDemoAccount();
  const isDesktop = useResponsive("up", "md");
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/swapShop/getSwapableNfts`)
      .then((response) => response.json())
      .then((data) => {
        console.log(data)
        setAvailableNfts(data);
      })
      .catch((error) => {
        console.log(error);
      });
  }, []);



  const onRandomPicked: OnRandomPick = (pickedIndex: number) => {
    console.log("pickedIndex", pickedIndex);
    setNftWon(availableNfts[pickedIndex]);
    // setSpinWheelState(SpinWheelState.Picked);
  };

  return (
    <>
      {availableNfts.length > 0 ? (
        <Modal
          open={true}
          onClose={spinWheelState == SpinWheelState.Idle ? handleClose : undefined}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: isDesktop ? "center" : undefined,
            justifyContent: "space-between",
            py: 4,
            px: 2,
            overflowY: "auto",
          }}
        >
          <Box>
            <Paper
              sx={{
                maxWidth: 460,
                mx: "auto",
                textAlign: "center",
              }}
            >
              <DialogContent sx={{ px: 3, py: 2.5 }}>
                {spinWheelState == SpinWheelState.Idle && (
                  <>
                    <Typography variant="subtitle1" sx={{ mb: 2 }}>
                      You are about to send {nft?.name}
                    </Typography>

                    <NftImage nftData={nft!} />
                  </>
                )}

                {spinWheelState == SpinWheelState.Picking && (
                  <>
                    <Typography variant="subtitle1" sx={{ mb: 2 }}>
                      Picking your prize...
                    </Typography>

                    <NftImage
                      nftData={{
                        id: 0,
                        name: "Mystery",
                        token_id: "0",
                        image: `${process.env.NEXT_PUBLIC_PREFIX}/images/mystery.png`,
                      }}
                    />
                  </>
                )}

                {spinWheelState == SpinWheelState.Picked && (
                  <>
                    <Typography variant="subtitle1" sx={{ mb: 2 }}>
                      You won {nftWon!.name}
                    </Typography>

                    <NftImage nftData={nftWon!} />
                  </>
                )}

                {!isDesktop && (spinWheelState == SpinWheelState.Picking || spinWheelState == SpinWheelState.Picked) && (
                  <PickerMobile
                    onRandomPicked={onRandomPicked}
                    availableNfts={availableNfts}
                    nftTransferHash={nftTransferHash}
                    usdcTransferHash={usdcTransferHash}
                    setSpinWheelState={setSpinWheelState}
                    nftWon={nftWon}
                  />
                )}

                {(spinWheelState == SpinWheelState.Idle || spinWheelState == SpinWheelState.Picking) && (
                  <SwapButton nft={nft}
                  spinWheelState={spinWheelState}
                  setSpinWheelState={setSpinWheelState}
                  usdcTransferHash={usdcTransferHash}
                  setUsdcTransferHash={setUsdcTransferHash}
                  nftTransferHash={nftTransferHash}
                  setNftTransferHash={setNftTransferHash}
                   />
                )}

                {spinWheelState == SpinWheelState.Picked && (
                  <Button onClick={handleClose} variant="contained" fullWidth sx={{ mt: 2, borderRadius: 30 }}>
                    Finish
                  </Button>
                )}
              </DialogContent>
            </Paper>

            {isDesktop && (spinWheelState == SpinWheelState.Picking || spinWheelState == SpinWheelState.Picked) && (
              <PickerDesktop
                onRandomPicked={onRandomPicked}
                availableNfts={availableNfts}
                nftTransferHash={nftTransferHash}
                usdcTransferHash={usdcTransferHash}
                setSpinWheelState={setSpinWheelState}
                nftWon={nftWon}
              />
            )}
          </Box>
        </Modal>
      ) : (
        <></>
      )}
    </>
  );
}

function PickerDesktop({
  onRandomPicked,
  availableNfts,
  nftTransferHash,
  usdcTransferHash,
  setSpinWheelState,
  nftWon,
}: {
  onRandomPicked: OnRandomPick;
  availableNfts: NftData[];
  nftTransferHash: string;
  usdcTransferHash: string;
  setSpinWheelState: React.Dispatch<React.SetStateAction<SpinWheelState>>;
  nftWon: NftData | null;
}) {
  return (
    <Paper
      sx={{
        mt: 2,
        mx: "auto",
        width: "80vw",
        textAlign: "center",
      }}
    >
      <DialogContent>
        <SwiperWidget
          onRandomPicked={onRandomPicked}
          availableNfts={availableNfts}
          nftTransferHash={nftTransferHash}
          usdcTransferHash={usdcTransferHash}
          setSpinWheelState={setSpinWheelState}
          nftWon={nftWon}
        />
      </DialogContent>
    </Paper>
  );
}

function PickerMobile({
  onRandomPicked,
  availableNfts,
  nftTransferHash,
  usdcTransferHash,
  setSpinWheelState,
  nftWon,
}: {
  onRandomPicked: OnRandomPick;
  availableNfts: NftData[];
  nftTransferHash: string;
  usdcTransferHash: string;
  setSpinWheelState: React.Dispatch<React.SetStateAction<SpinWheelState>>;
  nftWon: NftData | null;
}) {
  return (
    <Box sx={{ my: 2 }}>
      <SwiperWidget
        onRandomPicked={onRandomPicked}
        availableNfts={availableNfts}
        nftTransferHash={nftTransferHash}
        usdcTransferHash={usdcTransferHash}
        setSpinWheelState={setSpinWheelState}
        nftWon={nftWon}
      />
    </Box>
  );
}

function SwiperWidget({
  onRandomPicked,
  availableNfts,
  nftTransferHash,
  usdcTransferHash,
  setSpinWheelState,
  nftWon,
}: {
  onRandomPicked: OnRandomPick;
  availableNfts: NftData[];
  nftTransferHash: string;
  usdcTransferHash: string;
  setSpinWheelState: React.Dispatch<React.SetStateAction<SpinWheelState>>;
  nftWon: NftData | null;
}) {
  const [swiper, setSwiper] = useState<SwiperClass | null>(null);

  useEffect(() => {
    if (swiper && !swiper.destroyed) {
      startWheelSpin(swiper, onRandomPicked, setSpinWheelState, nftTransferHash, usdcTransferHash, availableNfts, nftWon);
    }
    // Important
  }, [swiper, onRandomPicked, nftTransferHash, usdcTransferHash, availableNfts, nftWon, setSpinWheelState]);

  return (
    <Swiper
      onSwiper={(swiper) => setSwiper(swiper)}
      loop
      centeredSlides
      centeredSlidesBounds
      autoHeight
      allowTouchMove={false}
      breakpoints={{
        1280: {
          slidesPerView: availableNfts.length > 12 ? 9 : availableNfts.length - 4,
          spaceBetween: 15,
        },
        900: {
          slidesPerView: availableNfts.length > 10 ? 7 : availableNfts.length - 4,
          spaceBetween: 15,
        },
        600: {
          slidesPerView: 5,
          spaceBetween: 10,
        },
        0: {
          slidesPerView: 3,
          spaceBetween: 5,
        },
      }}
    >
      {availableNfts.map((nftData) => (
        <SwiperSlide key={nftData.id} data-tokenid={nftData.token_id}>
          <NftSlide nftData={nftData} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
let interval = null as any;

function startWheelSpin(
  swiper: SwiperClass,
  onRandomPicked: OnRandomPick,
  setSpinWheelState: React.Dispatch<React.SetStateAction<SpinWheelState>>,
  nftTransferHash: string,
  usdcTransferHash: string,
  availableNfts: NftData[],
  nftWon: NftData | null = null
) {
  let duration = 600;
  if (interval) clearIntervalAsync(interval);

  interval = setIntervalAsync(async () => {
    if (swiper && !swiper.destroyed) {
      const chosenNft = await fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/swapShop/getChosenNft`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nftTransferHash,
          usdcTransferHash,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          const chosenNftTokenId = data.chosen;
          //find the index of the chosen nft inside availableNfts
          const chosenNftIndex = availableNfts.findIndex((nft) => parseInt(nft.token_id) == parseInt(chosenNftTokenId));
          onRandomPicked(chosenNftIndex);
        })
        .catch((error) => {
          //if the response code is 418, it means the swap is not yet initiated
          //so we just ignore the error
          if (error.response?.status == 418) {
            return;
          }
          console.log("Error while fetching chosen NFT", error);
        });

      //console log the contents of the slide
      //get the data-tokenid attribute of the slide
      const tokenId = swiper.slides[swiper.activeIndex].getAttribute("data-tokenid");
      if (tokenId == nftWon?.token_id) {
        setSpinWheelState(SpinWheelState.Picked);
        await clearIntervalAsync(interval);
      }

      swiper.slidePrev(duration);
    }
  }, 1000);

  // clearIntervalAsync(interval);
}

function NftSlide({ nftData }: { nftData: NftData }) {
  const { isActive } = useSwiperSlide();

  return (
    <>
      <Box
        sx={
          isActive
            ? (theme) => ({
                border: "2px solid",
                borderColor: theme.palette.primary.main,
                borderRadius: theme.shape.borderRadius + 1 + "px",
              })
            : null
        }
      >
        <NftImage nftData={nftData} />
      </Box>

      <Typography variant="body2" fontWeight={isActive ? 700 : 500} sx={{ mt: 1 }}>
        {nftData.name}
      </Typography>
    </>
  );
}

export default SpinWheelModal;
