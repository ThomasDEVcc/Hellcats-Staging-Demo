import prisma from "../../components/prisma";

async function verifyItem(title, size, amountUserWantsToBuy) {
  const itemMerchSizesFromDB = await prisma.marketplace.findUnique({
    where: { title },
  });
  let itemMerchSizesFromDBParsed = JSON.parse(itemMerchSizesFromDB.tickets_bought);
  var itemsLeftInSize = 0;
  try {
    
   itemsLeftInSize = itemMerchSizesFromDBParsed[size].amount;
  } catch (error) {
    console.log('Error checking stock for item: ', title, ' size: ', size)
    console.log(error)
    return `Stock error`
  }
  if (itemsLeftInSize == 0) {
    return `No items in stock for ${title} in size ${size}!`;
  } 
  if (itemsLeftInSize < amountUserWantsToBuy) {
    return `Not enough items in stock for ${title} in size ${size}!`;
  }
}

export default async function handle(req, res) {
  if (req.method === "POST") {
    const { cart } = req.body;
    let response = {};
    await Promise.all(
      cart.map(async (item) => {
        const size = item.options.itemSize;
        const title = item.product.item.title;
        const amountUserWantsToBuy = item.product.itemQuantity;
        response[title + " size" + size] = await verifyItem(title, size, amountUserWantsToBuy);
      })
    );

    return res.status(200).json({ response: response });
  } else if (req.method === "GET") {
    let reply = "Not allowed";
    res.status(201).send(reply);
  }
}
