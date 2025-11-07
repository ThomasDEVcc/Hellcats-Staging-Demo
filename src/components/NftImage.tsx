import { defaultBorderRadius } from "@/config"
import { NftData } from "@/types/nft"

function NftImage({ nftData }: { nftData: NftData }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={nftData.image}
      alt={`${nftData.name}`}
      style={{
        aspectRatio: "1/1",
        borderRadius: defaultBorderRadius + "px",
      }}
    />
  )
}

export default NftImage
