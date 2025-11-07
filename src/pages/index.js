import styles from "../styles/Home.module.css";
// import double_trouble_desktop from "../../public/images/v2/homepage_desktop.jpg";
import double_trouble_desktop from "../../public/images/v2/Hellcats_BTC.jpg";
// import Link from "next/link";

export default function Home() {
  return (
    <div className={styles.Home_container}>
      <div className={styles.double_trouble}>
      <span
        className={styles.homepage_desktop_image}
        style={{
          backgroundImage: `url(${double_trouble_desktop.src})`,
          backgroundPosition: "top center",
          backgroundSize: "cover",
        }}
      >
        {/* <h1>THE <span>re-mint</span></h1>
        <h3>20 January 2023 on OnePlanet </h3> */}
        {/* <Link href="#" >Remint Now</Link> */}
      </span>
      </div>
    </div>
  );
}