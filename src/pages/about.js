import Image from "next/image";
import styles from "../styles/About.module.css";
import React, { Component, useState } from "react";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Slider from "react-slick";
import { useMediaQuery } from "react-responsive";
import ImageRaw from "next/image";
import { Accordion, AccordionItem, AccordionItemHeading, AccordionItemButton, AccordionItemPanel } from "react-accessible-accordion";
import VisibilitySensor from "react-visibility-sensor";
import parse from "html-react-parser";
import { ClientOnly } from "./_app";

import taylor from "../../public/images/v2/team_members/taylor.jpg";
import dimitri from "../../public/images/v2/team_members/dimitri.jpg";
import ki77y from "../../public/images/v2/team_members/ki77y.jpg";
import lucas from "../../public/images/v2/team_members/Lucas.jpg";
import simon from "../../public/images/v2/team_members/Simon.jpg";
import jake from "../../public/images/v2/team_members/Jake.jpg";
import gabriel from "../../public/images/v2/team_members/Gabriel.jpg";
import thomas from "../../public/images/v2/team_members/thomas.jpg";
import chem from "../../public/images/v2/team_members/chem.jpg";
import pinkas from "../../public/images/v2/team_members/cryptopinkas.jpg";
import viv from "../../public/images/v2/team_members/viv.jpg";
import alice from "../../public/images/v2/team_members/Alice.jpg";
import hover_taylor from "../../public/images/v2/team_members/team_members_hover/taylor.jpg";
import hover_dimitri from "../../public/images/v2/team_members/team_members_hover/dimitri.jpg";
import hover_ki77y from "../../public/images/v2/team_members/team_members_hover/ki77y.jpg";
import hover_lucas from "../../public/images/v2/team_members/team_members_hover/Lucas.jpg";
import hover_simon from "../../public/images/v2/team_members/team_members_hover/Simon.jpg";
import hover_jake from "../../public/images/v2/team_members/team_members_hover/Jake.jpg";
import hover_gabriel from "../../public/images/v2/team_members/team_members_hover/Gabriel.jpg";
import hover_thomas from "../../public/images/v2/team_members/team_members_hover/thomas.jpg";
import hover_chem from "../../public/images/v2/team_members/team_members_hover/chem.jpg";
import hover_pinkas from "../../public/images/v2/team_members/team_members_hover/cryptopinkas.jpg";
import hover_viv from "../../public/images/v2/team_members/team_members_hover/viv.jpg";
import hover_alice from "../../public/images/v2/team_members/team_members_hover/Alice.jpg";

import trouble_slider_one from "../../public/images/trouble_slider_one.png";
import trouble_slider_two from "../../public/images/trouble_slider_two.png";
import trouble_slider_three from "../../public/images/trouble_slider_three.png";

import vision_one from "../../public/images/v2/vision_1.png";
import vision_two from "../../public/images/v2/vision_2.png";
import vision_three from "../../public/images/v2/vision_3.png";

import one_planet from "../../public/images/v2/one_planet.png";
import polygon from "../../public/images/v2/polygon.png";
// import partner_tba from "../../public/images/v2/partner_tba.svg";
// import mobile_lower_image from "../../public/images/v2/mobile_lower_image.jpg";
// import image_desktop from "../../public/images/v2/about_desktop.jpg";

import about_1 from "../../public/images/v2/about_page_1.png";
import about_2 from "../../public/images/v2/about_page_2.png";
import about_3 from "../../public/images/v2/about_page_3.png";
import about_4 from "../../public/images/v2/about_page_4.png";
import MainLayout from "../layouts/main";

let slider_interval = 5000;
if (process.env.NEXT_PUBLIC_PREFIX == "/hellcats") {
  slider_interval = 50000;
}

