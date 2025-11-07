// const Moralis = require("moralis").default;
// const apiKey = "Fz97igCTqsl7bGw9BLrwy53Kd2j8V5nn0l5mu0fPyg41peZIIMfqkdNyKNV5mM70";
// const chain = "0x89";
// Moralis.start({
//   apiKey,
// });

// const runApp = async (wallet) => {
//   const usdcAddress = "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174".toLowerCase(); //usdc address

//   const response = await Moralis.EvmApi.token.getWalletTokenBalances({
//     address: wallet.toLowerCase(),
//     chain,
//   });

//   let usdc;
//     for (let i = 0; i < response.jsonResponse.length; i++) {
//         if (response.jsonResponse[i].token_address.includes(usdcAddress)) {
//             usdc = response.jsonResponse[i].balance;
//         }
//     }
//   return usdc/1000000;
// };

// export default async function GetUSDCBalance(req, res) {
//   if (req.method === "GET") {
//     let wallet = req.query.wallet;
//     if(wallet?.length < 40) return res.status(400).json({ error: "No wallet address provided"});
//     let balance = await runApp(wallet);
//     res.status(200).json({ balance });
//   }
// }
