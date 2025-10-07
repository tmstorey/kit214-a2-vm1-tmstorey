
import { info } from "./modules/api.js";
import { Throbber, Dialog, ListItem, Header, Button } from "./modules/elements.js";

customElements.define("app-throbber", Throbber);
customElements.define("app-dialog", Dialog);
customElements.define("list-item", ListItem);
customElements.define("app-header", Header);
customElements.define("app-button", Button);


function createSlotElement(element, slot, text) {
  let node = document.createElement(element);
  node.slot = slot;
  node.textContent = text;
  return node;
}

async function createServerItem(baseUrl) {
  let info_response = await info(baseUrl);
  let serverItem = document.createElement("list-item");
  let serverName = createSlotElement("span", "title", info_response["name"]);
  let serverUrl = createSlotElement("span", "subtitle", baseUrl);
  serverItem.append(serverName);
  serverItem.append(serverUrl);
  return serverItem;
}

async function renderServerPage() {
  let node = document.getElementById("server-page").content.cloneNode(true);
  document.querySelector("main").appendChild(node);
  let serverItem = await createServerItem("https://utasbot.dev/kit214/vm3");
  document.querySelector("#server-list").appendChild(serverItem);
}


window.addEventListener('load', () => {
  renderServerPage();
  //document.querySelector("app-dialog").open();
});
