import PropTypes from "prop-types";
// @mui
import { alpha } from "@mui/material/styles";
import { Link, Stack, Tooltip, IconButton } from "@mui/material";
//
import Iconify from "./Iconify";

// ----------------------------------------------------------------------

SocialsButton.propTypes = {
  initialColor: PropTypes.bool,
  hoverColor: PropTypes.bool,
  links: PropTypes.objectOf(PropTypes.string),
  simple: PropTypes.bool,
  sx: PropTypes.object,
  rowSx: PropTypes.object,
};

export default function SocialsButton({ initialColor = false, hoverColor = false, sx, rowSx, setCartVisible, setDrawerOpen, ...other }) {
  const SOCIALS = [
    {
      name: "Twitter",
      icon: "carbon:logo-twitter",
      socialColor: "#00AAEC",
      path: process.env.NEXT_PUBLIC_TWITTER_LINK,
    },
    {
      name: "Discord",
      icon: "carbon:logo-discord",
      socialColor: "#7289DA",
      path: process.env.NEXT_PUBLIC_DISCORD_LINK,
    },
    {
      name: "Medium",
      icon: "carbon:logo-medium",
      socialColor: "#00AB6C",
      path: process.env.NEXT_PUBLIC_MEDIUM_LINK,
    },
    // {
    //   name: "Cart",
    //   icon: "material-symbols:shopping-cart",
    //   socialColor: "#C6061E",
    //   sameTab: true,
    //   path: `${process.env.NEXT_PUBLIC_PREFIX}/cart`,
    // },
  ];

  function handleCartClick() {
    setCartVisible(true);
    //check if setDrawerOpen is defined
    if (setDrawerOpen) {
      setDrawerOpen(false);
    }
  }

  return (
    <Stack direction="row" flexWrap="wrap" alignItems="center" sx={rowSx} spacing={0.5} style={{ minWidth: "156px" }}>
      {SOCIALS.map((social) => {
        const { name, icon, path, socialColor } = social;
        if (!path) return;

        return (
          <Link key={name} href={path} {...(social?.sameTab ? {} : { target: "_blank", rel: "noreferrer" })}>
            <Tooltip title={name} placement="top">
              <IconButton
                color="text.primary"
                sx={{
                  ...(initialColor && {
                    color: socialColor,
                    "&:hover": {
                      bgcolor: alpha(socialColor, 0.08),
                    },
                  }),
                  ...(hoverColor && {
                    "&:hover": {
                      color: socialColor,
                      bgcolor: alpha(socialColor, 0.08),
                    },
                  }),
                  ...sx,
                }}
                {...other}
                onClick={() => (setDrawerOpen && setDrawerOpen(false))}
              >
                <Iconify icon={icon} sx={{ width: 20, height: 20 }} style={{ color: "#2C363F" }} />
              </IconButton>
            </Tooltip>
          </Link>
        );
      })}
      <Tooltip title={name} placement="top">
        <IconButton onClick={handleCartClick} color="text.primary" {...other}>
          <Iconify icon={"material-symbols:shopping-cart"} sx={{ width: 20, height: 20 }} style={{ color: "#2C363F" }} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}
