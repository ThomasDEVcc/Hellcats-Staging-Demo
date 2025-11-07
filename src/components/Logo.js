import NextLink from "next/link"
import PropTypes from "prop-types"
import { forwardRef } from "react"
// @mui
import { Box } from "@mui/material"

const SIZE = 50

// ----------------------------------------------------------------------

// eslint-disable-next-line react/display-name
const Logo = forwardRef(({ disabledLink = false, sx }, ref) => {
  const logo = (
    <Box
      component="img"
      src={process.env.NEXT_PUBLIC_PREFIX + "/images/v2/hellcats_logo.png"}
      alt="logo"
      ref={ref}
      sx={{
        width: "auto!important",
        height: SIZE,
        cursor: "pointer",
        display: "inline-block!important",
        margin: "auto",
        ...sx,
      }}
    ></Box>
  )

  if (disabledLink) {
    return <>{logo}</>
  }

  return (
    <NextLink href="/" sx={{ cursor: "pointer" }} style={{textAlign:"center"}}>
      {logo}
    </NextLink>
  )
})

Logo.propTypes = {
  disabledLink: PropTypes.bool,
  withText: PropTypes.bool,
  sx: PropTypes.object,
}

export default Logo
