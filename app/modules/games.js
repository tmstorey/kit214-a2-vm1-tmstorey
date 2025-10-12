
import { game, joke } from "./api.js";
import { createButton, createBackButton, createDialogButton,
  createInfoDialog, createEditDialog, createDeleteDialog,
  createSlotElement, createToast, errorToast, successToast } from "./elements.js";
import { serverIdToUrl } from "./servers.js";


function createGameItem(gameObject, serverUrl, router) {
  let gameItem = document.createElement("list-item");
  let gameTitle = createSlotElement("span", "title", gameObject["title"]);
  let gameMaxPlayers = createSlotElement("span", "subtitle", "Max Players: " + gameObject["maxPlayers"]);
  gameItem.append(gameTitle);
  gameItem.append(gameMaxPlayers);

  let infoDialog = createInfoDialog(JSON.stringify(gameObject, null, 2), "Game Info");
  document.querySelector("main").append(infoDialog);

  let deleteDialog = createDeleteDialog(
    `game "${gameObject["title"]}"`,
    "Delete Game",
    (_event)=>{
      game.delete(serverUrl, gameObject["id"]).then(async (response)=>{
        response = await response.json();
        router.go("#");
        errorToast(response["error"]);
        successToast(response["message"]);
      });
      setTimeout(router.go("#"), 500);
    }
  );
  document.querySelector("main").append(deleteDialog);

  let editDialog = createEditDialog(
    {
      "title": gameObject["title"],
      "maxPlayers": gameObject["maxPlayers"]
    },
    "Edit Game",
    (values, _event)=>{
      let updatedGame = {...gameObject, ...values};
      game.put(serverUrl, gameObject["id"], updatedGame).then(async (response)=>{
        response = await response.json();
        router.go("#");
        errorToast(response["error"]);
        successToast(response["message"]);
      });
    }
  );
  document.querySelector("main").append(editDialog);

  let deleteButton = createDialogButton(deleteDialog, "Delete", "trash", "buttons", "red");
  let editButton = createDialogButton(editDialog, "Edit", "edit", "buttons");
  let infoButton = createDialogButton(infoDialog, "GET info", "info", "buttons");
  let roomsButton = createButton("Rooms", "🎮", "buttons", "rebeccapurple");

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

  let header = node.querySelector("app-header");
  let button = createBackButton("/app/", router);
  let h1 =  document.createElement("h1");
  h1.textContent = "Games on " + serverUrl;
  header.appendChild(button);
  header.appendChild(h1);

  node.querySelector(".joke").addEventListener('click', async () => {
    let joke_response = await joke(serverUrl);
    let toast = createToast(joke_response["message"], "success");
    document.querySelector("body").appendChild(toast);
  });

  let addDialog = createEditDialog(
    ["id", "title", "url", "tickRate", "maxPlayers"],
    "Add Game",
    (values, _event)=>{
      game.post(serverUrl, values).then(async (response)=>{
        response = await response.json();
        router.go("#");
        errorToast(response["error"]);
        successToast(response["message"]);
      });
    }
  );
  header.querySelector(".add-game").addEventListener('click', () => addDialog.open());
  
  let gamesList = node.querySelector("#games-list");
  let throbber = node.querySelector("app-throbber");
  game.get(serverUrl).then((gameResponse)=>{
    for (const gameObject of gameResponse) {
      let gameItem = createGameItem(gameObject, serverUrl, router);
      gamesList.appendChild(gameItem);
    }
    document.querySelector("main").append(addDialog);
    throbber.remove();
  });
  return node;
}

export { renderGamesPage };
