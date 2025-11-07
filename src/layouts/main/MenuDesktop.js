import PropTypes from "prop-types"
import { useEffect, useState } from "react"
// next
import NextLink from "next/link"
import { useRouter } from "next/router"
// @mui
import { Box, Link, Stack } from "@mui/material"
import { styled } from "@mui/material/styles"
// components

// ----------------------------------------------------------------------

/* eslint-disable no-unused-vars */
const LinkStyle = styled(Link)(({ theme }) => ({
  ...theme.typography.subtitle2,
  color: theme.palette.text.primary,
  transition: theme.transitions.create("opacity", {
    duration: theme.transitions.duration.shorter,
  }),
  "&:hover": {
    opacity: 0.48,
    textDecoration: "none",
  },
}))

// ----------------------------------------------------------------------

MenuDesktop.propTypes = {
  home: PropTypes.bool,
  isOffset: PropTypes.bool,
  navConfig: PropTypes.array,
}

export default function MenuDesktop({ isOffset, home, navConfig }) {
  const { pathname } = useRouter()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (open) {
      handleClose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  const handleOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Stack direction="row" spacing={"4vw"}>
      {navConfig.map((link) => (
        <MenuDesktopItem
          key={link.title}
          item={link}
          isOpen={open}
          onOpen={handleOpen}
          onClose={handleClose}
          isOffset={isOffset}
          home={home}
        />
      ))}
    </Stack>

    
  )
}

// ----------------------------------------------------------------------

IconBullet.propTypes = {
  type: PropTypes.oneOf(["item", "subheader"]),
}

function IconBullet({ type = "item" }) {
  return (
    <Box sx={{ width: 24, height: 16, display: "flex", alignItems: "center" }}>
      <Box
        component="span"
        sx={{
          ml: "2px",
          width: 4,
          height: 4,
          borderRadius: "50%",
          bgcolor: "currentColor",
          ...(type !== "item" && {
            ml: 0,
            width: 8,
            height: 2,
            borderRadius: 2,
          }),
        }}
      />
    </Box>
  )
}

// ----------------------------------------------------------------------

MenuDesktopItem.propTypes = {
  home: PropTypes.bool,
  isOffset: PropTypes.bool,
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onOpen: PropTypes.func,
  item: PropTypes.shape({
    path: PropTypes.string,
    title: PropTypes.string,
    children: PropTypes.array,
  }),
}

function MenuDesktopItem({ item, home, isOpen, isOffset, onOpen, onClose }) {
  const { pathname } = useRouter()

  const { title, path, children } = item

  const isActive = (path) => pathname === path

  return (
    <NextLink href={path} passHref legacyBehavior>
      <LinkStyle
        sx={{
          ...(home && { color: "common.white" }),
          ...(isOffset && { color: "text.primary" }),
          ...(isActive(path) && {
            color: "primary.main",
          }),
        }}
      >
        {title}
      </LinkStyle>
    </NextLink>
  )
}
