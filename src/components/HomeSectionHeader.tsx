import { Stack, styled, Typography } from "@mui/material"
import React from "react"
import Box from "@mui/material/Box"

type StepStyledProps = {
  isActive: boolean
}

const StepStyled = styled(Box, {shouldForwardProp: (props) => props !== "isActive"})<StepStyledProps>(
  ({ theme, isActive }) => ({
    color: isActive ? "white" : theme.palette.primary.main,
    backgroundColor: isActive ? theme.palette.primary.main : "unset",
    padding: theme.spacing(0.15, 1.3),
    border: isActive
      ? "2px solid #EC132E"
      : `2px solid ${theme.palette.primary.main}`,
    borderRadius: theme.shape.borderRadius * 2,
    boxShadow: isActive ? theme.shadows[3] : "unset",
    fontWeight: 700,
    fontSize: "20px",
    fontStyle: "normal",
    fontFamily: "Arial",
  })
)

  

function HomeSectionHeader({
  step,
  title,
  isActive = true,
}: {
  step: number
  title: string
  isActive?: boolean
}) {
  return (
    <Stack
      direction={{ xs: "column", md: "row" }}
      spacing={1.7}
      alignItems="center"
    >
      <StepStyled isActive={isActive}>{step}</StepStyled>
      <Typography color="primary" textAlign={{ xs: "center", md: "start" }}>
        {title}
      </Typography>
    </Stack>
  )
}

export default HomeSectionHeader
