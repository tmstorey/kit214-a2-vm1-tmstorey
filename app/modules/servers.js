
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
  serverItem.addEventListener('click', () => renderGamesPage(baseUrl));
  return serverItem;
}

async function renderServerPage() {
  let node = document.getElementById("server-page").content.cloneNode(true);
  node.querySelector(".reload").addEventListener('click', () => renderServerPage());;
  document.querySelector("main").innerHTML = "";
  document.querySelector("main").appendChild(node);
  let serverItem = await createServerItem("https://utasbot.dev/kit214/vm3");
  document.querySelector("#server-list").appendChild(serverItem);
  document.querySelector("#server-list").parentNode.querySelector("app-throbber").remove();
}

export { renderServerPage };
