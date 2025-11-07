import sleep from "./sleep.js";

export async function callUpgradeBot(tokenId) {
    let url =  "https://us-east1-nfts-376023.cloudfunctions.net/upgrade-hellcat-temp";
  
    let hellcatsContractAddress = "0x09421f533497331e1075fdca2a16e9ce3f52312b";
    let params = {
      contractAddress: hellcatsContractAddress,
      tokenId: tokenId,
    };
  
    let options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(params),
    };
    await sleep(1000);
    fetch(url, options)
      .then((response) => response.text())
      .then((response) => console.log("Succesfully called upgrade bot for hellcats ", tokenId, " on ", url, response))
      .catch((error) => console.log("Error while calling upgrade bot",error));
  }
  