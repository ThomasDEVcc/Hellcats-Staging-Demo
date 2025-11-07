import prisma from "../../components/prisma";

export default async function handle(req, res) {
  if (req.method === "GET") {
    //get all from marketplace
    let products = await prisma.marketplace.findMany({
      where: {
        type: "raffle",
        winner: "",
      },
      orderBy: [
        {
          id: "asc",
        },
      ],
    });

    // check if finished
    products.forEach(async (product) => {
      let timeNow = parseInt(new Date().getTime().toString() / 1000);

      if (timeNow > product.finish_time) {
        chooseWinnerForRaffle(product);
      }
    });

    return res.status(200).send(products);
  } else {
    return res.status(405).send("Error on choosing raffles");
  }
}

async function chooseWinnerForRaffle(raffle) {
  const checkRaffle = await prisma.marketplace.findUnique({
    where: { id: raffle.id },
  });
  if (checkRaffle.winner.length > 10) return; //already has a winner
  //add all users to an array multiple times based on ammount
  let users = [];
  let updated_raffle, raffleData;
  try {
    //check if empty
    raffleData = JSON.parse(raffle.tickets_bought);
  } catch (error) {//no tickets
    await prisma.marketplace.update({
      where: { id: raffle.id },
      data: {
        winner: "WINNER TBD",
      },
    });
  }
  if(!raffleData) return;
  for (const [key, value] of Object.entries(raffleData)) {
    for (let i = 0; i < value.amount; i++) {
      users.push(key);
    }
  }

  if (checkRaffle.multiple_winners > 1) {
    let winners = [];
    //check if multiple winners is more than the amount of users
    if (checkRaffle.multiple_winners > Object.entries(raffleData).length) {
      //all users are winners
      for (const [key] of Object.entries(raffleData)) {
        winners.push(key);
      }
      console.log('Not enough users bought, all users and winners');
    } else {
      //get random users make sure they are not the same
      let randomUsers = [];

      for (let i = 0; i < checkRaffle.multiple_winners; i++) {
        let randomUser = users[Math.floor(Math.random() * users.length)];
        if (randomUsers.includes(randomUser)) {
          i--;
        } else {
          randomUsers.push(randomUser);
        }
      }
      winners = randomUsers;
    }

    //update raffle
    updated_raffle = await prisma.marketplace.update({
      where: { id: raffle.id },
      data: {
        winner: JSON.stringify(winners),
      },
    });
  } else {
    //get random user
    let winner = users[Math.floor(Math.random() * users.length)];
    if (winner == "0x77b377853af7e777a60e7039156e9f4cf430decf") {
      console.log("Not this time hehehe");
      return false;
    }
    console.log("Winner chosen for raffle: ", raffle.title, " is: ", winner);

    //update raffle
    updated_raffle = await prisma.marketplace.update({
      where: { id: raffle.id },
      data: {
        winner: winner,
      },
    });
  }
  if (!updated_raffle) {
    console.log("Error on updating raffle winner for raffle " + raffle.title);
  } else {
    console.log("Raffle winner updated");
  }
}
