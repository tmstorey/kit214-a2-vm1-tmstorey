
import { game, joke } from "./api.js";
import { createButton, createBackButton, createSlotElement, createToast } from "./elements.js";
import { serverIdToUrl } from "./servers.js";


function createGameItem(gameObject, serverUrl, router) {
  let gameItem = document.createElement("list-item");
  let gameTitle = createSlotElement("span", "title", gameObject["title"]);
  let gameMaxPlayers = createSlotElement("span", "subtitle", "Max Players: " + gameObject["maxPlayers"]);
  gameItem.append(gameTitle);
  gameItem.append(gameMaxPlayers);
  let deleteButton = createButton("Delete", "trash", "buttons", "red");
  let editButton = createButton("Edit", "edit", "buttons");
  let infoButton = createButton("GET info", "info", "buttons");
  let roomsButton = createButton("Rooms", "🎮", "buttons", "rebeccapurple");
  infoButton.addEventListener('click', async () => {
    game.get(serverUrl, gameObject["id"]).then(console.log);
  });
  roomsButton.addEventListener('click', () => router.go(`rooms/${gameObject["id"]}/`));
  gameItem.append(deleteButton);
  gameItem.append(editButton);
  gameItem.append(infoButton);
  gameItem.append(roomsButton);
  return gameItem;
}

function renderGamesPage(params, router) {
  let serverUrl = serverIdToUrl(params["serverId"]);
  let node = document.getElementById("games-page").content.cloneNode(true);

  let header = node.querySelector("app-header")
  let button = createBackButton("/app/", router);
  let h1 =  document.createElement("h1");
  h1.textContent = "Games on " + serverUrl;
  header.appendChild(button);
  header.appendChild(h1);

  node.querySelector(".joke").addEventListener('click', async () => {
    let joke_response = await joke(serverUrl);
    let toast = createToast(joke_response["message"], "success");
    document.querySelector("main").appendChild(toast);
  });
  
  let gamesList = node.querySelector("#games-list");
  let throbber = node.querySelector("app-throbber");
  game.get(serverUrl).then((game_response)=>{
    game_response.forEach(gameObject => {
      let gameItem = createGameItem(gameObject, serverUrl, router);
      gamesList.appendChild(gameItem);
    });
    throbber.remove();
  });
  return node;
}

export { renderGamesPage };
