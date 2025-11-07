//make a simple page using the current layout with the header
//have just a simple heading with 2 input fields and a button
//check inside the whitelist table if the address is already whitelisted and how many spots/type they have
//if they have at least 1 spot, then display a message saying they are whitelisted and ask them to input their BTC address
//in the second input field and click the button to send it
import MainLayout from "@/layouts/main";
import { ReactNode } from "react";
import parse from "html-react-parser";
import { useState } from "react";
import "tailwindcss/tailwind.css";
import React from "react";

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
  const [mainText, setMainText] = useState("Verify your BTC ordinals address to see if you are whitelisted");
  const [btcAddress, setBtcAddress] = useState<string>("");

  async function handleForm(e: React.SyntheticEvent) {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      btcAddress: { value: string };
    };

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
  }


  async function handleBtcAddress(btcAddress: string) {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_PREFIX}/api/whitelist/checkBTCaddress?btcAddress=${btcAddress}`
    );

    try {
      const data = await response.json();
      if (data.whitelistInfo) {
        const btcAddress = data.whitelistInfo.btc_address;
        console.log('2',data.whitelistInfo)
        if (btcAddress == null) {
          setMainText(`Sorry, something went wrong!`);
          return;
        }
        const whitelist_spots = data.whitelistInfo.whitelist_spots;
        const free_mint_spots = data.whitelistInfo.free_mint_spots;
        if(whitelist_spots == 0 && free_mint_spots == 0){
          setMainText(`You have no whitelist spots!`);
        }
        if(whitelist_spots > 0 && free_mint_spots == 0){
          setMainText(`Congratulations!<br/>You are whitelisted with ${data.whitelistInfo.whitelist_spots} whitelist spot(s)!`);
        }
        if(whitelist_spots == 0 && free_mint_spots > 0){
          setMainText(`Congratulations!<br/>You are whitelisted with ${data.whitelistInfo.free_mint_spots} free mint spot(s)!`);
        }
        if(whitelist_spots > 0 && free_mint_spots > 0){
          setMainText(`Congratulations!<br/>You are whitelisted with ${data.whitelistInfo.whitelist_spots} whitelist spot(s) and ${data.whitelistInfo.free_mint_spots} free mint spot(s)!`);
        }
      } else {
        setMainText(`Sorry, something went wrong !`);
      }
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <MainLayout>
      <CenterContainerWithTitle title="Whitelist checker" subtitle={mainText}>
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
                {!btcAddress && (
                  <input
                    className="my-3 mt-0 mb-8 text-center border border-black p-2 px-4"
                    type="text"
                    name="btcAddress"
                    placeholder="Enter your BTC ordinals address"
                    required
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
