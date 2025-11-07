import React, { useState } from "react";

export default function UpgradeTab() {
  async function ManualHellcatUpgrade(tokenId) {
    let urlToPost = process.env.NEXT_PUBLIC_PREFIX + "/api/helpers/upgradeCatAdminManual";
    //make an input field that upon pressing button will send the tokenId by post to the url

    let response = await fetch(urlToPost, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        upgradeCatsArray: [
          {
            token_id: parseInt(tokenId),
          },
        ],
      }),
    });
    let data = await response.json();

    if (data) {
      alert("Successfully upgraded cat " + tokenId);
      window.location.reload();
    } else {
      alert("Failed to upgrade cat " + tokenId);
    }
  }
  const [tokenIdToUpgrade, setTokenIdToUpgrade] = useState(0);

  return (
    <div style={{ textAlign: "center" }}>
      <h1>Manual upgrade</h1>
      <form>
        <input
          type="text"
          placeholder="Enter tokenId"
          name="tokenId"
          minLength={1}
          maxLength={100}
          onChange={(event) => setTokenIdToUpgrade(event.target.value)}
          required
        />
        <button
          type="submit"
          className="defaultButton"
          onClick={() => {
            event.preventDefault();
            ManualHellcatUpgrade(tokenIdToUpgrade);
          }}
        >
          Upgrade
        </button>
      </form>
    </div>
  );
}
