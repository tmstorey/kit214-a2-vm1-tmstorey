
import { game, gameroom, room } from "./api.js";
import { createButton, createBackButton } from "./elements.js";
import { serverIdToUrl } from "./servers.js";


function renderGameroomPage(params, router) {
  let gameId = params["gameId"];
  let roomId = params["roomId"];
  let serverId = params["serverId"];
  let serverUrl = serverIdToUrl(serverId);
  let node = document.getElementById("gameroom-page").content.cloneNode(true);

  let header = node.querySelector("app-header");
  let button = createBackButton(`/app/${serverId}/rooms/${gameId}/`, router);
  let h1 =  document.createElement("h1");
  h1.textContent = `Room ${roomId} for `;
  header.appendChild(button);
  header.appendChild(h1);

  let players = node.querySelector("#players");
  room.get(serverUrl, gameId, roomId).then((roomObject)=>{
    if (roomObject["players"].length == 0) {
      players.textContent = "No players connected";
    } else {
      players.textContent = "Players: " + roomObject["players"].join(",");
    }
  });
  game.get(serverUrl, gameId).then(async (gameObject)=>{
    h1.textContent = `Room ${roomId} for ${gameObject["title"]}`;
    //let state = await gameroom.state(gameObject["url"], roomId);
    //pre.textContent = JSON.stringify(state, null, 2);
  });
  return node;
}

export { renderGameroomPage };
