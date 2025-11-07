import { useState,useEffect } from "react";

export default function CountdownTo(props) {
    let finish_time = props.finish_time;
    const [human_readable_time_left, setHuman_readable_time_left] = useState();
    const [time, setTime] = useState(Date.now());
  
    useEffect(() => {
      const interval = setInterval(() => setTime(Date.now()), 1000);
      return () => {
        clearInterval(interval);
      };
    }, []);
  
    useEffect(() => {
      let timeLeft = (parseInt(finish_time) - Math.floor(time / 1000)) / 3600;
      let days = Math.floor(timeLeft / 24);
      let hours = Math.floor(timeLeft % 24);
      let minutes = Math.floor((timeLeft * 60) % 60);
      let seconds = Math.floor((timeLeft * 3600) % 60);
      //if timeLeft is less than 0, set to 0
      if (timeLeft < 0) {
        setHuman_readable_time_left("DONE")
        window.location.reload();
        return;
      }
      setHuman_readable_time_left(`${days}D ${hours}H ${minutes}M ${seconds}S`);
    }, [finish_time, time]);
    return human_readable_time_left;
  }