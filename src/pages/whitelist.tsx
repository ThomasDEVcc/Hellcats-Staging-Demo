//make a simple page using the current layout with the header
//have just a simple heading with 2 input fields and a button
//first input field is for the the polygon address, after user inputs & sends it
//check inside the whitelist table if the address is already whitelisted and how many spots/type they have
//if they have at least 1 spot, then display a message saying they are whitelisted and ask them to input their BTC address
//in the second input field and click the button to send it
import MainLayout from "@/layouts/main";
import { ReactNode } from "react";
import parse from "html-react-parser";
import { useState } from "react";
import "tailwindcss/tailwind.css";
import React from "react";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

export function CenterContainerWithTitle(props: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <div className="justify-center text-center min-h-[65vh] max-w-[90vw] items-center flex flex-col mx-auto ">
      <h1 className="text-xl md:text-2xl lg:text-3xl font-bold mt-10  text-[#c6061e]">{parse(props.title)}</h1>
      <p className="my-3">{parse(props.subtitle)}</p>
      {props.children}
    </div>
  );
}

export default function WhitelistPage() {
  const [mainText, setMainText] = useState("Verify your wallet address to see if you are whitelisted");
  const [polygonAddress, setPolygonAddress] = useState<string>("");
  const [btcAddress, setBtcAddress] = useState<string>("");
  const { address: wallet } = useDemoAccount();

  async function handleForm(e: React.SyntheticEvent) {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      polygonAddress: { value: string };
      btcAddress: { value: string };
    };

    const polygonAddress = target?.polygonAddress?.value;
    const btcAddress = target?.btcAddress?.value;

    if (btcAddress) {
      if (btcAddress.length !== 62) {
        setMainText("Invalid BTC ordinals address, please try again!");
        return;
      } else {
        setBtcAddress(btcAddress);
        handleBtcAddress(btcAddress);
        return;
      }
    }

    if (polygonAddress) {
      console.log(polygonAddress);
      if (polygonAddress.length !== 42) {
        setMainText("Invalid Polygon address, please try again!");
        return;
      } else {
        //check if they are connected with this address
        if (wallet?.toLowerCase() !== polygonAddress.toLowerCase()) {
          setMainText("Please connect with the wallet address you entered!");
          return;
        }
        setPolygonAddress(polygonAddress);
        handlePolygonAddress(polygonAddress);
      }
    }
  }

  async function handlePolygonAddress(polygonAddress: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/whitelist/checkAddress?polygonAddress=${polygonAddress}`);
    try {
      const data = await response.json();
      if (data.whitelistInfo) {
        const whitelistSpots = data.whitelistInfo.whitelist_spots;
        const freeMintSpots = data.whitelistInfo.free_mint_spots;
        if (whitelistSpots > 0 && freeMintSpots > 0) {
          const multipleSpots = whitelistSpots > 1 ? "spots" : "spot";
          const multipleFreeSpots = freeMintSpots > 1 ? "spots" : "spot";
          setMainText(
            `Congratulations! <br/> You are whitelisted for BTC HellCats with ${whitelistSpots} ${multipleSpots} and ${freeMintSpots} free mint ${multipleFreeSpots}! <br/>  Please enter your BTC ordinals address below to claim your spots!`
          );
        } else if (whitelistSpots > 0 || freeMintSpots == 0) {
          setMainText(
            `Congratulations! <br/> You are whitelisted for BTC HellCats with ${data.whitelistInfo.whitelist_spots} spots! <br/>  Please enter your BTC ordinals address below to claim your spots!`
          );
        } else {
          setMainText(`Sorry, you are not whitelisted for BTC HellCats!`);
        }
      } else {
        setMainText(`Sorry, you are not whitelisted for BTC HellCats!`);
      }
    } catch (error) {
      console.log(error);
    }
  }

  async function handleBtcAddress(btcAddress: string) {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_PREFIX}/api/whitelist/saveAddress?polygonAddress=${polygonAddress}&btcAddress=${btcAddress}`
    );
    try {
      const data = await response.json();
      if (data.whitelistInfo) {
        const btcAddress = data.whitelistInfo.btc_address;
        if (btcAddress == null) {
          setMainText(`Sorry, something went wrong!`);
          return;
        }
        setMainText(`Congratulations! <br/> Your BTC ordinals address has been saved! <br/>  See you on the moon!`);
      } else {
        setMainText(`Sorry, something went wrong!`);
      }
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <MainLayout>
      <CenterContainerWithTitle title="HellCats Whitelist" subtitle={mainText}>
        <>
          {!mainText.includes("Sorry") && (
            <>
              <form
                autoComplete="off"
                onSubmit={(e) => {
                  handleForm(e);
                }}
                className="align-center m-auto mt-5 mb-0 flex max-w-[100%] min-w-[330px] flex-col justify-center text-sm"
              >
                {mainText.includes("Congratulations") ? (
                  <>
                    {!btcAddress && (
                      <input
                        className="my-3 mt-0 mb-8 text-center border border-black p-2 px-4"
                        type="text"
                        name="btcAddress"
                        placeholder="Enter your BTC ordinals address"
                        required
                      />
                    )}
                  </>
                ) : (
                  <input
                    required
                    className="my-3 mt-0 mb-8 text-center border border-black p-2 px-4"
                    type="text"
                    placeholder="Enter your Polygon wallet"
                    name="polygonAddress"
                  />
                )}

                {!btcAddress && (
                  <button className="mx-auto bg-[#c6061e] p-2 px-10 uppercase text-white  text-sm" style={{ fontFamily: "AkiraExpanded" }}>
                    Submit
                  </button>
                )}
              </form>
            </>
          )}
        </>
      </CenterContainerWithTitle>
    </MainLayout>
  );
}
