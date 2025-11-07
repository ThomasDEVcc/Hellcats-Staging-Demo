import { Container } from "@mui/system";
import Page from "../components/Page";
import MainLayout from "../layouts/main";
import { Stack, Typography, styled } from "@mui/material";
import Iconify from "@/components/Iconify";
// import SwapPoolToggleButton from "@/components/SwapPoolToggleButton"
import useResponsive from "@/hooks/useResponsive";
import { SwapPoolProvider } from "@/contexts/SwapPoolContext";
import SectionNftPicker from "@/sections/swap/SectionNftPicker";
import { SelectedNftProvider } from "@/contexts/SelectedNftContext";

const SwapIconContainer = styled(Iconify)(({ theme }) => ({
  border: "1px solid",
  borderColor: theme.palette.text.primary,
  borderRadius: 5,
  padding: theme.spacing(0.8),
}));

function SwapShop() {
  const isDesktop = useResponsive("up", "md");

  return (
    <SwapPoolProvider>
      <SelectedNftProvider>
        <Page title="Swap">
          <MainLayout>
            <Container maxWidth={false} sx={{ mt: { xs: 1, md: 3 } }}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                spacing={{ xs: 6, md: 0 }}
                textAlign={{ xs: "center", md: "start" }}
              >
                <Stack marginBottom={2}>
                  {isDesktop && (
                    <Stack direction="row" spacing={1.5} alignItems="end" sx={{ mb: 0.5 }}>
                      <SwapIconContainer icon="cil:loop-circular" width={40} height={40} sx={{ mb: 0.7 }} />
                      <Typography variant="h4">Swap Shop</Typography>
                    </Stack>
                  )}

                  {!isDesktop && <Typography variant="h4">Swap Shop</Typography>}

                  <Typography variant="body2">Roll the dice, exchanging Troublemakers for a shot at the extraordinary! </Typography>
                  <Typography variant="body2">Please allow up to 15 minutes to receive your new NFT!</Typography>
                </Stack>

                {/* <Stack alignItems="center" spacing={0.5}>
                  <Typography variant="body2">
                    switch to the dedicated pool
                  </Typography>
                  <SwapPoolToggleButton />
                </Stack> */}
              </Stack>

              <SectionNftPicker />
            </Container>
          </MainLayout>
        </Page>
      </SelectedNftProvider>
    </SwapPoolProvider>
  );
}

export default SwapShop;
