
import { game, gameroom, player, room } from "./api.js";
import { createButton, createBackButton } from "./elements.js";
import { serverIdToUrl } from "./servers.js";

function renderInputPage(params, router) {
  let gameId = params["gameId"];
  let roomId = params["roomId"];
  let serverId = params["serverId"];
  let serverUrl = serverIdToUrl(serverId);
  let node = document.getElementById("input-page").content.cloneNode(true);

  let header = node.querySelector("app-header");
  let h1 =  document.createElement("h1");
  h1.textContent = `Room ${roomId} for `;
  header.appendChild(h1);

  let dialog = node.querySelector("app-dialog");
  let usernamePromise = new Promise((resolve, reject) => {
    dialog.querySelector('input[type="submit"]').addEventListener('click', () => {
      let username = dialog.querySelector('#username').value;
      resolve(username);
      dialog.close();
    });
  });
  

  let throbber = node.querySelector("app-throbber");
  game.get(serverUrl, gameId).then(async (gameObject)=>{
    h1.textContent = `Room ${roomId} for ${gameObject["title"]}`;

    dialog.open();
    let username = await usernamePromise;

    let leaveRoom = header.querySelector(".leave-room");
    leaveRoom.addEventListener('click', async () => {
      await player.delete(serverUrl, gameId, roomId, playerName);
      router.go(
        `/app/${serverId}/rooms/${gameId}/`,
        {success: `Left ${gameObject["title"]} room ${roomId}. Thanks for playing!`}
      );
    });

    let response = await player.post(serverUrl, gameId, roomId, username);
    let playerName = response.json()["playerId"];
    let input = await gameroom.input(gameObject["url"], roomId, {name: playerName}).then(console.log);
    throbber.remove();
  });

  return node;
}

export { renderInputPage };
