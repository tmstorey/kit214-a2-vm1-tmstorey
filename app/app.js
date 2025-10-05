
async function info(baseUrl) {
  let url = baseUrl + "/info";
  let response = await fetch(url);
  console.log(await response.json());
}

info("https://utasbot.dev/kit214/vm3");