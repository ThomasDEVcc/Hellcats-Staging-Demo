import router from "next/router";
import { Notify } from "notiflix/build/notiflix-notify-aio";

export default function handleRaffleBuy(item, wallet, ticketAmount) {
  let options = {
    wallet,
    amount: ticketAmount,
    title: item.title,
  };
  fetch(process.env.NEXT_PUBLIC_WHOLEPATH_FETCH + "/api/buyTicketRaffle", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ options: options }),
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.response == "modified") {
        router.reload(window.location.pathname);
      } else {
        Notify.warning(data.response);
      }
    });
}
