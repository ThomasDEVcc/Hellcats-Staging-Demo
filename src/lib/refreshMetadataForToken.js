
const hellcatsContractAddress = "0x09421f533497331e1075fdca2a16e9ce3f52312b";

export function refreshMetadataForToken(tokenId) {
  let sitesToPOST = [
    {
      url: "https://planet.oneplanetnft.cloud/nft/update-metadata",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "PLANET-API-KEY": "zLKZdA6MQUWXfDwE",
      },
    },
  ];

  let sitesToGET = [
    {
      url: `https://polygon-api.magiceden.io/v2/xc/tokens/polygon/${hellcatsContractAddress}/${tokenId}` ,
      headers: {
        "Content-Type": "application/json",
      },
    },
    {
      url: `https://deep-index.moralis.io/api/v2/nft/${hellcatsContractAddress}/${tokenId}/metadata/resync?chain=polygon&mode=sync`,
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": process.env.MORALIS_API_KEY,
        "accept": "application/json",
      },
    }
    ];

  sitesToPOST.forEach((site) => {
    callRefreshMetadataForToken(site.url, site.headers, tokenId);
  });

  sitesToGET.forEach((site) => {
    callRefreshMetadataForToken(site.url, site.headers);
  });
}

function callRefreshMetadataForToken(url, headers, tokenId) {

  if(!tokenId){
    let tokenIdTemp = url.split("/").pop() || tokenId;
    let options = {
      method: "GET",
      headers: headers,
    };
    fetch(url, options)
      .then((response) => response.json())
      .then(() => console.log("Succesfully refreshed metadata for hellcats ", tokenIdTemp, " on ", url))
      .catch((error) => console.log("Error while refreshing metadata", error));
    return;
  }
  let params = {
    contractAddress: hellcatsContractAddress,
    tokenId: tokenId,
  };
  const refreshToken = new URLSearchParams();
  for (const prop in params) {
    refreshToken.set(prop, params[prop]);
  }
  let options = {
    method: "POST",
    headers: headers,
    body: refreshToken,
  };
  fetch(url, options)
    .then((response) => response.json())
    .then(() => console.log("Succesfully refreshed metadata for hellcats ", tokenId, " on ", url))
    .catch((error) => console.log("Error while refreshing metadata", error));
}
