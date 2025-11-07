import { useCallback, useState } from "react";
import styles from "../styles/items.module.css";

/* eslint-disable react/no-unstable-nested-components  */
export default function FullWidthNumberForm(props) {
  const [count, setCount] = useState(1);
  const { ticket_cap, autoFocus } = props;

  function Child(props) {
    const { ticket_cap } = props;
    const decrement = useCallback(
      () =>
        setCount((oldCount) => {
          if (oldCount <= 1) {
            return oldCount;
          }
          return oldCount - 1;
        }),
      []
    );
    const increment = useCallback(
      () =>
        setCount((oldCount) => {
          if (ticket_cap > 0) {
            if (oldCount >= ticket_cap) {
              return oldCount;
            }
            return oldCount + 1;
          }
          return oldCount + 1;
        }),
      [ticket_cap]
    );

    return (
      <div className={styles.fullWidthNumber}>
        <button type="button" onClick={(e) => decrement(e)}>
          -
        </button>
        {ticket_cap > 0 ? (
          <input
            type="number"
            autoFocus={autoFocus}
            onChange={(e) => setCount(parseInt(e.target.value))}
            name="item_amount"
            min="1"
            max={ticket_cap}
            defaultValue={count}
            required
          />
        ) : (
          <input
            type="number"
            autoFocus={autoFocus}
            onChange={(e) => setCount(parseInt(e.target.value))}
            name="item_amount"
            min="1"
            defaultValue={count}
            required
          />
        )}
        <button type="button" onClick={(e) => increment(e)}>
          +
        </button>
      </div>
    );
  }
  return <Child ticket_cap={ticket_cap} />;
}
