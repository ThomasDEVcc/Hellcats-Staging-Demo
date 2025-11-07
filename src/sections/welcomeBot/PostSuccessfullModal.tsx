import Iconify from "@/components/Iconify";
import { Box, Button, Dialog, DialogContent, IconButton, Typography } from "@mui/material";
import useTwitterAccount from "@/hooks/useTwitterAccount"

function PostSuccessfullModal({ handleClose }: { handleClose: () => void }) {
  const { postedTweet, account} = useTwitterAccount();

  const goToTweet = () => {
    window.open(`https://twitter.com/${account?.username}/status/${postedTweet}`);
    window.location.href = process.env.NEXT_PUBLIC_PREFIX || "";
  };

  return (
    <Dialog open={true} onClose={handleClose} maxWidth={false} sx={{ maxWidth: 375, margin: "0 auto", textAlign: "center" }}>
      <Box display="flex" justifyContent="end">
        <IconButton onClick={handleClose}>
          <Iconify icon="bx:bx-x" width={38} height={38} />
        </IconButton>
      </Box>

      <DialogContent sx={{ pt: 1 }}>
        <Typography sx={(theme) => ({ fontFamily: theme.typography.h1.fontFamily, fontSize: { xs: "12px", md: "15px" } })}>Thanks for sharing</Typography>

        <Typography textTransform="uppercase" fontWeight={600} sx={{ color: "info.main", my: 3, fontSize: { xs: "12px", md: "15px"} }}>
          Your tweet has been successfully published
        </Typography>

        <Box sx={{ px: 2 }}>
          <Button
            variant="contained"
            color="info"
            fullWidth
            sx={{ fontSize: { xs: "12px" } }}
            onClick={() => {
              window.location.href = "";
            }}
          >
            Make another Tweet
          </Button>

          <Button
            variant="outlined"
            fullWidth
            sx={{ mt: 1.5, fontWeight: "normal", fontSize: { xs: "12px" } }}
            onClick={goToTweet}
          >
            View Tweet
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
}

export default PostSuccessfullModal;
