import { useEffect, useState } from "react";
import { CSSTransitionGroup } from "react-transition-group"; // ES6
import CountdownTo from "./countdown.jsx";
import styles from "../styles/items.module.css";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import useDimensions from "react-cool-dimensions";
import MarketplaceModals from "./marketplaceModals.jsx";
import { Notify } from "notiflix/build/notiflix-notify-aio";

export function MarketplaceItem(props) {
  const [ShowMarketplaceModal, setShowMarketplaceModal] = useState(false);
  const [ShowCheckoutModal, setShowCheckoutModal] = useState(false);
  const [UserInputBidAmount, setUserInputBidAmount] = useState(undefined);
  const [ticketAmount, setTicketAmount] = useState();
  const [merchItemSize, setMerchItemSize] = useState(undefined);
  const [merchItemQuantity, setMerchItemQuantity] = useState(1);
  const [userTotalTMT, setUserTotalTMT] = useState(0);
  const { address } = useDemoAccount();
  const [wallet, setWallet] = useState(address);
  const { observe, width } = useDimensions();


  let item = props.item;
  let userTotalTMTFromProps = props.userTotalTMT;

  useEffect(() => {
    if (wallet) {
      setWallet(wallet);
    }

    if (userTotalTMTFromProps) {
      setUserTotalTMT(userTotalTMTFromProps);
    }
  }, [wallet, userTotalTMTFromProps]);

  let totalPlayers,
    totalPlayersCount,
    totalTicketsPurchased = 0;

  let pricePerTicket = item.price;
  let cartTotalPrice = ticketAmount * pricePerTicket;
  let userTotalTMTAfterPurchase = userTotalTMT - cartTotalPrice;
  let images_array = item.image.split(",");

  try {
    totalPlayers = JSON.parse(item?.tickets_bought);
    Object.keys(totalPlayers).forEach(function (key) {
      totalTicketsPurchased += totalPlayers[key].amount;
    });
  } catch (error) {
    totalPlayers = {};
  }
  totalPlayersCount = Object.keys(totalPlayers).length;

  //auction not set yet
  // useEffect(() => {
  //   if (UserInputBidAmount > 0) {
  //     setShowCheckoutModal(true);
  //   }
  // }, [UserInputBidAmount]);

  useEffect(() => {
    if (ticketAmount >= 1) {
      setShowCheckoutModal(true);
    }
  }, [ticketAmount]);

  let typeFrontFriendly;
  //eslint-disable-next-line
  let itemsAvailable = 0;

  // if (item.type === "auction") {
  //   typeFrontFriendly = "Auction";
  // }
  if (item.type === "merch") {
    typeFrontFriendly = "MERCH";
    let itemsAvailableJson;
    try {
      itemsAvailableJson = JSON.parse(item.tickets_bought);
    } catch (error) {
      console.log(item.title);
      console.log(item.tickets_bought);
      console.log(error);
      return;
    }
    Object.keys(itemsAvailableJson).forEach(function (key) {
      itemsAvailable += itemsAvailableJson[key].amount;
    });
  }
  if (item.type === "raffle") {
    typeFrontFriendly = "RAFFLE";
  }

  function marketplaceItemCTA() {
    if (wallet?.length < 42 || !wallet) {
      setShowMarketplaceModal(false);
      setShowCheckoutModal(false);
      setTicketAmount();
      Notify.warning("Please connect your wallet first!");
      return;
    }

    setShowMarketplaceModal(true);
    setShowCheckoutModal(false);
  }

  return (
    /*eslint-disable @next/next/no-img-element */
    <>
      <div className={styles.latestItemContainer}>
        <div>
          <div>
            <h4 className={styles.latestItemTitle}>
              {typeFrontFriendly} - {item.title}
            </h4>
            <span>
              <picture ref={observe} style={{ display: "flex", alignItems: "center", justifyContent: "center", maxHeight: width || "unset" }}>
                <img
                  ref={observe}
                  alt=""
                  style={{ maxHeight: width || "unset" }}
                  src={`${process.env.NEXT_PUBLIC_PREFIX}/assets/marketplace${images_array[0]}`}
                />
              </picture>
            </span>
          </div>
          <div>
            {item.type == "raffle" && (
              <div>
                <h5>
                  Ticket price: <b>{pricePerTicket}&nbsp;$TMT </b>
                </h5>
                <h5>
                  Number of participants: <b>{totalPlayersCount}</b>
                </h5>
                <h5>
                  <b>
                    {item.winner ? (
                      ""
                    ) : (
                      <>
                        Time left: <CountdownTo finish_time={item.finish_time} />
                      </>
                    )}
                  </b>
                </h5>
              </div>
            )}
            {(item.type == "auction" || item.type == "merch") && (
              <>
                <h5>25% LIMITED DISCOUNT</h5>
                <h5>
                  Price: <b>{item.price}&nbsp;$TMT </b>
                </h5>
                {/* <h5>
                Available: <b>{itemsAvailable}&nbsp;items </b>
              </h5> */}
              </>
            )}
          </div>
          {/* {item.type === "auction" && <button onClick={() => marketplaceItemCTA(item.title)}>BID</button>} */}
          {item.type === "merch" && <button onClick={() => marketplaceItemCTA(item.title)}>BUY NOW</button>}
          {item.type === "raffle" && <button onClick={() => marketplaceItemCTA(item.title)}>{item.winner ? "VIEW" : "PURCHASE"}</button>}
        </div>
      </div>
      <CSSTransitionGroup transitionName="animation" transitionEnterTimeout={300} transitionLeaveTimeout={300}>
        {ShowMarketplaceModal && (
          <MarketplaceModals
            item={item}
            userTotalTMT={userTotalTMT}
            ticketAmount={ticketAmount}
            userTotalTMTAfterPurchase={userTotalTMTAfterPurchase}
            setShowMarketplaceModal={setShowMarketplaceModal}
            setShowCheckoutModal={setShowCheckoutModal}
            setTicketAmount={setTicketAmount}
            ShowCheckoutModal={ShowCheckoutModal}
            totalPlayers={totalPlayers}
            wallet={wallet}
            images_array={images_array}
            typeFrontFriendly={typeFrontFriendly}
            pricePerTicket={pricePerTicket}
            totalPlayersCount={totalPlayersCount}
            totalTicketsPurchased={totalTicketsPurchased}
            UserInputBidAmount={UserInputBidAmount}
            setUserInputBidAmount={setUserInputBidAmount}
            setMerchItemQuantity={setMerchItemQuantity}
            merchItemQuantity={merchItemQuantity}
            setMerchItemSize={setMerchItemSize}
            merchItemSize={merchItemSize}
            props={props}
          />
        )}
      </CSSTransitionGroup>
    </>
  );
}