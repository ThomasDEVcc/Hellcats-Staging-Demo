import prisma from "@/components/prisma";

export default async function handle(req,res){

    const NrOfWallets = req.query.wallets || 1;

    let data = await prisma.nfts.findMany({
        where: {
            collection: "hellcats"
        }
    });

    let allUniqueWallets = [];

    //push all unique wallets into an array
    data.forEach((nft)=>{
        if(!allUniqueWallets.includes(nft.wallet)){
            allUniqueWallets.push(nft.wallet)
        }
    })

    //find out how many nfts each wallet has
    let allWallets = [];
    allUniqueWallets.forEach((wallet)=>{
        let walletObject = {
            wallet: wallet,
            nfts: 0
        }
        data.forEach((nft)=>{
            if(nft.wallet === wallet){
                walletObject.nfts += 1
            }
        })
        //if they have less than NrOfWallets nfts, they are not included in the snapshot
        if(walletObject.nfts >= NrOfWallets){
            allWallets.push(walletObject)
        }
    })

    //for each wallet found in allWallets, add the number of nfts to the total
    let totalNfts = 0;
    allWallets.forEach((wallet)=>{
        totalNfts += wallet.nfts
    })
    const walletsCount = allWallets.length;

    return res.status(200).json({totalNfts,walletsCount,message: "Snapshot of all holders and number of wallets, empty wallet means burned.", allWallets})
}