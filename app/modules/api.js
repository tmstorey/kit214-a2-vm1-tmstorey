
async function info(baseUrl) {
  let url = baseUrl + "/info";
  let response = await fetch(url);
  return response.json();
}

export { info };