
import { game, gameroom } from "./api.js";
import { createButton, createBackButton } from "./elements.js";
import { serverIdToUrl } from "./servers.js";

function createHeader(params, router) {
  let serverId = params["serverId"];
  let gameId = params["gameId"];
  let roomId = params["roomId"];
  return node;
}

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
  game.get(serverIdToUrl(serverId), gameId).then((gameObject)=>{
    h1.textContent = `Room ${roomId} for ${gameObject["title"]}`;
  });
  header.appendChild(button);
  header.appendChild(h1);

  let throbber = node.querySelector("app-throbber");
  let pre = node.querySelector("pre");
  game.get(serverUrl, gameId).then(async (gameObject)=>{
    let state = await gameroom.state(gameObject["url"], roomId);
    pre.textContent = JSON.stringify(state, null, 2);
    throbber.remove();
  });
  return node;
}

export { renderGameroomPage };
