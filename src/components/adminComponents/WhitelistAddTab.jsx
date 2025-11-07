export default function WhitelistTab() {
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Whitelist Add Tab</h1>
      <WhitelistAddTab />
    </div>
  );
}

function WhitelistAddTab() {

  const uploadToServer = async (event) => {
    event.preventDefault();
    const whitelistData = {
      btc_address: event.target.btc_address.value,
      whitelistSpots: event.target.whitelistSpots.value,
      freeMintSpot: event.target.freeMintSpot.value,
    };

    const body = new FormData();
    console.log(body)
    body.append("whitelistData", JSON.stringify(whitelistData));
    const response = await fetch(process.env.NEXT_PUBLIC_PREFIX + "/api/helpers/addBTCaddress", {
      method: "POST",
      body,
    });
    const responseDecoded = await response.json();
    if (responseDecoded?.status === "success") {
      console.log(responseDecoded)
      alert("Address uploaded successfully");
      //reload page
      window.location.reload();
    } else {
      if (responseDecoded?.error?.includes("Unique constraint failed")) {
        alert("Title already exists");
      } else {
        alert("Error uploading raffle");
      }
    }
  };

  return (
    <form onSubmit={uploadToServer}>
      <label htmlFor="btc_address">BTC address</label>&nbsp;
      <input type="text" required id="btc_address" name="btc_address" placeholder="BTC address" />
      <br />
      <br />
      <label htmlFor="whitelistSpots">Whitelist Spots</label>&nbsp;
      <input type="text" required id="whitelistSpots" name="whitelistSpots" placeholder="Whitelist Spots" />
      <br />
      <br />
      <label htmlFor="freeMintSpot">Free mint spot</label>&nbsp;
      <input type="text" required id="freeMintSpot" name="freeMintSpot" placeholder="Free mint spots" />
      <br />
      <br />
    
      <button className="defaultButton" type="submit">
        Insert BTC Address
      </button>
      <br />
      <br />
    </form>
  );
}
