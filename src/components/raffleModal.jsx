import Image from "next/legacy/image";
import { useEffect } from "react";
import styles from "../styles/items.module.css";
import closeImg from "../../public/images/close.svg";
import { useDemoAccount } from "@/contexts/DemoWalletContext";
import handleRaffleBuy from "../lib/handleRaffleBuy";
import { Notify } from "notiflix/build/notiflix-notify-aio";
import { useRef } from "react";

export default function RaffleModal(props) {
  const { address: wallet } = useDemoAccount();
  const buyButton = useRef(null);

  function triggerRaffleBuy() {
    buyButton.current.disabled = true;
    handleRaffleBuy(item, wallet, ticketAmount);
  }

  const {
    setShowMarketplaceModal,
    setShowCheckoutModal,
    item,
    userTotalTMT,
    pricePerTicket,
    ticketAmount,
    setTicketAmount,
    userTotalTMTAfterPurchase,
  } = props;
  useEffect(() => {
    if (wallet?.length < 42 || !wallet) {
      setShowMarketplaceModal(false);
      setShowCheckoutModal(false);
      setTicketAmount();
      Notify.warning("Please connect your wallet first!");
      return;
    }
    if (userTotalTMTAfterPurchase < 0) {
      setTicketAmount();
      setShowCheckoutModal(false);
      Notify.warning("You don't have enough $TMT for this purchase! You have " + userTotalTMT + " $TMT left");
      return;
    }
  }, [setShowCheckoutModal, setShowMarketplaceModal, userTotalTMT, userTotalTMTAfterPurchase, wallet, setTicketAmount]);
  return (
    <div className={styles.checkoutModal}>
      <h2>Checkout</h2>
      <button
        className={styles.stakeCloseBtn}
        onClick={() => {
          setTicketAmount();
          setShowCheckoutModal(false);
        }}
      >
        <Image src={closeImg} width="24px" height="24px" alt="Close" />
      </button>
      <div>
        <span>
          <h4>MY $TMT available for purchase:</h4>
          <h4>{userTotalTMT} $TMT</h4>
        </span>
        <span>
          <h4>Price per ticket:</h4>
          <h4>{pricePerTicket} $TMT</h4>
        </span>
        <span>
          <h4>Total tickets x $TMT amount:</h4>
          <h4>
            {ticketAmount}&nbsp; x {pricePerTicket}&nbsp;$TMT
          </h4>
        </span>
        <hr />
        <span>
          <h4>Amount of $TMT you will have left after purchase:</h4>
          <h4>{userTotalTMTAfterPurchase} $TMT</h4>
        </span>

        <button className={styles.stakeButtons + " red_button"} onClick={triggerRaffleBuy} ref={buyButton}>
          PAY WITH $TMT
        </button>
      </div>
    </div>
  );
}