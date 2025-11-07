import { Box, Card, Typography } from "@mui/material"

const WalletDisconnectedMessage = () => {
  return (
    <Box display="flex" justifyContent="center">
      <Card
        sx={{
          display: "inline-block",
          mt: { xs: 10, md: 20 },
          py: 8,
          px: { xs: 4, md: 16 },
          textAlign: "center",
        }}
      >
        <Typography variant="h4">Your wallet is disconnected</Typography>
        <Typography sx={{ mt: 3 }}>
          In order to use the system please connect your wallet at the right top
          corner
        </Typography>
      </Card>
    </Box>
  )
}

export default WalletDisconnectedMessage
