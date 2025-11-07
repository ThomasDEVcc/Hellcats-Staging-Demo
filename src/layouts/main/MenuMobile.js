import PropTypes from "prop-types";
import { useEffect, useState } from "react";
// next
import NextLink from "next/link";
import { useRouter } from "next/router";
// @mui
import { Box, Drawer, IconButton, List, ListItemButton, ListItemText } from "@mui/material";
import { alpha, styled } from "@mui/material/styles";
// config
import { NAVBAR } from "../../config";
// components
import Logo from "../../components/Logo";
// import ConnectButton from "@/components/ConnectButton"
import ConnectButton from "@/components/connect_button.js";
import DemoModeToggle from "@/components/DemoModeToggle.jsx";
import SocialsButton from "@/components/SocialsButton";
import hamburger from "/public/images/v2/hamburger.png";
import hamburger_homepage from "/public/images/v2/hamburger_homepage.png";
import Image from "next/image";

// ----------------------------------------------------------------------

const ListItemStyle = styled(ListItemButton)(({ theme }) => ({
  ...theme.typography.body2,
  height: NAVBAR.DASHBOARD_ITEM_ROOT_HEIGHT,
  textTransform: "capitalize",
  color: theme.palette.text.secondary,
}));

// ----------------------------------------------------------------------

MenuMobile.propTypes = {
  isOffset: PropTypes.bool,
  home: PropTypes.bool,
  navConfig: PropTypes.array,
};

function Hamburger(props) {
  const home = props.home;
  return home ? (
    <Image priority src={hamburger_homepage} alt="Open Menu" width={26} height={26} />
  ) : (
    <Image priority src={hamburger} alt="Open Menu" width={26} height={26} />
  );
}

export default function MenuMobile({ isOffset, home, navConfig, setCartVisible }) {
  const { pathname } = useRouter();

  const [open, setOpen] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (drawerOpen) {
      handleDrawerClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleOpen = () => {
    setOpen(!open);
  };

  const handleDrawerOpen = () => {
    setDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  return (
    <>
      <IconButton
        onClick={handleDrawerOpen}
        sx={{
          ml: 1,
          ...(home && { color: "common.white" }),
          ...(isOffset && { color: "text.primary" }),
        }}
      >
        <Hamburger home={home}/>
      </IconButton>

      <Drawer open={drawerOpen} onClose={handleDrawerClose} ModalProps={{ keepMounted: true }} PaperProps={{ sx: { pb: 5, width: 260 } }}>
        <>
          <Logo sx={{ mx: 2.5, my: 3 }} />

          <Box sx={{ my: 2, mb: 2.5 }} display="flex" justifyContent="center">
            <ConnectButton />
          </Box>

          <Box sx={{ my: 1, mb: 2 }} display="flex" justifyContent="center">
            <DemoModeToggle />
          </Box>

          <List disablePadding>
            {navConfig.map((link) => (
              <MenuMobileItem key={link.title} item={link} isOpen={open} onOpen={handleOpen} />
            ))}
          </List>

          <Box sx={{ my: 2 }} display="flex" justifyContent="center">
            <SocialsButton setCartVisible={setCartVisible} setDrawerOpen={setDrawerOpen} />
          </Box>
        </>
      </Drawer>
    </>
  );
}

// ----------------------------------------------------------------------

MenuMobileItem.propTypes = {
  isOpen: PropTypes.bool,
  item: PropTypes.shape({
    children: PropTypes.array,
    icon: PropTypes.any,
    path: PropTypes.string,
    title: PropTypes.string,
  }),
  onOpen: PropTypes.func,
};
/* eslint-disable no-unused-vars */
function MenuMobileItem({ item, isOpen, onOpen }) {
  const { pathname } = useRouter();
  const { title, path, icon, children } = item;

  const isActive = pathname === path;

  return (
    <NextLink href={path} passHref>
      <ListItemStyle
        sx={{
          ...(isActive && {
            color: "primary.main",
            fontWeight: "fontWeightMedium",
            bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
          }),
        }}
      >
        <ListItemText disableTypography primary={title} />
      </ListItemStyle>
    </NextLink>
  );
}
