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
import { CenterContainerWithTitle } from "./whitelist";

export default function BitCats() {
  async function handleForm(e: React.SyntheticEvent) {
    e.preventDefault();
    const target = e.target as typeof e.target & {
      inscriptionId: { value: string };
    };

    const inscriptionId = target?.inscriptionId?.value;

        //http://localhost:3010/hellcats/api/downloadBitcat?id=21734217
    const linkToDownload = process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/downloadBitcat?id="+inscriptionId
    //open above link in a new tab
    window.open(linkToDownload, "_blank");
  }

  return (
    <MainLayout>
      <CenterContainerWithTitle title="BitCats HQ Downloader" subtitle={"Enter your inscription ID and press download to receive the high quality version of your BitCat!"}>
        <>
          <form
            autoComplete="off"
            onSubmit={(e) => {
              handleForm(e);
            }}
            className="align-center m-auto mt-5 mb-0 flex max-w-[100%] min-w-[330px] flex-col justify-center text-sm"
          >
            <input
              required
              className="my-3 mt-0 mb-8 text-center border border-black p-2 px-4"
              type="text"
              placeholder="Enter your Inscription id"
              name="inscriptionId"
            />

            <button className="mx-auto bg-[#c6061e] p-2 px-10 uppercase text-white  text-sm" style={{ fontFamily: "AkiraExpanded" }}>
              download
            </button>
          </form>
        </>
      </CenterContainerWithTitle>
    </MainLayout>
  );
}
