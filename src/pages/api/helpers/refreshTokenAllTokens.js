import { refreshMetadataForToken } from "../../../lib/refreshMetadataForToken";

export default async function handle(req, res) {

    //for all 2500 tokens
    for(let i = 1; i <= 2500; i++) {
        //wait 100ms between each call
        await new Promise(r => setTimeout(r, 100));
        refreshMetadataForToken(i);
        console.log("refreshing metadata for token", i)
    }
    console.log('done refreshing metadata for all tokens')
    
    return res.status(201).json("ok");
}