const FAQ_text = {
  1: {
    question: "What is the difference between a HellCat and HellHound?",
    answer:
      "HellCats are the genesis collection and original Troublemakers. There are twice as many HellHounds as HellCats. Typically, a HellCat comes with more perks than HellHound.",
  },
  2: {
    question: "Where do I buy a HellCat or HellHound?",
    answer:
      "You can purchase a <a target='__blank' href='"+process.env.NEXT_PUBLIC_BUY_HELLCATS_LINK+"'>HellCat</a>, or <a target='__blank' href='"+process.env.NEXT_PUBLIC_BUY_HELLHOUNDS_LINK+"'>HellHound</a> on Magic Eden.",
  },
  3: {
    question: "How do I decide which one to buy?",
    answer:
      "Depending on your budget and personal preference you might look to purchase a Cat or Hound from the floor. Alternatively if you’re searching for clubs or rare traits you can ask for help in discord or utilise our discord bots to identify rares.",
  },
  4: {
    question: "I’ve got a HellCat or HellHound, what next?",
    answer:
      "Firstly join us in discord to get access to the club and its information. You’ll also find things like giveaways, alpha and more there.<br/><br/>To ensure your earning passive rewards, stake your NFTs and keep them unlisted from a secondary marketplace.",
  },
  5: {
    question: "How does staking work?",
    answer: "You can read about staking in our blog, <a target='__blank' href='https://hellcatsnft.medium.com/'>here!</a>",
  },
};

function HorizontalTextSlider() {
  return (
    <>
      <div className={styles.horizontal_text_slider}>
        <div>
          <div>
            it’s time to <span>#RaiseHell!</span>
            it’s time to <span>#RaiseHell!</span>
            it’s time to <span>#RaiseHell!</span>
            it’s time to <span>#RaiseHell!</span>
            it’s time to <span>#RaiseHell!</span>
            it’s time to <span>#RaiseHell!</span>
          </div>
        </div>
      </div>
    </>
  );
}
export default function Home() {
  const Mobile = useMediaQuery({ query: "(max-width: 768.9px)" });
  const Desktop = useMediaQuery({ query: "(min-width: 769.9px)" });
  let clubhouse_indicator_1 = "",
    clubhouse_indicator_2 = "",
    // clubhouse_indicator_3 = "",
    clubhouse_indicator_4 = "";
  const [state, setState] = useState(1);

  if (state === 1) {
    clubhouse_indicator_1 = "clubhouse_indicator";
  } else if (state === 2) {
    clubhouse_indicator_2 = "clubhouse_indicator";
  } else if (state === 3) {
    // clubhouse_indicator_3 = "clubhouse_indicator";
  } else if (state === 4) {
    clubhouse_indicator_4 = "clubhouse_indicator";
  }

  return (
    <MainLayout>
      <div className={styles.about_page}>
        <div id="club" className={styles.about_page_top}>
          <div>
            <VisibilitySensor
              onChange={(isVisible) => {
                isVisible && setState(1);
              }}
            >
              <div className={styles.page_heading + " page_heading"}>
                <h1 style={{marginTop:0}}>THE CLUB</h1>
              </div>
            </VisibilitySensor>
            <p className="defaultParagraph">
              The HellCats and HellHounds are a band of rag-tag degenerate outcasts. Shunned by society, these rascals define their own path in the
              world. Together they are The Troublemakers, a brand born in the metaverse, built from the ground up by its&nbsp;community.
            </p>
            <p className="defaultParagraph">
              A collection of 2,500 HellCats and 5,000 HellHounds that opens the doors to The Clubhouse, an exclusive community that extends far
              beyond the digital world. From brand partnerships to limited edition clothing drops, live events to comic books and animations, The
              Troublemakers aims to push the boundaries of web3 brands to become a formidable force in both media and pop&nbsp;culture.
            </p>
            <p className="defaultParagraph">
              The Clubhouse is a place where anyone can call home. A place where outcasts can find a sense of belonging and friendship. A place where
              Community, Collaboration and Creativity collides to redefine the world as we&nbsp;know&nbsp;it.
            </p>

            <p className="defaultParagraph">Come join the Club, it’s time to&nbsp;#RaiseHell.</p>

            <ClientOnly>
              {Mobile && (
                <div className={styles.clubhouse_slider_container}>
                  <TroubleSlider />
                </div>
              )}
            </ClientOnly>
          </div>
          <ClientOnly>
            {Desktop && (
              <div className={styles.about_images_container}>
                <div>
                  <ImageRaw priority src={about_1} alt="" />
                </div>
                <div>
                  <ImageRaw priority src={about_2} alt="" />
                </div>
                <div>
                  <ImageRaw priority src={about_3} alt="" />
                </div>
                <div>
                  <ImageRaw priority src={about_4} alt="" />
                </div>
              </div>
            )}
          </ClientOnly>
        </div>

        <HorizontalTextSlider />
        <TroubleSection setState={setState} />
        {/* <Team setState={setState} /> */}
        <Partners />
        <FAQ setState={setState} />
      </div>

      <ClientOnly>
        {/* {Mobile && <ImageRaw src={mobile_lower_image} alt="" className={styles.large_fullwidth_image} />}
        {Desktop && (
          <div className={styles.large_fullwidth_image_container}>
            <ImageRaw src={image_desktop} alt="" className={styles.large_fullwidth_image} />
          </div>
        )} */}
        {Desktop && (
          <div className={styles.clubhouse_indicators}>
            <ul>
              <a href="#club" className={"cluhouse_indicator " + clubhouse_indicator_1}></a>
              <a href="#about" className={"cluhouse_indicator " + clubhouse_indicator_2}></a>
              {/* <a href="#team" className={"cluhouse_indicator " + clubhouse_indicator_3}></a> */}
              <a href="#faq" className={"cluhouse_indicator " + clubhouse_indicator_4}></a>
            </ul>
          </div>
        )}
      </ClientOnly>
    </MainLayout>
  );
}
function TroubleSection(props) {
  const setState = props.setState;
  return (
    <>
      <div className={styles.trouble_section} id="about">
        <VisibilitySensor
          onChange={(isVisible) => {
            isVisible && setState(2);
          }}
        >
          <h2 className="subtitle">About</h2>
        </VisibilitySensor>
        <p className="defaultParagraph">
          In making our mark in web3 and the metaverse, the Troublemakers brand is guided by three fundamental principles: Community, Collaboration
          and Creativity
        </p>
      </div>
      <ClientOnly>
        <TroubleSliderVision />
      </ClientOnly>
    </>
  );
}

