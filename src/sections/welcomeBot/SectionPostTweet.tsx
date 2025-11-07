import HomeSectionHeader from "@/components/HomeSectionHeader"
import Iconify from "@/components/Iconify"
import { defaultBorderRadius } from "@/config"
import useResponsive from "@/hooks/useResponsive"
import useSelectedNft from "@/hooks/useSelectedNft"
import useTwitterAccount from "@/hooks/useTwitterAccount"
import {
  Avatar,
  Box,
  Button,
  Card,
  Dialog,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import {  useState } from "react"
import { Notify } from "notiflix/build/notiflix-notify-aio";

/* eslint-disable react/no-unstable-nested-components  */


function PostTweetSection() {
  const isDesktop = useResponsive("up", "md")

  const { account, tweetToPost } = useTwitterAccount()
  const { nft } = useSelectedNft()

  return (
    <Box
      id="post-tweet-section"
      sx={{
        minWidth: "40%",
        maxWidth: { xs: "100%", md: "40%" },
        pt: { xs: 0, md: 2.5 },
      }}
    >
      <HomeSectionHeader
        step={3}
        title="Write down the content of the Tweet and watch its preview:"
        isActive={!!account && !!nft && !!tweetToPost}
      />

      {isDesktop ? <TwitterPostCard /> : <TwitterPostCardMobile />}
    </Box>
  )
}

const TwitterPostCard = ({ handleClose }: any) => {
  const { account, tweetToPost, setTweetToPost, postTweet } =
    useTwitterAccount()
  const { nft } = useSelectedNft()
  const currentFormattedTime = new Date().toLocaleString("en-US", {
    hour: "numeric",
    minute: "numeric",
  })
  const currentFormattedDate = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })

  const isDesktop = useResponsive("up", "md")

  const onTweetChange = (e: any) => {
    setTweetToPost(e.target.value)
  }

  const onClick = (e:any) => {
    if (handleClose) handleClose()
    if(!nft) {
      Notify.failure("Please select an NFT first")
      return
    }
    if(!tweetToPost) {
      Notify.failure("Please write a tweet first")
      return
    }
    //disable button
    e.target.disabled = true
    postTweet(nft)
  }

  const ActionButton = () => (
    <Button
      onClick={onClick}
      variant="contained"
      color="info"
      size="large"
      fullWidth
      sx={{ mt: 2 }}
      endIcon={<Iconify icon="material-symbols:play-arrow-rounded" />}
    >
      Post Tweet
    </Button>
  )

  return (
    <Box
      sx={
        isDesktop
          ? {
              mt: 3,
              p: { xs: 2, md: 3 },
              border: "2px dashed #2AABEE",
              borderRadius: defaultBorderRadius + "px",
            }
          : null
      }
    >
      <Card
        sx={(theme) => ({
          p: 3,
          backgroundColor: "background.paper",
          boxShadow: (theme as any).customShadows.card,
        })}
      >
        {isDesktop && (
          <Stack direction="row" spacing={2} alignItems="center">
            <Iconify icon="logos:twitter" width={24} />
            <Typography fontWeight={600}>Tweet</Typography>
          </Stack>
        )}

        <Stack sx={{ mt: 2 }} direction="row" alignItems="center">
          <Avatar
            sx={{ width: 50, height: 50, mr: 2 }}
            src={account?.profile_image_url}
          />
          <Stack>
            <Typography variant="subtitle1">
              {account?.username ?? "Username"}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              @{account?.username ?? "username"}
            </Typography>
          </Stack>
        </Stack>

        <TextField
          sx={{ mt: 2 }}
          variant="standard"
          InputProps={{
            disableUnderline: true,
          }}
          fullWidth
          multiline
          rows={2}
          // placeholder="Please write the tweet here and win a reward..."
          onChange={onTweetChange}
          defaultValue={tweetToPost}
          spellCheck={false}
        />

        <Box
          component="img"
          src={nft?.image}
          sx={{
            mt: 4,
            width: "100%",
            aspectRatio: "1/1",
            bgcolor: "background.neutral",
            borderRadius: defaultBorderRadius + "px",
          }}
        />

        <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
          {currentFormattedTime + " | " + currentFormattedDate}
        </Typography>

        {!isDesktop && <ActionButton />}
      </Card>

      {isDesktop && <ActionButton />}
    </Box>
  )
}

const TwitterPostCardMobile = () => {
  const { tweetToPost, setTweetToPost } = useTwitterAccount()
  const [modalOpen, setModalOpen] = useState(false)

  const handleClose = () => {
    setModalOpen(false)
  }

  const onTweetChange = (e: any) => {
    setTweetToPost(e.target.value)
  }

  function tryOpenModal() {
    if (tweetToPost) setModalOpen(true)
  }

  return (
    <>
      <Card sx={{ mt: 2 }}>
        <TextField
          fullWidth
          multiline
          rows={14}
          // placeholder="Please write the tweet here and win a reward..."
          onChange={onTweetChange}
          defaultValue={tweetToPost}
        />
      </Card>

      <Button
        onClick={tryOpenModal}
        variant="contained"
        color="info"
        size="large"
        fullWidth
        sx={{ mt: 2 }}
      >
        Show Preview
      </Button>

      {modalOpen && (
        <Dialog open onClose={handleClose} maxWidth="md" fullWidth>
          <TwitterPostCard handleClose={handleClose} />
        </Dialog>
      )}
    </>
  )
}

export default PostTweetSection
