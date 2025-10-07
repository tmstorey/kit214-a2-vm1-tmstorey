
async function getJson(baseUrl, endpoint) {
  let url = baseUrl + endpoint;
  let response = await fetch(url);
  return response.json();
}

async function info(baseUrl) {
  return getJson(baseUrl, "/info");
}

async function game(baseUrl, gameId) {
  let endpoint = "/game";
  if (gameId || gameId == 0) {
    endpoint = endpoint + "/" + gameId;
  } 
  return getJson(baseUrl, endpoint);
}

async function room(baseUrl, gameId, roomId) {
  let endpoint = "/game/" + gameId + "/room";
  if (roomId || roomId == 0) {
    endpoint = endpoint + "/" + roomId;
  } 
  return getJson(baseUrl, endpoint);
}

async function players(baseUrl, gameId, roomId) {
  let endpoint = "/game/" + gameId + "/room/" + roomId + "/player";
  return getJson(baseUrl, endpoint);
}

async function joke(baseUrl) {
  return getJson(baseUrl, "/joke");
}

export { info, game, room, players, joke };
