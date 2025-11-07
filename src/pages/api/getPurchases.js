import prisma from "../../components/prisma";

export default async function handle(req, res) {
  if (req.method === "POST") {
    let lowOrHighFirst,
      filtered_array = [],
      options = req.body.options,
      products,
      wallet = options.wallet;
    if (options.lowOrHighFirst == "low") {
      lowOrHighFirst = "asc";
    } else {
      lowOrHighFirst = "desc";
    }
    if (options.lowOrHighFirst == "newest") {
      products = await prisma.purchases.findMany({
        orderBy: [
          {
            date: "desc",
          },
        ],
        where: {
          wallet: wallet,
          OR: [
            {
              title: {
                contains: options.searchText,
              },
            },
            { type: { contains: options.searchText } },
          ],
        },
        select: {
          id: true,
          type: true,
          title: true,
          amount: true,
          image: true,
          date: true,
          price: true,
          currency: true,
          wallet: true,
        },
      });
    } else {
      products = await prisma.purchases.findMany({
        orderBy: [
          {
            price: lowOrHighFirst,
          },
        ],
        where: {
          wallet: wallet,
          OR: [
            {
              title: {
                contains: options.searchText,
              },
            },
            { type: { contains: options.searchText } },
          ],
        },
        select: {
          id: true,
          type: true,
          title: true,
          amount: true,
          image: true,
          date: true,
          price: true,
          currency: true,
          wallet: true,
        },
      });
    }

    try {
      if (options.filters) {
        const true_options = Object.keys(options.filters).filter(function (x) {
          return options.filters[x] !== false;
        });

        if (true_options.length > 0) {
          Object.keys(true_options).forEach((options_element) => {
            Object.keys(products).forEach((element) => {
              if (products[element].type == true_options[options_element].toLowerCase()) {
                filtered_array.push(products[element]);
              }
            });
          });
          return res.status(200).json({ response: filtered_array });
        }
      }

      if (products != undefined) {
        return res.status(200).json({ response: products });
      } else {
        console.log("error on line 53 getPurchases!");
        return res.status(200).json({ response: "failed" });
      }
    } catch (error) {
      console.log(error);
      return res.status(200).json({ response: "error" });
    }
  } else if (req.method === "GET") {
    res.status(500).send("Not allowed");
  }
}
