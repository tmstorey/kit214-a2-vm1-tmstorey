
import { game } from "./api.js";
import { Throbber, ListItem, createSlotElement } from "./elements.js";
import { renderServerPage } from "./servers.js";


function createHeader(baseUrl) {
  let node = document.createElement("div");
  node.slot = "";
  node.classList = "cluster align-center";
  let button = document.createElement("app-button");
  button.setAttribute("icon", "arrow-left");
  button.textContent = " ";
  button.addEventListener('click', () => renderServerPage());
  node.appendChild(button);
  let header =  document.createElement("h1");
  header.textContent = "Games on " + baseUrl;
  node.appendChild(header);
  return node;
}


function createGameItem(gameObject) {
  let gameItem = document.createElement("list-item");
  let gameTitle = createSlotElement("span", "title", gameObject["title"]);
  let gameMaxPlayers = createSlotElement("span", "subtitle", "Max Players: " + gameObject["maxPlayers"]);
  gameItem.append(gameTitle);
  gameItem.append(gameMaxPlayers);
  let roomsButton = document.createElement("app-button");
  roomsButton.setAttribute("icon", "🎮");
  roomsButton.setAttribute("color", "rebeccapurple");
  roomsButton.textContent = "Rooms";
  roomsButton.slot = "buttons";
  gameItem.append(roomsButton);
  return gameItem;
}

async function renderGamesPage(baseUrl) {
  let node = document.getElementById("games-page").content.cloneNode(true);
  let header = createHeader(baseUrl);
  node.querySelector("app-header").appendChild(header);
  document.querySelector("main").innerHTML = "";
  document.querySelector("main").appendChild(node);
  let game_response = await game(baseUrl);
  document.querySelector("#games-list").querySelector("app-throbber").remove();
  game_response.forEach(gameObject => {
    let gameItem = createGameItem(gameObject);
    document.querySelector("#games-list").appendChild(gameItem);
  });
}

export { renderGamesPage };
