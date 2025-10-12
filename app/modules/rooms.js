
import { game, room, gameroom } from "./api.js";
import { createButton, createBackButton, createDialogButton,
  createInfoDialog, createEditDialog, createDeleteDialog,
  createSlotElement, errorToast, successToast } from "./elements.js";
import { serverIdToUrl } from "./servers.js";


function createRoomItem(roomObject, serverUrl, router) {
  let roomItem = document.createElement("list-item");
  let roomTitle = createSlotElement("span", "title", roomObject["id"]);
  roomItem.append(roomTitle);

  let infoDialog = createInfoDialog(JSON.stringify(roomObject, null, 2), "Room Info");
  document.querySelector("main").append(infoDialog);

  let deleteDialog = createDeleteDialog(
    `room "${roomObject["id"]}"`,
    "Delete Room",
    (_event)=>{
      room.delete(serverUrl, roomObject["gameId"], roomObject["id"]).then(async (response)=>{
        response = await response.json();
        router.go("#")
        errorToast(response["error"]);
        successToast(response["message"]);
      });
    }
  );
  document.querySelector("main").append(deleteDialog);

  let deleteButton = createDialogButton(deleteDialog, "Delete", "trash", "buttons", "red");
  let infoButton = createDialogButton(infoDialog, "GET info", "info", "buttons");
  let joinButton = createButton("Join Room", "🎮", "buttons", "rebeccapurple");
  joinButton.addEventListener('click', () => router.go(`${roomObject["id"]}/`));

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
  game.get(serverIdToUrl(serverId), gameId).then(async (gameObject)=>{
    h1.textContent = "Rooms for " + gameObject["title"];
    let response = await gameroom.settings(gameObject["url"]);
    let settings = {};
    for (const setting of response) {
      settings[setting["name"]] = setting["defaultValue"];
    }
    let addDialog = createEditDialog(
      settings,
      `New ${gameObject["title"]} Room Settings`,
      (values, _event)=>{
        room.post(serverUrl, gameId, values).then(async (response)=>{
          response = await response.json();
          router.go("#")
          errorToast(response["error"]);
          successToast(response["message"]);
        });
      }
    );
    header.querySelector(".create-room").addEventListener('click', () => addDialog.open());
    document.querySelector("main").append(addDialog);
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
