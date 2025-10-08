
import { game, room } from "./api.js";
import { createButton, createBackButton, createSlotElement } from "./elements.js";
import { serverIdToUrl } from "./servers.js";

function createHeader(serverId, gameId, router) {
  return node;
}

function createRoomItem(roomObject, serverUrl, router) {
  let roomItem = document.createElement("list-item");
  let roomTitle = createSlotElement("span", "title", roomObject["id"]);
  roomItem.append(roomTitle);
  let deleteButton = createButton("Delete", "trash", "buttons", "red");
  let infoButton = createButton("GET info", "info", "buttons");
  let joinButton = createButton("Join Room", "🎮", "buttons", "rebeccapurple");
  infoButton.addEventListener('click', async () => {
    game.get(serverUrl, roomObject["gameId"], roomObject["id"]).then(console.log);
  });
  joinButton.addEventListener('click', () => router.go(`${roomObject["id"]}`));
  roomItem.append(deleteButton);
  roomItem.append(infoButton);
  roomItem.append(joinButton);
  return roomItem;
}

function renderRoomsPage(params, router) {
  let serverId = params["serverId"];
  let serverUrl = serverIdToUrl(serverId);
  let gameId = params["gameId"];
  let node = document.getElementById("rooms-page").content.cloneNode(true);

  let header = node.querySelector("app-header");
  let button = createBackButton(`/app/${serverId}/`, router);
  let h1 =  document.createElement("h1");
  h1.textContent = "Rooms for ";
  game.get(serverIdToUrl(serverId), gameId).then((gameObject)=>{
    h1.textContent = "Rooms for " + gameObject["title"];
  });
  header.appendChild(button);
  header.appendChild(h1);

  let roomList = node.querySelector("#rooms-list");
  let throbber = node.querySelector("app-throbber");
  room.get(serverUrl, gameId).then((rooms)=>{
    for (const room of rooms){
      let item = createRoomItem(room, serverUrl, router);
      roomList.appendChild(item);
    }
    throbber.remove();
  });
  return node;
}

export { renderRoomsPage };
