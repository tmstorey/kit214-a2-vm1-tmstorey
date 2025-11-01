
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
  h1.textContent = `Room ${roomId}`;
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
    dialog.open();
    let inputInstructions = await gameroom.inputInstructions(gameObject["url"], roomId).catch(()=>{});
    if (inputInstructions) {
      h1.textContent = inputInstructions["instructions"];
    }

    let username = await usernamePromise;

    let leaveRoom = header.querySelector(".leave-room");
    leaveRoom.addEventListener('click', async () => {
      await player.delete(serverUrl, gameId, roomId, username);
      router.go(
        `/app/${serverId}/rooms/${gameId}/`,
        {success: `Left ${gameObject["title"]} room ${roomId}. Thanks for playing!`}
      );
    });

    await player.post(serverUrl, gameId, roomId, username);
    await setupInputs(gameObject["url"], roomId, username, gameObject["tickRate"])
    throbber.remove();
  });

  return node;
}

async function setupInputs(url, roomId, username, frameMs) {
  let inputs = await gameroom.input(url, roomId, {name: username});
  let inputList = document.querySelector("#input-list");

  let pressed = [];
  let released = [];
  function keyboardListener(e) {
    if (e.type == "keydown"  && !pressed.includes(e.key)){
      pressed.push(e.key);
    }
    if (e.type == "keyup"  && !released.includes(e.key)){
      released.push(e.key);
    }
  }
  document.addEventListener("keydown", keyboardListener);
  document.addEventListener("keyup", keyboardListener);

  if (frameMs === undefined || frameMs < 16) {
    frameMs = 1000;
  }
  if (frameMs < 250) {
    frameMs = 250;
  }
  let frameTime = 0;
  let lastFrame = 0;

  async function tick(timestamp) {
    if (document.querySelector("#input-list") == null) {
      document.removeEventListener("keydown", keyboardListener);
      document.removeEventListener("keyup", keyboardListener);
      return;
    }
    let deltaTime = timestamp - lastFrame;
    lastFrame = timestamp;
    frameTime += deltaTime;
    if (frameTime >= frameMs) {
      frameTime = frameTime % frameMs;
      inputList.innerHTML= "";
      for (const input of inputs) {
        if (input["iconUrl"].startsWith("http://example.com/")) {
          input["iconUrl"] = input["iconUrl"].replace("http://example.com/", "arrow-").replace("up", "top").replace(".png", "");
        }
        let button = createButton(input["text"], input["iconUrl"], "", "rebeccapurple");
        button.setAttribute("large", "true");
        button.addEventListener('click', () => {
          gameroom.input(url, roomId, {"name": username, "input": input["text"]}).catch(()=>{});
        });
        if (input["disabled"]) {
          button.setAttribute("disabled", "true");
        }
        inputList.append(button);
        if (input["key"] && pressed.includes(input["key"])) {
          gameroom.input(url, roomId, {"name": username, "input": input["text"]}).catch(()=>{});
        }
        if (input["keyup"] && released.includes(input["keyup"])) {
          gameroom.input(url, roomId, {"name": username, "input": input["text"]}).catch(()=>{});
        }
      }
      pressed = [];
      released = [];
      inputs = await gameroom.input(url, roomId, {name: username}).catch(()=>{return inputs});
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
  return;
}

export { renderInputPage };
