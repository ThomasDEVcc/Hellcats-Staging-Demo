import { refreshMetadataForToken } from "../../../lib/refreshMetadataForToken";

export default async function handle(req, res) {
    let tokenId = req.query.tokenId;
    console.log("refreshing metadata for token", tokenId)
    if(tokenId == undefined) {
        return res.status(500).json("Error no tokenId");
    }
    refreshMetadataForToken(tokenId);
    return res.status(201).json("ok");
}