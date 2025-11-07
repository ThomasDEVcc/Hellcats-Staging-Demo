// icons
import { Icon } from "@iconify/react"
// @mui
import { Box } from "@mui/material"

// ----------------------------------------------------------------------

type Props = {
  icon: string
  sx?: object | (() => object)
  [x: string]: any
}

export default function Iconify({ icon, sx, ...other }: Props) {
  return <Box component={Icon} icon={icon} sx={sx} {...other} />
}
