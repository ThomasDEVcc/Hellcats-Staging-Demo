// next
// @mui
import { AppBar, Box, Container, Toolbar } from "@mui/material";
import { styled } from "@mui/material/styles";
// hooks
import useResponsive from "@/hooks/useResponsive";
import useOffSetTop from "@/hooks/useOffSetTop";
// utils
// config
import { HEADER } from "@/config";
// components
import Logo from "@/components/Logo";
import SocialsButton from "@/components/SocialsButton";
//
import navConfig from "@/layouts/main/MenuConfig";
import MenuDesktop from "@/layouts/main/MenuDesktop";
import MenuMobile from "@/layouts/main/MenuMobile";

import ConnectButton from "@/components/connect_button.js";
import DemoModeToggle from "@/components/DemoModeToggle.jsx";
import { CSSTransitionGroup } from "react-transition-group";
import CartOverlay from "@/components/CartOverlay.jsx";
import { useState } from "react";

// ----------------------------------------------------------------------

const ToolbarStyle = styled(Toolbar)(({ theme }) => ({
  height: HEADER.MOBILE_HEIGHT,
  transition: theme.transitions.create(["height", "background-color"], {
    easing: theme.transitions.easing.easeInOut,
    duration: theme.transitions.duration.shorter,
  }),
  backgroundColor: theme.palette.background.default,
  [theme.breakpoints.up("md")]: {
    height: HEADER.MAIN_DESKTOP_HEIGHT,
  },
}));

const ToolbarShadowStyle = styled("div")(({ theme }) => ({
  left: 0,
  right: 0,
  bottom: 0,
  height: 24,
  zIndex: -1,
  margin: "auto",
  borderRadius: "50%",
  position: "absolute",
  width: `calc(100% - 48px)`,
  boxShadow: theme.customShadows.z8,
}));

// ----------------------------------------------------------------------

export default function MainHeader(props) {
  const isOffset = useOffSetTop(HEADER.MAIN_DESKTOP_HEIGHT);
  const isDesktop = useResponsive("up", 1050);

  const [cartVisible, setCartVisible] = useState(false);

  const { home } = props;

  return (
    <>
      <AppBar sx={{ boxShadow: 0, bgcolor: "transparent", zIndex: "70" }}>
        <ToolbarStyle disableGutters className={home ? "headerOnHomepage" : ""}>
          <Container
            maxWidth={false}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexDirection: {
                xs: "row-reverse",
                sm: "row-reverse",
                md: "row",
              },
            }}
          >
            <Box
              sx={{
                backgroundColor: "white",
                textAlign: "center",
                borderRadius: "12px",
                px: 1,
                py: 0.1,
              }}
            >
              <Logo withText />
            </Box>

            <Box sx={{ flexGrow: 1.4 }} />

            {isDesktop && <MenuDesktop home={home} navConfig={navConfig} />}

            <Box sx={{ flexGrow: 1 }} />

            {isDesktop && <SocialsButton rowSx={{ mr: 2 }} hoverColor setCartVisible={setCartVisible} />}

            {isDesktop && <DemoModeToggle />}

            {isDesktop && <ConnectButton />}

            {!isDesktop && <MenuMobile home={home} navConfig={navConfig} setCartVisible={setCartVisible} />}
          </Container>
        </ToolbarStyle>

        {isOffset && <ToolbarShadowStyle />}
      </AppBar>
      <CSSTransitionGroup transitionName="animationRight" transitionEnterTimeout={300} transitionLeaveTimeout={300}>
        {cartVisible && <CartOverlay setCartVisible={setCartVisible} />}
      </CSSTransitionGroup>
    </>
  );
}
