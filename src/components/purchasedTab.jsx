import { LatestItem } from "./LatestItem.jsx";
import SearchFormStaking from "./SearchFormStaking.jsx";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import styles from "../styles/marketplace.module.css";
import { useSearchDebounce } from "./useSearchDebounce.js";
import { useState, useEffect } from "react";

export default function MarketplaceTab() {
  const [lowOrHighFirst, setLowOrHighFirst] = useState("newest");
  const [search, setSearch] = useSearchDebounce();
  const [filterCheckboxes, setFilterCheckboxes] = useState({});
  const [marketplaceItems, setMarketplaceItems] = useState({});
  const [marketplaceItemsCounter, setMarketplaceCounter] = useState([]);
  const { address: wallet } = useDemoAccount();

  useEffect(() => {
    if (wallet == undefined) return;
    let options = {
      searchText: search,
      filters: filterCheckboxes.filterCheckboxes,
      lowOrHighFirst: lowOrHighFirst,
      wallet: wallet,
    };
    fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/getPurchases", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ options: options }),
    })
      .then((response) => response.json())
      .then((data) => {
        setMarketplaceItems(data.response);
      });
  }, [filterCheckboxes, lowOrHighFirst, search, wallet]);

  useEffect(() => {
    if (wallet == undefined) return;
    if (marketplaceItems?.length > 0) {
      let object_of_items_and_amounts = [];

      marketplaceItems.map((item) => {
        let name = item.title;

        if (object_of_items_and_amounts[name]) {
          object_of_items_and_amounts[name].amount += item.amount;
        } else {
          object_of_items_and_amounts[name] = {
            item: item,
            amount: item.amount,
          };
        }
      });
      setMarketplaceCounter(Object.entries(object_of_items_and_amounts));
    } else {
      console.log("no items " + wallet);
      console.log(marketplaceItems);
    }
  }, [marketplaceItems, wallet]);

  return (
    <div>
      <SearchFormStaking
        setSearch={setSearch}
        lowOrHighFirst={lowOrHighFirst}
        setLowOrHighFirst={setLowOrHighFirst}
        filterCheckboxes={filterCheckboxes}
        setFilterCheckboxes={setFilterCheckboxes}
      />
      <div className={styles.marketPlaceStatsbox + " statsboxContainer statsboxContainerScrollable purchasedItemsContainer"}>
        {marketplaceItemsCounter?.length > 0 ? (
          marketplaceItemsCounter.map((item, index) => {
            let final_item = item[1].item;
            let name = final_item.title;
            let images_array = final_item?.image?.split(",");
            let itemamount = 1;
            marketplaceItemsCounter.forEach((element) => {
              if (element[0] == name) {
                itemamount = element[1].amount;
              }
            });
            let userFriendlyItemName;
            if(final_item?.type === "raffle"){
              userFriendlyItemName = itemamount > 1 ? "tickets" : "ticket";
            }
            if(final_item?.type === "merch"){
              userFriendlyItemName = itemamount > 1 ? "items" : "item";
            }
            let subtitle = "amount: " + itemamount + " " + final_item.type + " "+userFriendlyItemName;
            return (
              <LatestItem key={index} img={images_array[0]} title={final_item.title} subtitle={subtitle} />
            );
          })
        ) : (
          <div className={styles.noItems}>No purchases found!</div>
        )}
      </div>
    </div>
  );
}