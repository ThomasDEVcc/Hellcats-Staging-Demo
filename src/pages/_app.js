import "../styles/globals.css";
import "../styles/fonts.css";
import Head from "next/head";
import dynamic from "next/dynamic";
import React, { useState, useEffect } from "react";
import Script from "next/script";
import { Provider } from "react-redux";
import { store } from "../redux/store";
import ThemeProvider from "../theme";
import { useRouter } from "next/router";
const Menu = dynamic(() => import("@/layouts/main/MainHeader"), { ssr: false });
import { EthereumClient, w3mConnectors, w3mProvider } from "@web3modal/ethereum";
import { Web3Modal } from "@web3modal/react";
import { configureChains, createConfig, WagmiConfig } from "wagmi";
import { polygon } from "wagmi/chains";
import SignModal from "@/components/walletComponents/SignModal";
import { DemoWalletProvider } from "@/contexts/DemoWalletContext";
// import 'tailwindcss/tailwind.css'

const chains = [polygon];
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

const { publicClient } = configureChains(chains, [w3mProvider({ projectId })]);
const wagmiConfig = createConfig({
  autoConnect: true,
  connectors: w3mConnectors({ projectId, chains }),
  publicClient,
});
const ethereumClient = new EthereumClient(wagmiConfig, chains);

export default function HellCatsApp({ Component, pageProps }) {
  const router = useRouter();

  return (
    <>
      <Head>
        <title>HellCats</title>
        <meta name="description" content="HellCats official website #RAISEHELL" />

        <link rel="apple-touch-icon" sizes="76x76" href={process.env.NEXT_PUBLIC_PREFIX + "/apple-touch-icon.png?v=1"} />
        <link rel="icon" type="image/png" sizes="32x32" href={process.env.NEXT_PUBLIC_PREFIX + "/favicon-32x32.png?v=1"} />
        <link rel="icon" type="image/png" sizes="16x16" href={process.env.NEXT_PUBLIC_PREFIX + "/favicon-16x16.png?v=1"} />
        <link rel="manifest" href={process.env.NEXT_PUBLIC_PREFIX + "/site.webmanifest?v=1"} />
        <link rel="mask-icon" href={process.env.NEXT_PUBLIC_PREFIX + "/safari-pinned-tab.svg?v=1"} color="#5bbad5" />
        <link rel="shortcut icon" href={process.env.NEXT_PUBLIC_PREFIX + "/favicon.ico?v=1"} />
        <meta name="msapplication-TileColor" content="#b91d47" />
        <meta name="theme-color" content="#ffffff"></meta>
      </Head>

      <Script strategy="lazyOnload" src="https://plausible.thomasdev.io/js/plausible.js" />

      <Web3Modal
        projectId={projectId}
        ethereumClient={ethereumClient}
        themeVariables={{
          "--w3m-z-index": 99999,
        }}
      />

      <WagmiConfig config={wagmiConfig}>
        <DemoWalletProvider>
          <Provider store={store}>
              <ThemeProvider>
                <SignModal />
                {router.pathname === "/" ? <Menu home={true} /> : <Menu />}
                <div>
                  <ClientOnly>
                    <Component {...pageProps} />
                  </ClientOnly>
                </div>
              </ThemeProvider>
          </Provider>
        </DemoWalletProvider>
      </WagmiConfig>
    </>
  );
}

export function ClientOnly({ children }) {
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  if (!hasMounted) {
    return null;
  }
  return <>{children}</>;
}
