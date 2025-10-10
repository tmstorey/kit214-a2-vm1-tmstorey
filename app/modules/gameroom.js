
import { game, gameroom, room } from "./api.js";
import { createButton, createBackButton } from "./elements.js";
import { serverIdToUrl } from "./servers.js";
import { hex } from "./hexcolor.js";


const TAU = Math.PI * 2;
const roboto = new FontFace("Roboto", "url(https://fonts.gstatic.com/s/roboto/v49/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2)");
let tickInterval = null;
let imageCache = {};

let canvasWidth = 0;
let canvasHeight = 0;

function renderGameroomPage(params, router) {
  let gameId = params["gameId"];
  let roomId = params["roomId"];
  let serverId = params["serverId"];
  let serverUrl = serverIdToUrl(serverId);
  let node = document.getElementById("gameroom-page").content.cloneNode(true);

  let header = node.querySelector("app-header");
  let button = createBackButton(`/app/${serverId}/rooms/${gameId}/`, router);
  let h1 =  document.createElement("h1");
  h1.textContent = `Room ${roomId} for `;
  header.appendChild(button);
  header.appendChild(h1);

  let players = node.querySelector("#players");
  room.get(serverUrl, gameId, roomId).then((roomObject)=>{
    if (roomObject["players"].length == 0) {
      players.textContent = "No players connected";
    } else {
      players.textContent = "Players: " + roomObject["players"].join(",");
    }
  });
  game.get(serverUrl, gameId).then(async (gameObject)=>{
    h1.textContent = `Room ${roomId} for ${gameObject["title"]}`;
    setupCanvas(gameObject["url"], roomId, gameObject["tickRate"]);
  });
  return node;
}

async function setupCanvas(url, roomId, fps) {
  await roboto.load();
  let gameState = await gameroom.state(url, roomId);
  await loadImages(gameState);
  renderToCanvas(gameState);
}

async function loadImages(gameState) {
  let imgPromises = [];
  let imgs = [];
  for (const obj of gameState) {
    let src = obj["image"];
    if (src) {
      if (!imageCache[src]) {
        const img = new Image();
        img.src = src;
        let promise = new Promise((resolve) => img.addEventListener("load", resolve));
        imgPromises.push(promise);
        imgs[src] = img;
      }
    }
  }
  await Promise.allSettled(imgPromises);
  imageCache = { ...imageCache, ...imgs };
}

function resizeCanvas() {
  const canvas = document.querySelector("#canvas");
  const dpr = window.devicePixelRatio;
  const {width, height} = canvas.getBoundingClientRect();
  canvasWidth = Math.round(width * dpr);
  canvasHeight = Math.round(height * dpr);
  if (canvas.width !== canvasWidth || canvas.height !== canvasHeight) {
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
  }
  return [canvas.width, canvas.height];
}

function fillColor(color) {
  if (typeof color === "string"
    && [4, 5, 7, 9].includes(color.length)
    && color.startsWith("#")
  ) {
    let decoded = hex(color);
    let alpha = decoded.pop();
    return `rgb(${decoded.join(" ")} / ${alpha})`;
  } else {
    if (color != null) {
      console.debug(`Invalid color: ${color}`);
    }
    return "rgb(0 0 0 / 0)";
  }
}

function renderToCanvas(gameState) {
  resizeCanvas();
  const canvas = document.querySelector("#canvas");
  const ctx = canvas.getContext("2d");
  for (const obj of gameState) {
    let x = obj["x"];
    let y = obj["y"];
    let type = obj["type"];
    if ( x == null || y == null || type == null) {
      console.debug("Invalid object in game state");
      continue;
    }

    let color =  fillColor(obj["color"]);
    let width = obj["width"];
    let height = obj["height"];
    let radius = obj["radius"];

    if (type == "circle") {
      radius = radius / 4;  // bug for bug compatibility
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + radius, y + radius, radius, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
      console.debug(`drew circle: ${[x, y, radius, color].join(", ")}`);

      width = radius * 2;
      height = radius * 2;
    }

    if (type == "box") {
      ctx.save();
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
      ctx.restore();
      console.debug(`drew box: ${[x, y, width, height, color].join(", ")}`);
    }

    let image = imageCache[obj["image"]];
    if (image) {
      ctx.save();
      if (type == "circle") {
        ctx.beginPath();
        ctx.arc(x + radius, y + radius, radius, 0, TAU);
        ctx.clip();
      }
      ctx.drawImage(image, x, y, width, height);
      ctx.restore();
      console.debug(`drew image: ${[x, y, width, height, image.src].join(", ")}`);
    }
    
    let text = obj["text"];
    if (text) {
      let fontSize = obj["fontSize"];
      let textColor = obj["textColor"];
      let textAlign = obj["textAlign"];
      ctx.save();
      if (fontSize) {
        ctx.font = `${fontSize}px "Roboto", sans-serif`;
      } else {
        ctx.font = `15px "Roboto", sans-serif`;
      }
      if (textColor) {
        ctx.fillStyle = textColor;
      }
      // TODO: alignment
      ctx.fillText(text, x, y);
      ctx.restore();
      console.debug(`drew text: ${[x, y, textColor, fontSize, text].join(", ")}`);
    }
  }
}

export { renderGameroomPage };