// function Team(props) {
//   const { setState } = props;
//   const Mobile = useMediaQuery({ query: "(max-width: 768.9px)" });
//   const Desktop = useMediaQuery({ query: "(min-width: 769.9px)" });
//   return (
//     <div className={styles.team_container}>
//       <VisibilitySensor
//         onChange={(isVisible) => {
//           isVisible && setState(3);
//         }}
//       >
//         <h2 id="team" className="subtitle">
//           THE TEAM
//         </h2>
//       </VisibilitySensor>
//       <p className="defaultParagraph">
//         Initially conceptualized by Taylor and Dimitri, the core team behind HellCats, HellHounds and Troublemakers is a multinational collective
//         hailing from across the continents from Australia, North America and Asia.
//       </p>
//       <ClientOnly>
//         {Mobile && <TeamCarousel />}
//         {Desktop && (
//           <div className={styles.team_grid}>
//             <section>
//               <AllTeamMembers />
//             </section>
//           </div>
//         )}
//       </ClientOnly>
//     </div>
//   );
// }

// function AllTeamMembers() {
//   return (
//     <>
//       <div>
//         <TeamMember hover_src={hover_taylor} src={taylor} role="Co-Founder" name="Taylor Arnold" desc="Started HellCats as a way to make friends." />
//       </div>
//       <div>
//         <TeamMember hover_src={hover_dimitri} src={dimitri} role="Co-Founder" name="Dimitri Panotis" desc="Travels to unknown territories." />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_ki77y}
//           src={ki77y}
//           role="Technical Developer"
//           name="Ki77y"
//           desc="A wizard who will insult you with Discord Bots."
//         />
//       </div>
//       {/* <div><TeamMember hover_src={hover_crotty} src={crotty} role="Product Lead" name="Simon Crotty" desc="Transforms ideas into experiences." /></div> */}
//       <div>
//         <TeamMember
//           hover_src={hover_lucas}
//           src={lucas}
//           role="Project Manager"
//           name="Lucas Salazar"
//           desc="Likes eating his tuna on a strict schedule."
//         />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_simon}
//           src={simon}
//           role="Head Of Partnerships"
//           name="Simon Reeves"
//           desc="The Cat in the Hat, also likes cotton balls."
//         />
//       </div>
//       <div>
//         <TeamMember hover_src={hover_jake} src={jake} role="Art Director" name="Jake Mackessy" desc="Used up eight of his nine lives..." />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_gabriel}
//           src={gabriel}
//           role="Marketing Manager"
//           name="Gabriel Foo"
//           desc="Knower of things, destroyer of stuff."
//         />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_thomas}
//           src={thomas}
//           role="Full Stack Developer"
//           name="ThomasDEV"
//           desc="Software wizard &amp; engineer, loves cats, cars and life!"
//         />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_chem}
//           src={chem}
//           role="Community Manager"
//           name="Giannis Martakos"
//           desc="Can make a meme out of anything, while talking non stop."
//         />
//       </div>
//       <div>
//         <TeamMember hover_src={hover_viv} src={viv} role="Creative Writer" name="Viv Medeiros" desc="Expert at Zoning Out." />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_pinkas}
//           src={pinkas}
//           role="UX/UI Designer"
//           name="CryptoPinkas"
//           desc="Likes milk, catnip, and delivering exceptional user experiences."
//         />
//       </div>
//       <div>
//         <TeamMember
//           hover_src={hover_alice}
//           src={alice}
//           role="Merchandise &amp; Design"
//           name="Alice Crotty"
//           desc="Bridges the brand into wearables and accessories."
//         />
//       </div>
//     </>
//   );
// }

