import { Notify } from "notiflix/build/notiflix-notify-aio";


async function handleSubmitAddSpecial(event) {
  event.preventDefault();
  let wallet = event.target.wallet.value;
  let pointsToAdd = event.target.pointsToAdd.value;

  try {
    let dataToSend = {
      wallet,
      pointsToAdd,
    };
    const endpoint = process.env.NEXT_PUBLIC_PREFIX + "/api/helpers/modifySpecialPointsSecr";
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToSend),
    };
    const response = await fetch(endpoint, options);
    const result = await response.json();
    if (result.response == "failed" || result.response == "error") {
      Notify.warning("Failed to modify, maybe wrong wallet address or no NFTs owned by this wallet");
    } else {
      alert("Success! Refresh page to see changes.");
      event.target.wallet.value = "";
      event.target.pointsToAdd.value = "";
    }
  } catch (error) {
    Notify.warning("Error updating points");
    console.log(error);
  }
}
function AddSpecialPoints() {
  return (
    <form onSubmit={handleSubmitAddSpecial} style={{ textAlign: "center" }}>
      <label style={{ margin: "10px", display: "inline-block" }}>Add $TMT special bound points </label>
      <br />
      <input type="text" placeholder="Enter wallet" name="wallet" minLength={42} maxLength={42} required />
      <input type="number" placeholder="Special Points to add" name="pointsToAdd" min="0" step="1" required />
      <br />
      <br />
      <button className="defaultButton" type="submit" style={{ background: "#c0c0c0", color: "#fff", fontWeight: "bold", padding: "10px" }}>
        Add special points
      </button>
    </form>
  );
}
async function handleSubmitAdd(event) {
  event.preventDefault();
  let wallet = event.target.wallet.value;
  let pointsToAdd = event.target.pointsToAdd.value;

  try {
    let dataToSend = {
      wallet,
      pointsToAdd,
    };
    const endpoint = process.env.NEXT_PUBLIC_PREFIX + "/api/helpers/modifyPointsSecr";
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToSend),
    };
    const response = await fetch(endpoint, options);
    const result = await response.json();
    if (result.response == "failed" || result.response == "error") {
      Notify.warning("Failed to modify, maybe wrong wallet address or no NFTs owned by this wallet");
    } else {
      alert("Success! Refresh page to see changes.");
      event.target.wallet.value = "";
      event.target.pointsToAdd.value = "";
    }
  } catch (error) {
    Notify.warning("Error updating points");
    console.log(error);
  }
}
function AddPoints() {
  return (
    <form onSubmit={handleSubmitAdd} style={{ textAlign: "center" }}>
      <label style={{ margin: "10px", display: "inline-block" }}>Add $TMT normal points </label>
      <br />
      <input type="text" placeholder="Enter wallet" name="wallet" minLength={42} maxLength={42} required />
      <input type="number" placeholder="Normal Points to add" name="pointsToAdd" min="0" step="1" required />
      <br />
      <br />
      <button className="defaultButton" type="submit" style={{ background: "#c0c0c0", color: "#fff", fontWeight: "bold", padding: "10px" }}>
        Add normal points
      </button>
    </form>
  );
}

async function handleSubmitTakePoints(event) {
  event.preventDefault();
  let wallet = event.target.wallet.value;
  let pointsToTake = event.target.pointsToTake.value;

  try {
    let dataToSend = {
      wallet,
      pointsToTake,
    };
    const endpoint = process.env.NEXT_PUBLIC_PREFIX + "/api/helpers/takePointsSecr";
    const options = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(dataToSend),
    };
    const response = await fetch(endpoint, options);
    const result = await response.json();
    if (result.response == "failed" || result.response == "error") {
      Notify.warning("Failed to modify, maybe wrong wallet address or no NFTs owned by this wallet");
    } else {
      alert("Success! Refresh page to see changes.");
      event.target.wallet.value = "";
      event.target.pointsToTake.value = "";
    }
  } catch (error) {
    Notify.warning("Error updating points");
    console.log(error);
  }
}
function TakePoints() {
  return (
    <form onSubmit={handleSubmitTakePoints} style={{ textAlign: "center" }}>
      <label style={{ margin: "10px", display: "inline-block" }}>Remove $TMT normal points </label>
      <br />
      <input type="text" placeholder="Enter wallet to spend" name="wallet" minLength={42} maxLength={42} required />
      <input type="number" placeholder="Normal Points to SPEND" name="pointsToTake" min="0" step="1" required />
      <br />
      <br />
      <button className="defaultButton" type="submit" style={{ background: "#c0c0c0", color: "#fff", fontWeight: "bold", padding: "10px" }}>
        Take (spend) normal points for user DANGER
      </button>
    </form>
  );
}
export default function HomeTab() {
  return (
    <div style={{ textAlign: "center" }}>
      <h1>Home</h1>
      <h2>Add points</h2>
      <AddSpecialPoints />
      <br />
      <br />
      <AddPoints />
      <br />
      <br/>
      <TakePoints />
    </div>
  );
}
