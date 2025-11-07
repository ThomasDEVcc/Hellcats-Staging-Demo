import * as React from "react"
import ToggleButton from "@mui/material/ToggleButton"
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup"
import { Divider, styled } from "@mui/material"
import useSwapPool from "@/hooks/useSwapPool"
import { NftType } from "@/types/nft"
Divider;
const StyledToggleButtonGroup = styled(ToggleButtonGroup)(({ theme }) => ({
  border: "1px solid",
  borderColor: theme.palette.divider,
  borderRadius: 30,
  "& .MuiToggleButtonGroup-grouped": {
    color: theme.palette.text.primary,
    width: 120,
    border: 0,
    "&.Mui-disabled": {
      border: 0,
    },
    "&.Mui-selected": {
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
    },
    '&[aria-pressed="true"]': {
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
    },
    "&:not(:first-of-type)": {
      borderRadius: "0 30px 30px 0",
    },
    "&:first-of-type": {
      borderRadius: "30px 0 0 30px",
    },
  },
}))

export default function SwapPoolToggleButton() {
  const { nftType, setNftType } = useSwapPool()

  const handleAlignment = (
    _event: React.MouseEvent<HTMLElement>,
    newValue: NftType | null
  ) => {
    if (newValue != null) {
      // enforce value
      setNftType(newValue)
    }
  }

  return (
    <StyledToggleButtonGroup
      value={nftType}
      color="primary"
      size="small"
      exclusive
      onChange={handleAlignment}
      aria-label="text alignment"
    >
      <ToggleButton value={NftType.HellCat} aria-label="centered">
        HellCats
      </ToggleButton>

      {/* <Divider
        flexItem
        orientation="vertical"
        sx={{ my: 0.5, width: "1px !important", bgcolor: "divider" }}
      /> */}

      <ToggleButton value={NftType.HellHound} aria-label="centered">
        HellHounds
      </ToggleButton>
    </StyledToggleButtonGroup>
  )
}
