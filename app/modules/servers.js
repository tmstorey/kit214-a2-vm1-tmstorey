
import { info } from "./api.js";
import { createSlotElement, createToast } from "./elements.js";
import { renderGamesPage } from "./games.js";


const VM1 = "https://lab-4934dd59-31f9-4709-bc6e-e51054bee8c0.australiaeast.cloudapp.azure.com";
const VM2 = "https://lab-9fc7177d-1b63-4e84-8a2f-08ef8d705343.australiaeast.cloudapp.azure.com";
const VM3 = "https://lab-84f4a501-92e2-4f19-b978-8b95cc27a985.australiaeast.cloudapp.azure.com";
const LINDSAY = "https://utasbot.dev/kit214/";
const VMS = [LINDSAY, VM1, VM2, VM3];
const VM1_PORTS = [7069];
const VM2_PORTS = [];
const VM3_PORTS = [...Array(120).keys()].map(i => i + 7000);


function serverUrlToId(server_url) {
  let id = null;
  VMS.forEach((vm, vm_id) => {
    if (server_url.startsWith(vm)) {
      server_url = server_url.replace(vm, "");
      let port = 0;
      if (vm_id == 0) {
        // Lindsay
        vm_id = server_url.substring(2, 3);
      } else {
        // Everyone else
        port = server_url.substring(1, 5);
      }
      id = `vm${vm_id}-${port}`;
    }
  })
  return id;
}

function serverIdToUrl(server_id) {
  if (server_id.endsWith("-0")) {
    return LINDSAY + server_id.substring(0, 3);
  }
  let vm_id = parseInt(server_id.substring(2, 3));
  return VMS[vm_id] + ":" + server_id.substring(4, 8);
}

function getServerUrls() {
  let urls = [`${LINDSAY}vm3`];
  for (const port of VM1_PORTS) {
    urls.push(`${VM1}:${port}`)
  }
  for (const port of VM2_PORTS) {
    urls.push(`${VM2}:${port}`)
  }
  for (const port of VM3_PORTS) {
    urls.push(`${VM3}:${port}`)
  }
  return urls;
}

async function createServerItem(baseUrl, router) {
  let info_response = await info(baseUrl);
  let serverItem = document.createElement("list-item");
  let serverName = createSlotElement("span", "title", info_response["name"]);
  let serverUrl = createSlotElement("span", "subtitle", baseUrl);
  let serverId = serverUrlToId(baseUrl);
  serverItem.append(serverName);
  serverItem.append(serverUrl);
  serverItem.addEventListener('click', () => router.go(`/app/${serverId}`));
  serverItem.classList.add("pointer");
  return serverItem;
}

async function renderServerPage(params, router) {
  let node = document.getElementById("server-page").content.cloneNode(true);
  node.querySelector(".reload").addEventListener('click', () => router.go("/app/"));;
  document.querySelector("main").innerHTML = "";
  document.querySelector("main").appendChild(node);
  if (params["error"]) {
    let toast = createToast(params["error"], "error");
    document.querySelector("main").appendChild(toast);
  }
  let serverUrls = getServerUrls();
  let promises = [];
  for (const url of serverUrls) {
    let serverPromise = createServerItem(url, router);
    promises.push(serverPromise);
    serverPromise.then((serverItem)=>{
      document.querySelector("#server-list").appendChild(serverItem);
    });
  }
  Promise.allSettled(promises).then(()=>{
    document.querySelector("#server-list").parentNode.querySelector("app-throbber").remove();
  })
}

export { renderServerPage, serverUrlToId, serverIdToUrl };
