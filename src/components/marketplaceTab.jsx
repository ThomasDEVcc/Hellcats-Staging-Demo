import SearchFormStaking from "./SearchFormStaking.jsx";
import { MarketplaceItem } from "./items.jsx";
import styles from "../styles/marketplace.module.css";
import { useSearchDebounce } from "./useSearchDebounce.js";
import { useState, useEffect } from "react";
import { useDemoAccount } from "@/contexts/DemoWalletContext";

export default function MarketplaceTab() {
  const [lowOrHighFirst, setLowOrHighFirst] = useState("newest");
  const [search, setSearch] = useSearchDebounce();
  const [filterCheckboxes, setFilterCheckboxes] = useState({filterCheckboxes:{"Merch":true, "Raffle":true}});
  const [marketplaceItems, setMarketplaceItems] = useState({});
  const [userTotalTMT, setUserTotalTMT] = useState(undefined);

  const { address: wallet } = useDemoAccount();

  useEffect(() => {
    let options = {
      searchText: search,
      filters: filterCheckboxes.filterCheckboxes,
      lowOrHighFirst: lowOrHighFirst,
    };

    fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/getMarketplace", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ options: options }),
    })
      .then((response) => response.json())
      .then((data) => {
        setMarketplaceItems(data);
      });

    const controller = new AbortController();
    const signal = controller.signal;

    const getPersonalStats = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PREFIX}/api/getPersonalStats?wallet=${wallet}&onlyBalance=true`, { signal });
        const data = await response.json();
        if (data >= 0) {
          setUserTotalTMT(data);
        }
      } catch (error) {
        // Ignore abort errors
        if (error.name !== 'AbortError') {
          console.log(error);
        }
      }
    };
    getPersonalStats();

    return () => {
      controller.abort();
    };
  }, [search, lowOrHighFirst, filterCheckboxes, wallet]);
  return (
    <div>
      <SearchFormStaking
        setSearch={setSearch}
        lowOrHighFirst={lowOrHighFirst}
        setLowOrHighFirst={setLowOrHighFirst}
        filterCheckboxes={filterCheckboxes}
        setFilterCheckboxes={setFilterCheckboxes}
      />
      <div className={styles.marketPlaceStatsbox + " statsboxContainer statsboxContainerScrollable"}>
        {marketplaceItems?.response?.length > 0 ? (
          marketplaceItems.response.map((item, index) => {
            return <MarketplaceItem key={index} userTotalTMT={userTotalTMT} item={item} />;
          })
        ) : (
          <div className={styles.noItems}>No items found, please try again!</div>
        )}
      </div>
    </div>
  );
}