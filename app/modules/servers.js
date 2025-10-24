
import { info } from "./api.js";
import { createEditDialog, createSlotElement } from "./elements.js";
import { renderGamesPage } from "./games.js";


const VM1 = "https://lab-4934dd59-31f9-4709-bc6e-e51054bee8c0.australiaeast.cloudapp.azure.com";
const VM2 = "https://lab-9fc7177d-1b63-4e84-8a2f-08ef8d705343.australiaeast.cloudapp.azure.com";
const VM3 = "https://lab-84f4a501-92e2-4f19-b978-8b95cc27a985.australiaeast.cloudapp.azure.com";
const LINDSAY = "https://utasbot.dev/kit214/";
const HANG_LI = "https://kit514.ihategfw.com";
const VMS = [LINDSAY, VM1, VM2, VM3, HANG_LI];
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
      } else if (vm_id == 4) {
        // Hang Li
        port = 1;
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
  if (server_id.endsWith("-1")) {
    return HANG_LI;
  }
  let vm_id = parseInt(server_id.substring(2, 3));
  return VMS[vm_id] + ":" + server_id.substring(4, 8);
}

function getServerUrls() {
  let urls = [`${LINDSAY}vm3`, HANG_LI];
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

async function createServerItem(serverUrl, router) {
  let info_response = await info(serverUrl);
  let serverItem = document.createElement("list-item");
  let nameSpan = createSlotElement("span", "title", info_response["name"]);
  let urlSpan = createSlotElement("span", "subtitle", serverUrl);
  let serverId = serverUrlToId(serverUrl);
  serverItem.append(nameSpan);
  serverItem.append(urlSpan);
  serverItem.addEventListener('click', () => router.go(`/app/${serverId}/`));
  serverItem.classList.add("pointer");
  return serverItem;
}

function renderServerPage(params, router) {
  let node = document.getElementById("server-page").content.cloneNode(true);
  node.querySelector(".reload").addEventListener('click', () => router.go("/app/"));

  let x_api_key = localStorage.getItem("x-api-key");
  x_api_key = x_api_key ? x_api_key : "";
  let apiKeyDialog = createEditDialog(
    {"Key": x_api_key},
    "Set API Key",
    (values, _event)=>{
      localStorage.setItem("x-api-key", values["Key"]);
    }
  );
  node.querySelector(".api-key").addEventListener('click', () => apiKeyDialog.open());
  setTimeout(()=>document.querySelector("main").append(apiKeyDialog), 100);

  let serverList = node.querySelector("#server-list");
  let serverUrls = getServerUrls();
  let promises = [];
  for (const url of serverUrls) {
    let serverId = serverUrlToId(url);
    let serverPromise = createServerItem(url, router).then((serverItem)=>{
      serverList.appendChild(serverItem);
    }).catch(()=>{
      //console.debug(`Server ${serverId} is unavailable`);
    });
    promises.push(serverPromise);
  }
  Promise.allSettled(promises).then(()=>{
    document.querySelector("#server-list").parentNode.querySelector("app-throbber").remove();
  }).catch(()=>{});
  //setTimeout(()=>{}, 100);
  return node;
}

export { renderServerPage, serverUrlToId, serverIdToUrl };
