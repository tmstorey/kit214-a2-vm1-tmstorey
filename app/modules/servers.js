
import { info } from "./api.js";
import { createSlotElement } from "./elements.js";
import { renderGamesPage } from "./games.js";


async function createServerItem(baseUrl) {
  let info_response = await info(baseUrl);
  let serverItem = document.createElement("list-item");
  let serverName = createSlotElement("span", "title", info_response["name"]);
  let serverUrl = createSlotElement("span", "subtitle", baseUrl);
  serverItem.append(serverName);
  serverItem.append(serverUrl);
  serverItem.addEventListener('click', () => {
    document.querySelector("main").innerHTML = "";
    renderGamesPage(baseUrl);
  })
  return serverItem;
}

async function renderServerPage() {
  let node = document.getElementById("server-page").content.cloneNode(true);
  document.querySelector("main").appendChild(node);
  let serverItem = await createServerItem("https://utasbot.dev/kit214/vm3");
  document.querySelector("#server-list").appendChild(serverItem);
}

export { renderServerPage };
