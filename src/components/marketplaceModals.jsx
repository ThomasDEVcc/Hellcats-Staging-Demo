import styles from "../styles/items.module.css";

// import AuctionModal from "./auctionModal";
import MerchModal from "./merchModal";
import RaffleModal from "./raffleModal";

// import AuctionMarketplaceModal from "./auctionMarketplaceModal";
import MerchMarketplaceModal from "./merchMarketplaceModal";
import RaffleMarketplaceModal from "./raffleMarketplaceModal";

export default function MarketplaceModals(props) {
  const { ShowCheckoutModal } = props;

  return (
    <>
      <div className={styles.stakeModal + " " + styles.marketplaceModal}>
        {ShowCheckoutModal ? (
          <CheckoutModal props={props} /> 
        ) : (
          <MarketplaceItemOnClick props={props} />
        )}
      </div>
    </>
  );
}

function CheckoutModal(props) {
  const {
    setShowMarketplaceModal,
    setShowCheckoutModal,
    item,
    userTotalTMT,
    pricePerTicket,
    ticketAmount,
    setTicketAmount,
    userTotalTMTAfterPurchase,
    merchItemQuantity,
    merchItemSize,
  } = props.props;
  // if (props.props.item.type == "auction") {
  //   return <AuctionModal props={props.props} setShowCheckoutModal={setShowCheckoutModal} />;
  // }
  if (props.props.item.type == "merch") {
    return (
      <MerchModal
        props={props.props}
        setShowCheckoutModal={setShowCheckoutModal}
        userTotalTMT={userTotalTMT}
        merchItemQuantity={merchItemQuantity}
        merchItemSize={merchItemSize}
      />
    );
  }
  if (props.props.item.type == "raffle") {
    return (
      <RaffleModal
        props={props.props}
        item={item}
        userTotalTMT={userTotalTMT}
        pricePerTicket={pricePerTicket}
        ticketAmount={ticketAmount}
        userTotalTMTAfterPurchase={userTotalTMTAfterPurchase}
        setShowMarketplaceModal={setShowMarketplaceModal}
        setShowCheckoutModal={setShowCheckoutModal}
        setTicketAmount={setTicketAmount}
      />
    );
  }
}
function MarketplaceItemOnClick(props) {
  const {
    setShowMarketplaceModal,
    pricePerTicket,
    setTicketAmount,
    totalPlayers,
    wallet,
    images_array,
    typeFrontFriendly,
    totalTicketsPurchased,
    totalPlayersCount,
    // setUserInputBidAmount,
    merchItemSize,
    setMerchItemSize,
    setShowCheckoutModal,
    merchItemQuantity,
    setMerchItemQuantity
  } = props.props;
  // if (props.props.item.type == "auction") {
  //   return <AuctionMarketplaceModal props={props.props} setUserInputBidAmount={setUserInputBidAmount} />;
  // }
  if (props.props.item.type == "merch") {
    return (
      <MerchMarketplaceModal
        props={props.props}
        typeFrontFriendly={typeFrontFriendly}
        images_array={images_array}
        wallet={wallet}
        setShowMarketplaceModal={setShowMarketplaceModal}
        merchItemSize={merchItemSize}
        merchItemQuantity={merchItemQuantity}
        setMerchItemSize={setMerchItemSize}
        setMerchItemQuantity={setMerchItemQuantity}
        setShowCheckoutModal={setShowCheckoutModal}
      />
    );
  }
  if (props.props.item.type == "raffle") {
    return (
      <RaffleMarketplaceModal
        props={props.props}
        typeFrontFriendly={typeFrontFriendly}
        totalPlayers={totalPlayers}
        wallet={wallet}
        pricePerTicket={pricePerTicket}
        totalTicketsPurchased={totalTicketsPurchased}
        setTicketAmount={setTicketAmount}
        totalPlayersCount={totalPlayersCount}
        images_array={images_array}
        setShowMarketplaceModal={setShowMarketplaceModal}
      />
    );
  }
}
