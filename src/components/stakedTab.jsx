import { StakedItem } from "./StakedItem.jsx";
import { useState, useEffect } from "react";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import styles from "../styles/tabs.module.css";
import { useMediaQuery } from "react-responsive";
import { UnstakeAll } from "./UnstakeModal";
import { CSSTransitionGroup } from "react-transition-group";

export default function StakedTab() {
  const [stakedData, setStakedData] = useState([]);
  const [showStaked, setShowStaked] = useState(false);
  const [isWalletEmpty, setIsWalletEmpty] = useState();
  const [showUnstakedModal, setShowUnstakedModal] = useState(false);

  const { address: wallet } = useDemoAccount();
  const Desktop = useMediaQuery({ query: "(min-width: 1000px)" });
  const Mobile = useMediaQuery({ query: "(max-width: 999.9px)" });

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    getStakedData(wallet, signal);

    return () => controller.abort();
  }, [wallet]);

  function getStakedData(wallet, signal) {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("getStakedData with wallet " + wallet);

      //fetching all NFTs from the DB
      fetch(`${process.env.NEXT_PUBLIC_WHOLEPATH_FETCH}/api/getStakedData?wallet=${wallet}`, { signal })
        .then((response) => response.json())
        .then((data) => {
          if (data.objectToReturn?.length > 0) {
            setStakedData([]);
            for (var key of Object.keys(data.objectToReturn)) {
              let element = data.objectToReturn[key].item;
              let name = element.name;
              let pointsCap = element.points_cap;
              let accumulatedPoints = element.points_balance;
              let specialPoints = element.special_points_balance;
              let image = `${process.env.NEXT_PUBLIC_PREFIX}/nft-assets/${element.collection}/images/${element.nft_metadata_number}.webp`;
              let totalDaysInStaking = data.objectToReturn[key].totalDaysInStaking;

              setStakedData((prevState) => [
                ...prevState,
                {
                  image,
                  name,
                  totalDaysInStaking,
                  pointsCap,
                  accumulatedPoints,
                  specialPoints
                },
              ]);
            }
            if (data.objectToReturn.length >= 1) {
              setIsWalletEmpty("false");
              setShowStaked(true);
            }
          } else {
            setIsWalletEmpty("true");
            setShowStaked(false);
          }
        })
        .catch((error) => {
          // Ignore abort errors
          if (error.name !== 'AbortError') {
            console.log(error);
          }
        });
    } else {
      setIsWalletEmpty("true");
      setShowStaked(false);
    }
  }

  return (
    <div>
      {isWalletEmpty === "true" && (
        <div className={styles.emptyWallet}>
          <h2>This wallet does not have any nfts staked!</h2>
          <h5>
            The staking system is reserved exclusively for members of HellCats &amp; HellHounds. <br/> You can find your HellCats &amp; Hounds on
            <b>Magic Eden</b>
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
      )}
      {isWalletEmpty === "false" && (
        <>
          {Desktop && (
            <CSSTransitionGroup classNames="example" imeout={{ enter: 500, exit: 300 }}>
              <> {showUnstakedModal && <UnstakeAll title={"unstake_all"} setShowUnstakedModal={setShowUnstakedModal} />}</>
            </CSSTransitionGroup>
          )}
          {Mobile && <>{showUnstakedModal && <UnstakeAll title={"unstake_all"} setShowUnstakedModal={setShowUnstakedModal} />}</>}

          {Desktop && (
            <div className={styles.stakeAllDesktopContainer}>
              <p className="defaultParagraph">
                {stakedData.length} {stakedData.length > 1 ? <>Items</> : <>Item</>}
              </p>
              <button
                className="red_button"
                onClick={() => {
                  setShowUnstakedModal(true);
                }}
              >
                UNSTAKE ALL
              </button>
            </div>
          )}
          {Mobile && (
            <div className={styles.stakeAllMobile}>
              <button
                className="red_button"
                onClick={() => {
                  setShowUnstakedModal(true);
                }}
              >
                UNSTAKE ALL
              </button>
            </div>
          )}
          <div className="statsboxContainer statsboxContainerScrollable">
            {showStaked &&
              stakedData.map((element, index) => {
                return (
                  <StakedItem
                    getStakedData={getStakedData}
                    key={index}
                    img={element.image}
                    title={element.name}
                    totalDaysInStaking={element.totalDaysInStaking}
                    pointsCap={element.pointsCap}
                    specialPoints={element.specialPoints}
                    accumulatedPoints={element.accumulatedPoints}
                  />
                );
              })}
          </div>
        </>
      )}
    </div>
  );
}