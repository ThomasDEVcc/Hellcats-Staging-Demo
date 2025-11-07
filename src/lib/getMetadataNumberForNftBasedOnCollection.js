export default function getMetadataNumberForNftBasedOnCollection(which_collection, parsed_Metadata) {
    let nft_metadata_number = 0;
  
    if (parsed_Metadata === null) return;
    try {
      if (which_collection === "hellhounds") {
        try {
          nft_metadata_number = parsed_Metadata.image.split("/images/")[1].replace(".png", "");
        } catch (error) {
          nft_metadata_number = 7777;
        }
      }
      if (which_collection === "hellcats") {
        try {
          nft_metadata_number = parsed_Metadata.name.split("HellCat ")[1].replace("#", "");
        } catch (error) {
          nft_metadata_number = 8888;
        }
      }
    } catch (error) {
      console.log("Error on parsing metadata, the intermittent error on Moralis API, try again later " + new Date().toString());
      console.log("this is parsed metadata below");
      console.log(parsed_Metadata);
      console.log(error);
    }
    return nft_metadata_number;
  }