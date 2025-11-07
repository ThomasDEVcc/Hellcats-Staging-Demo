import { useState, useEffect } from "react";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import { WalletItem } from "./WalletItem";
import styles from "../styles/tabs.module.css";
import { useMediaQuery } from "react-responsive";
import StakeModal from "./StakeModal";
import { CSSTransitionGroup } from "react-transition-group";
import { useRouter } from "next/router";
import { Notify } from "notiflix/build/notiflix-notify-aio";
import parse from "html-react-parser";

export default function WalletTab() {
  const [showWallets, setShowWallets] = useState(false);
  const [fileNamesArray, setFileNamesArray] = useState([]);
  const [isWalletEmpty, setIsWalletEmpty] = useState();
  const [showStakedModal, setShowStakedModal] = useState(false);
  const router = useRouter();
  const { address: wallet } = useDemoAccount();

  const Desktop = useMediaQuery({ query: "(min-width: 1000px)" });
  const Mobile = useMediaQuery({ query: "(max-width: 999.9px)" });

  useEffect(() => {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("getWallet with wallet " + wallet);
      const controller = new AbortController();
      const signal = controller.signal;

      //fetching all NFTs from the DB
      fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/getNFTsFromDatabase?wallet=${wallet}`, { signal })
        .then((response) => response.json())
        .then((data) => {
          setFileNamesArray([]);
          if (data?.nfts?.length > 0) {
            let nfts = data.nfts;
            let tempFileNamesArray = [];

            for (let key of Object.keys(nfts)) {
              let element = nfts[key];
              let name = element.name;
              let staked = element.staked;
              let status = element.nft_status;
              let image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/${element.nft_metadata_number}.webp`;

              if (status === "not_revealed") {
                image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/unrevealed_troublemaker.webp`;
              }
              tempFileNamesArray.push({ image, name, staked, status })
            }
            setFileNamesArray(tempFileNamesArray)

            setShowWallets(true);
          } else {
            setShowWallets("false");
            setIsWalletEmpty("true");
          }
        })
        .catch((error) => {
          // Ignore abort errors
          if (error.name !== 'AbortError') {
            console.log(error);
          }
        });

      return () => controller.abort();
    } else {
      //if wallet is not connected
      setFileNamesArray([]);
      setShowWallets("false");
      setIsWalletEmpty("true");
    }
  }, [wallet]);

  useEffect(() => {
    if (fileNamesArray.length > 0) {
      setIsWalletEmpty("false");
    }
  }, [fileNamesArray]);

  async function stakeAll() {
    try {
      await fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/stakeNFTs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          wallet: wallet,
        }),
      })
        .then((response) => response.json())
        .then((data) => {
          console.log("Response:", data);
          if (data.search("Error") != -1) {
            router.reload(window.location.pathname);
            return;
          }
          setShowStakedModal(true);
          setInterval(() => {
            router.reload(window.location.pathname);
          }, 1000);
        });
    } catch (error) {
      Notify.failue("Error staking all @ File support ticket on Discord please!");
      console.log(error);
    }
  }

  return (
    <div>
      {isWalletEmpty === "true" && <EmptyWallet />}
      {isWalletEmpty === "false" && (
        <>
          {Desktop && (
            <CSSTransitionGroup transitionName="animation" transitionEnterTimeout={300} transitionLeaveTimeout={300}>
              <> {showStakedModal && <StakeModal title={"stake_all"} setShowStakedModal={setShowStakedModal} />}</>
            </CSSTransitionGroup>
          )}
          {Mobile && <>{showStakedModal && <StakeModal title={"stake_all"} setShowStakedModal={setShowStakedModal} />}</>}

          {Desktop && (
            <div className={styles.stakeAllDesktopContainer}>
              <p className="defaultParagraph">
                {fileNamesArray.length} {fileNamesArray.length > 1 ? <>Items</> : <>Item</>}
              </p>
              <button
                className="red_button"
                onClick={() => {
                  stakeAll();
                }}
              >
                STAKE ALL
              </button>
            </div>
          )}
          {Mobile && (
            <div className={styles.stakeAllMobile}>
              <button
                className="red_button"
                onClick={() => {
                  stakeAll();
                }}
              >
                STAKE ALL
              </button>
            </div>
          )}
          <div className="statsboxContainer statsboxContainerScrollable">
            {showWallets &&
              fileNamesArray.map((element, index) => {
                return <WalletItem img={element.image} title={element.name} staked={element.staked} status={element.status} key={index} />;
              })}
          </div>
        </>
      )}
    </div>
  );
}

export function EmptyWallet(props) {
  const {text} = props;
  const defaultText = "The staking system is reserved exclusively for members of HellCats &amp; HellHounds. <br/> You can find your Cats &amp; Hounds on <b>Magic Eden</b>";
  return (
    <div className={styles.emptyWallet}>
      <h2>This wallet does not hold any nfts!</h2>
      <h5>
        {parse(text || defaultText)}
      </h5>

      <div>
        <a href={process.env.NEXT_PUBLIC_BUY_HELLCATS_LINK} rel="noreferrer" target="_blank">
          BUY HELLCATS
        </a>
        <a href={process.env.NEXT_PUBLIC_BUY_HELLHOUNDS_LINK} rel="noreferrer" target="_blank">
          BUY HELLHOUNDS
        </a>
      </div>
    </div>
  );
}