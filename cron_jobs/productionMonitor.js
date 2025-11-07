var cron = require("node-cron");
const { exec } = require("node:child_process");
const fetch = require("node-fetch");

async function checkWebsites() {
  //make an array of websites to check
  //loop through the array and check each website
  //if the website is down, send an email & shellCommand to reload
  let websites = [
    {
      url: "https://hellcatsnft.com",
      name: "Hellcats_PROD",
    },
    {
      url: "https://rebelsnft.net",
      name: "rebels_PROD",
    },
    {
      url: "https://brixlabs.xyz/",
      name: "brix_PRODUCTION",
    },
    {
      url: "https://hyperkongz.xyz/",
      name: "Hyperkongz_PROD",
    },
    {
      url: "https://skating.nineworldz.com/",
      name: "Nine_PROD",
    },
    {
      url: "https://spaceships.spaceskellies.io/",
      name: "spaceskellies_PROD",
    },
  ];
  for (let i = 0; i < websites.length; i++) {
    let website = websites[i];
    let result = await checkWebsite(website.url);
    if (!result) {
      const currentTime = new Date().toLocaleString();
      console.log("website down " + website.name, result, currentTime);
      //reload the server
      shellCommand("pm2 restart " + website.name);
      console.log("reloaded " + website.name)
    }
  }
}
async function checkWebsite(website) {
  try {
    const result = await fetch(website);
    return result.status == 200 ? true : false;
  } catch (error) {
    console.log("error on productionMonitor for " + website.name);
    return false;
  }
}

async function shellCommand(command) {
  // run the `ls` command using exec
  try {
    exec(command, (err, output) => {
      // once the command has completed, the callback function is called
      if (err) {
        // log and return if we encounter an error
        console.error("could not execute command: ", err);
        return;
      }
      // log the output received from the command
      console.log("Output: \n", output);
    });
  } catch (error) {
    console.log("error on shellCommand", error);
  }
}

cron.schedule("* * * * *", function () {
  //wait 30 seconds before checking
  setTimeout(() => {
    checkWebsites();
  }
  , 30 * 1000);
});

