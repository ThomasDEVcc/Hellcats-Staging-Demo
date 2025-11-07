import prisma from "../../components/prisma";
import parse from "html-react-parser";
// import { Notify } from "notiflix/build/notiflix-notify-aio";
import { ClientOnly } from "../_app.js";
import getPersonalDataForWallet from "../../lib/getPersonalDataForWallet";
import Link from "next/link";

//add more stats in the future, like how many wallets we have, how many have points, how many dont, etc
//add special points feature

export async function getServerSideProps() {
  // get all users based on nfts unique wallet
  let allUsers = await prisma.$queryRaw`SELECT DISTINCT wallet FROM nfts`;
  // get all unique wallet from nfts and calculate points_balance,points_spent,points_earned by adding all points for each nft they own
  // let allUsers = await prisma.$queryRaw`SELECT wallet, SUM(points_balance) as points_balance, SUM(points_spent) as points_spent, SUM(points_earned) as points_earned FROM nfts GROUP BY wallet ORDER BY points_balance DESC`;
  // get balance for each wallet from nfts
  const allNftsBalance = await prisma.nfts.aggregate({
    _sum: {
      points_balance: true,
    },
  });

  //for each allUsers get their tmt earned, balance, spent

  let allUsersWithData = [];
  for (let i = 0; i < allUsers.length; i++) {
    //for each user, get their tmt earned, TMT spent and TMT balance
    let user_data = await getPersonalDataForWallet(allUsers[i].wallet);
    allUsersWithData.push(user_data.userData);
  }

  let averageTMT = allNftsBalance._sum.points_balance / allUsers.length;

  let allNFTs = await prisma.nfts.findMany();
  return {
    props: { allUsers: JSON.stringify(allUsersWithData), averageTMT: parseInt(averageTMT), allNFTs: JSON.stringify(allNFTs) },
    // props:{}
  };
}

function ConnectedAdmin(props) {
  const { allUsers, averageTMT, allNFTs } = props.props;
  console.log(allNFTs);
  return (
    <div style={{ textAlign: "center" }}>
      <h1 style={{ textAlign: "center", marginTop: "100px" }}>Admin page</h1>
      <p className="text-center">Please do not modify points around 00:00 UTC!</p>
      <br />
      <Link style={{ border: "1px solid #000", padding: "5px" }} href="/admin_protected/">
        Back to admin main
      </Link>
      <br />
      <div style={{ display: "inline-block", margin: "15px" }}>
        <tr>Average TMT balance: {averageTMT}</tr>
        {/* <tr>Median TMT balance: {medianTMT}</tr> */}
      </div>

      <h1>All Users</h1>
      <div style={{ maxHeight: "100vh", margin: "5vw", overflow: "scroll", display: "flex", justifyContent: "center" }}>
        <Users allUsers={allUsers} />
      </div>

      <h1>All nfts</h1>
      <div style={{ maxHeight: "100vh", margin: "5vw", overflow: "scroll", display: "flex", justifyContent: "center" }}>
        <NFTs allNFTs={allNFTs} />
      </div>
    </div>
  );
}

function Users(props) {
  let arrayFromTable;
  try {
    arrayFromTable = JSON.parse(props.allUsers);
  } catch (error) {
    console.log(error);
    return <div>error</div>;
  }
  let stringTableHTML = "<table className='adminTable'>";
  stringTableHTML =
    stringTableHTML +
    "<tr><th>Wallet</th><th>&nbsp;TMT earned daily&nbsp;</th><th>&nbsp;&nbsp;TMT Spent&nbsp;&nbsp;</th><th>&nbsp;Current balance&nbsp;</th><th>&nbsp;Special points&nbsp;</th></tr>";

  arrayFromTable.forEach((user) => {
    stringTableHTML = stringTableHTML + "<tr>";
    stringTableHTML = stringTableHTML + "<td>" + user.wallet + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + user.TMTEarnedDaily + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + user.totalTMTBurned + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + user.TMTbalance + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + user.SpecialTMTBalance + "</td>";
    stringTableHTML = stringTableHTML + "</tr>";
  });

  stringTableHTML = stringTableHTML + "</table>";
  return parse(stringTableHTML);
}
function NFTs(props) {
  let arrayFromTable;
  try {
    arrayFromTable = JSON.parse(props.allNFTs);
  } catch (error) {
    console.log(error);
    return <div>error</div>;
  }
  let stringTableHTML = "<table className='adminTable'>";
  stringTableHTML =
    stringTableHTML +
    "<tr><th>Name</th><th>&nbsp;Status&nbsp;</th><th>&nbsp;&nbsp;TMT Balance&nbsp;&nbsp;</th><th>&nbsp;Staked&nbsp;</th><th>&nbsp;Wallet&nbsp;</th></tr>";

  arrayFromTable.forEach((nft) => {
    stringTableHTML = stringTableHTML + "<tr>";
    stringTableHTML = stringTableHTML + "<td>" + nft.name + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + nft.nft_status + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + nft.points_balance + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + nft.staked + "</td>";
    stringTableHTML = stringTableHTML + "<td>" + nft.wallet + "</td>";
    stringTableHTML = stringTableHTML + "</tr>";
  });

  stringTableHTML = stringTableHTML + "</table>";
  return parse(stringTableHTML);
}
export default function Admin(props) {

  return (
    <div className="admin_page_container">
      <ClientOnly>
        <ConnectedAdmin props={props}/>
      </ClientOnly>
    </div>
  );
}
