import { useMediaQuery } from "react-responsive";
import styles from "../styles/items.module.css";

function ParticipantsList(props) {
  return (
    <div>
      <span>{props.address}</span>
      <span>{props.tickets}</span>
    </div>
  );
}
export default function BidHistory(props) {
  const { totalPlayers, wallet } = props;
  const Desktop = useMediaQuery({ query: "(min-width: 769px)" });

  let arrayPlayers = Object.entries(totalPlayers);
  const sortedArr = arrayPlayers.sort((a, b) => {
    return b[1].amount - a[1].amount;
  });
  const slicedSortedArr = sortedArr.slice(0, 500);
  const my_tickets = totalPlayers?.[wallet]?.amount;
  return (
    <>
      {Desktop && totalPlayers?.[wallet]?.amount > 0 && (
        <div className={styles.TicketsIPurchased}>
          <h5>
            <span>Tickets I purchased:</span> {my_tickets} Tickets
          </h5>
        </div>
      )}

      <div className={styles.MarketplaceBidHistory}>
        <h5>Participants list</h5>
        <div>
          <div>
            <h4>Wallet</h4>
            <h4>Tickets</h4>
          </div>
        </div>
        <div>
          {slicedSortedArr.map((player, index) => {
            let account = player[0];
            let address = account.substring(0, 6) + "..." + account.substring(account.length - 4, account.length);
            return <ParticipantsList key={index} address={address} tickets={player[1].amount} />;
          })}
        </div>
      </div>
    </>
  );
}