function Partners() {
  return (
    <div className={styles.partners_container}>
      <div>
        <span>
          <h2 id="partners" className="subtitle">
            PARTNERS
          </h2>
          <p className="defaultParagraph">
            Collaboration is a key factor for every project&lsquo;s success. We are proud to say that we are backed by the best partners who can help
            take our community, brand and IP to the next&nbsp;level.
          </p>
        </span>
        <div>
          <ImageRaw alt="OnePlanet" src={one_planet} />
          {/* <ImageRaw alt="TBA" src={partner_tba} /> */}
          <ImageRaw alt="Polygon" src={polygon} />
        </div>
      </div>
    </div>
  );
}

function FAQ(props) {
  const setState = props.setState;
  return (
    <div className={styles.faq_container}>
      <VisibilitySensor
        onChange={(isVisible) => {
          isVisible && setState(4);
        }}
      >
        <h2 id="faq" className="subtitle">
          FAQ
        </h2>
      </VisibilitySensor>
      <p className="defaultParagraph">
        In this section you will find all the most common questions we are asked and of course the answers to them! If you have additional questions,
        we are always on Discord and ready to answer&nbsp;everything.
      </p>
      <Accordion className={styles.accordion_class} allowZeroExpanded>
        {Object.entries(FAQ_text).map(([key, value]) => (
          <AccordionItem key={key}>
            <AccordionItemHeading>
              <AccordionItemButton>
                <span className="zIndexOne">{value.question}</span>
              </AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel className={styles.accordion_body}>
              <span className="zIndexOne">{parse(value.answer)}</span>
            </AccordionItemPanel>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
function TeamMember(props) {
  const name = props.name;
  let inline_styles;

  switch (name) {
    case "Taylor Arnold":
      inline_styles = { background: "linear-gradient(0deg, rgba(174, 118, 218, 0.5), rgba(174, 118, 218, 0.5))" };
      break;
    case "Dimitri Panotis":
      inline_styles = { background: "linear-gradient(0deg, rgba(22, 30, 24, 0.5), rgba(22, 30, 24, 0.5))" };
      break;
    case "Ki77y":
      inline_styles = { background: "linear-gradient(0deg, rgba(255, 114, 184, 0.5), rgba(255, 114, 184, 0.5))" };
      break;
    case "Simon Crotty":
      inline_styles = { background: "linear-gradient(0deg, rgba(238, 119, 28, 0.5), rgba(238, 119, 28, 0.5))" };
      break;
    case "Lucas Salazar":
      inline_styles = { background: "linear-gradient(0deg, rgba(65, 2, 0, 0.5), rgba(65, 2, 0, 0.5))" };
      break;
    case "Simon Reeves":
      inline_styles = { background: "linear-gradient(0deg, rgba(83, 172, 212, 0.5), rgba(83, 172, 212, 0.5))" };
      break;
    case "Jake Mackessy":
      inline_styles = { background: "linear-gradient(0deg, rgba(238, 119, 28, 0.5), rgba(238, 119, 28, 0.5))" };
      break;
    case "Gabriel Foo":
      inline_styles = { background: "linear-gradient(0deg, rgba(238, 119, 28, 0.5), rgba(238, 119, 28, 0.5))" };
      break;
    case "ThomasDEV":
      inline_styles = { background: "linear-gradient(0deg, rgba(153, 95, 199, 0.5), rgba(153, 95, 199, 0.5))" };
      break;
    case "Giannis Martakos":
      inline_styles = { background: "linear-gradient(0deg, rgba(21, 74, 144, 0.5), rgba(21, 74, 144, 0.5))" };
      break;
    case "Viv Medeiros":
      inline_styles = { background: "linear-gradient(0deg, rgba(22, 30, 24, 0.5), rgba(22, 30, 24, 0.5))" };
      break;
    case "CryptoPinkas":
      inline_styles = { background: "linear-gradient(0deg, rgba(43, 124, 48, 0.5), rgba(43, 124, 48, 0.5))" };
      break;
    case "Alice Crotty":
      inline_styles = { background: "linear-gradient(0deg, rgba(22, 30, 24, 0.5), rgba(22, 30, 24, 0.5))" };
      break;
  }
  return (
    <div className={styles.team_member}>
      <ImageRaw alt="Team member" src={props.src} />
      <ImageRaw alt="Team member" src={props.hover_src} />
      <div style={inline_styles}>
        <h4>{props.role}</h4>
        <span>
          <h4>{props.name}</h4>
          <h5>{props.desc}</h5>
        </span>
      </div>
    </div>
  );
}

function TroubleItem(props) {
  return (
    <div className={styles.trouble_item}>
      <Image priority alt="Trouble item" src={props.src} />
    </div>
  );
}

function EachVision(props) {
  return (
    <div className={styles.vision_item}>
      <div>
        <span className={styles.vision_item_image_container}>
          <ImageRaw alt="Vision item" src={props.src} />
        </span>
        <h1>{props.number}</h1>
        <h2>{props.title}</h2>
        <p className="defaultParagraph">{props.children}</p>
      </div>
    </div>
  );
}
const settings = {
  arrows: true,
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  dots: true,
  dotsClass: "slick-dots",
  centerMode: true,
  infinite: true,
  speed: 700,
  autoplaySpeed: slider_interval,
};
export class TeamCarousel extends Component {
  render() {
    return (
      <div className={styles.team_slider + " team_slider"}>
        <Slider {...settings}>
          <div>
            <TeamMember
              hover_src={hover_taylor}
              src={taylor}
              role="Co-Founder"
              name="Taylor Arnold"
              desc="Started HellCats as a way to make friends."
            />
          </div>
          <div>
            <TeamMember hover_src={hover_dimitri} src={dimitri} role="Co-Founder" name="Dimitri Panotis" desc="Travels to unknown territories." />
          </div>
          <div>
            <TeamMember
              hover_src={hover_ki77y}
              src={ki77y}
              role="Technical Developer"
              name="Ki77y"
              desc="A wizard who will insult you with Discord Bots."
            />
          </div>
          {/* <div><TeamMember hover_src={hover_crotty} src={crotty} role="Product Lead" name="Simon Crotty" desc="Transforms ideas into experiences." /></div> */}
          <div>
            <TeamMember
              hover_src={hover_lucas}
              src={lucas}
              role="Project Manager"
              name="Lucas Salazar"
              desc="Likes eating his tuna on a strict schedule."
            />
          </div>
          <div>
            <TeamMember
              hover_src={hover_simon}
              src={simon}
              role="Head Of Partnerships"
              name="Simon Reeves"
              desc="The Cat in the Hat, also likes cotton balls."
            />
          </div>
          <div>
            <TeamMember hover_src={hover_jake} src={jake} role="Art Director" name="Jake Mackessy" desc="Used up eight of his nine lives..." />
          </div>
          <div>
            <TeamMember
              hover_src={hover_gabriel}
              src={gabriel}
              role="Marketing Manager"
              name="Gabriel Foo"
              desc="Knower of things, destroyer of stuff."
            />
          </div>
          <div>
            <TeamMember
              hover_src={hover_thomas}
              src={thomas}
              role="Full Stack Developer"
              name="ThomasDEV"
              desc="Software wizard &amp; engineer, loves cats, cars and life!"
            />
          </div>
          <div>
            <TeamMember
              hover_src={hover_chem}
              src={chem}
              role="Community Manager"
              name="Giannis Martakos"
              desc="Can make a meme out of anything, while talking non stop."
            />
          </div>
          <div>
            <TeamMember hover_src={hover_viv} src={viv} role="Creative Writer" name="Viv Medeiros" desc="Expert at Zoning Out." />
          </div>
          <div>
            <TeamMember
              hover_src={hover_pinkas}
              src={pinkas}
              role="UX/UI Designer"
              name="CryptoPinkas"
              desc="Likes milk, catnip, and delivering exceptional user experiences."
            />
          </div>
          <div>
            <TeamMember
              hover_src={hover_alice}
              src={alice}
              role="Merchandise &amp; Design"
              name="Alice Crotty"
              desc="Bridges the brand into wearables and accessories."
            />
          </div>
        </Slider>
      </div>
    );
  }
}

const trouble_slider_settings = {
  arrows: true,
  slidesToShow: 3,
  slidesToScroll: 2,
  autoplay: true,
  dots: true,
  dotsClass: "trouble-dots",
  infinite: true,
  speed: 700,
  autoplaySpeed: slider_interval,
  responsive: [
    {
      breakpoint: 768,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1,
        centerMode: true,
      },
    },
  ],
};
export class TroubleSlider extends Component {
  render() {
    return (
      <div className={styles.trouble_slider}>
        <Slider {...trouble_slider_settings}>
          <div>
            <TroubleItem src={trouble_slider_one} />
          </div>
          <div>
            <TroubleItem src={trouble_slider_two} />
          </div>
          <div>
            <TroubleItem src={trouble_slider_three} />
          </div>
        </Slider>
      </div>
    );
  }
}
const trouble_slider_vision_settings = {
  arrows: true,
  slidesToShow: 3,
  slidesToScroll: 3,
  autoplay: true,
  dots: true,
  dotsClass: "trouble-dots",
  infinite: true,
  speed: 700,
  autoplaySpeed: slider_interval,
  responsive: [
    {
      breakpoint: 999,
      settings: {
        slidesToShow: 1,
        slidesToScroll: 1,
      },
    },
  ],
};
export class TroubleSliderVision extends Component {
  render() {
    return (
      <div className={styles.trouble_slider + " trouble_slider"}>
        <Slider {...trouble_slider_vision_settings}>
          <div>
            <EachVision number="01" title="DIGITAL" src={vision_one}>
              As individuals, we are degenerate outcasts. But with NFTs and the power of digital ownership, we aim to create a decentralized brand
              built by the community. A living and breathing collective of people in the Metaverse.
              <br />
              HellCats and HellHounds are the first pioneers, the ones who are brave enough to venture out and push the boundaries of what is
              possible.
              <br />
              With that said, it won’t be smooth sailing. The road will be bumpy and we will face many trials and tribulations, but one thing for sure
              is that we stick together.
            </EachVision>
          </div>
          <div>
            <EachVision number="02" title="PHYSICAL" src={vision_two}>
              Beyond the digital realm of the metaverse, the Troublemakers aim to transcend into the merch world. For those who’ve spent too much time
              in the metaverse, we refer to this meatspace as ‘IRL’.
              <br />
              With creativity and collaboration, we want to connect our community and its brand with the real world through art, clothing and events.
              We aim to forge real partnerships to bring the most value to our brand.
              <br />
              Spending too much time in the metaverse can make us feel out of touch with IRL, we want to connect with our community on the deepest
              level.
            </EachVision>
          </div>
          <div>
            <EachVision number="03" title="WORLD AND LORE" src={vision_three}>
              Just like us as individuals, every HellCat and HellHound has a story. We want to share that story with the world, be it through
              art&nbsp;&&nbsp;comics or even other avenues such as film&nbsp;&&nbsp;animation.
              <br />
              The Cat Caper comic marks the first glimpse into the world of the Troublemakers and who they are.
              <br />
              Through the expansion of the Troublemakers universe, lore and our community, we aim to be a formidable force in media and pop culture as
              THE brand of the metaverse.
            </EachVision>
          </div>
        </Slider>
      </div>
    );
  }
}
