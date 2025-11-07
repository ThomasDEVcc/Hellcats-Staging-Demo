import { useState, useEffect } from "react";
import styles from "../styles/tabs.module.css";
import { Statsbox } from "./statsbox";
import { LatestItem } from "./LatestItem";
import { useMediaQuery } from "react-responsive";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

function RecentPurchases(props) {
  const latestPurchases = props.latestPurchases;
  return (
    <div className="statsboxContainer purchasedItems">
      {latestPurchases.map((element, index) => {
        if (element?.title) {
          let userFriendlyItemName;
          let img_name = element?.image.split(",")[0];
          if (element?.type === "raffle") {
            userFriendlyItemName = element?.amount > 1 ? "tickets" : "ticket";
          }
          if (element?.type === "merch") {
            userFriendlyItemName = element?.amount > 1 ? "items" : "item";
          }
          let subtitle = element.amount + " " + element?.type + " " + userFriendlyItemName;
          return <LatestItem key={index} img={img_name} title={element.title} subtitle={subtitle} />;
        }
      })}
    </div>
  );
}
function NoRecentPurchases() {
  return (
    <div className={styles.noRecentPurchases}>
      <p className="defaultParagraph">No items to display. Wallet not connected or no purchases.</p>
    </div>
  );
}

export default function DashboardTab(props) {
  const { address: wallet } = useDemoAccount();
  const Desktop = useMediaQuery({ query: "(min-width: 1000px)" });
  const Mobile = useMediaQuery({ query: "(max-width: 999.9px)" });

  const [hasLatestPurchase, setHasLatestPurchase] = useState(false);
  const [latestPurchases, setLatestPurchases] = useState([]);
  const [personalStats, setPersonalStats] = useState([]);

  useEffect(() => {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("getLatestPurchases with wallet " + wallet);
      const controller = new AbortController();
      const signal = controller.signal;

      const getLatestPurchases = async () => {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/getLatestPurchases?wallet=${wallet}`, { signal });
          const data = await response.json();
          if (data) {
            if (data[0] !== undefined) {
              if (data[0][0] !== undefined) {
                if (data[0][0]?.id > 0) {
                  setHasLatestPurchase(true);
                  let firstFour = data[0].slice(0, 4);
                  setLatestPurchases(firstFour);
                } else {
                  setHasLatestPurchase(false);
                  setLatestPurchases([]);
                }
              } else {
                setHasLatestPurchase(false);
                setLatestPurchases([]);
              }
            }
          } else {
            setHasLatestPurchase(false);
            setLatestPurchases([]);
          }
        } catch (error) {
          // Ignore abort errors
          if (error.name !== 'AbortError') {
            console.log(error);
          }
        }
      };
      getLatestPurchases();

      return () => controller.abort();
    } else {
      setHasLatestPurchase(false);
      setLatestPurchases([]);
    }
  }, [wallet]);

  useEffect(() => {
    if (wallet?.length === 42) {
      if (process.env.NEXT_PUBLIC_BUILD_ENVIRONMENT === "development") console.log("getPersonalStats with wallet " + wallet);

      const controller = new AbortController();
      const signal = controller.signal;

      const getPersonalStats = async () => {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/getPersonalStats?wallet=${wallet}`, { signal });
          const data = await response.json();
          if (data?.userData?.wallet > 20) {
            setPersonalStats(data);
          } else {
            setPersonalStats([]);
          }
        } catch (error) {
          // Ignore abort errors
          if (error.name !== 'AbortError') {
            console.log(error);
          }
        }
      };
      getPersonalStats();

      return () => controller.abort();
    } else {
      setPersonalStats([]);
    }
  }, [wallet]);

  let TMTEarnedDaily = personalStats?.userData?.TMTEarnedDaily === null ? "0" : personalStats?.userData?.TMTEarnedDaily;
  let TMTbalance = personalStats?.userData?.TMTbalance === null ? "0" : personalStats?.userData?.TMTbalance;
  let totalTMTBurned = personalStats?.userData?.totalTMTBurned === null ? "0" : personalStats?.userData?.totalTMTBurned;
  let maxTMTavailable = personalStats?.userData?.maxTMTAvailable === null ? "0" : personalStats?.userData?.maxTMTAvailable;

  return (
    <div>
      <div className={styles.dashboardContainers}>
        <h5>ALL SYSTEM STATS</h5>
        <div className="statsboxContainer">
          <Statsbox title="Total NFTs Staked" value={props.props.total_nfts_staked} suffix="%" />
          <Statsbox title="HellCats Staked" value={props.props.total_hellcats_staked} suffix="%" />
          <Statsbox title="HellHounds Staked" value={props.props.total_hellhounds_staked} suffix="%" />
          <Statsbox
            title="Circulating Supply"
            value={props.props.total_points_staked}
            suffix="$TMT"
            overlay={`Total burned ${props.props.total_points_burned} $TMT (unstaking, listing, transferring, spending in marketplace)`}
          />
        </div>
      </div>
      <div className={styles.dashboardContainers}>
        <h5>PERSONAL STATS</h5>
        <div className="statsboxContainer">
          <Statsbox
            title="$TMT earned daily"
            value={TMTEarnedDaily}
            suffix="$TMT"
            overlay="$TMT points earned daily for all staked HellCats & HellHounds NFTs owned by this wallet. Original HellHounds receive 3 $TMT, Original Hellcats 6 $TMT, Unique HellHounds receive 8 $TMT, Upgraded HellCats 15 $TMT, Unique HellCats receive 24 $TMT daily."
          />
          <Statsbox
            title="$TMT balance"
            value={TMTbalance}
            suffix="$TMT"
            overlay="Current $TMT balance earned by all staked HellCats & HellHounds."
          />
          <Statsbox
            title="$TMT burned"
            value={totalTMTBurned}
            suffix="$TMT"
            overlay="Total $TMT burned by this wallet, either by unstaking, listing for sale, transferring or spending points in marketplace."
          />
          {Desktop && (
            <Statsbox
              title="Your Max $TMT"
              value={maxTMTavailable}
              suffix="$TMT"
              overlay="The amount of $TMT you can hold is capped by the # of NFTs you’ve staked. HellHound 333 $TMT, Unique HellHound 666 $TMT, Original HellCat NFT 666 $TMT, Upgraded HellCat 999 $TMT, Unique HellCat 1332 $TMT"
            />
          )}
          {Mobile && <Statsbox title="Your Max $TMT" value={maxTMTavailable} suffix="$TMT" />}
        </div>
      </div>
      <div className={styles.dashboardContainers + " " + styles.latestPurchasesContainer}>
        <h5>LATEST PURCHASED ITEMS</h5>
        {hasLatestPurchase ? <RecentPurchases latestPurchases={latestPurchases} /> : <NoRecentPurchases />}
      </div>
    </div>
  );
}
