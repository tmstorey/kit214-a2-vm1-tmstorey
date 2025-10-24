
import { game, gameroom, room } from "./api.js";
import { isDarkMode } from "./darkmode.js";
import { createButton, createBackButton } from "./elements.js";
import { serverIdToUrl } from "./servers.js";
import { hex } from "./hexcolor.js";


const TAU = Math.PI * 2;
const roboto = new FontFace("Roboto", "url(https://fonts.gstatic.com/s/roboto/v49/KFO7CnqEu92Fr1ME7kSn66aGLdTylUAMa3yUBA.woff2)");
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

  let inputUrl = `${window.location.href}/input`;
  let qrCode = node.getElementById("qr-code");
  qrCode.setAttribute("contents", inputUrl);
  qrCode.addEventListener("codeRendered", () => {
    qrCode.animateQRCode("MaterializeIn");
  });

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

async function setupCanvas(url, roomId, frameMs) {
  await roboto.load();
  const {width, height} = resizeCanvas();
  let theme = isDarkMode() ? "dark": "light";
  let gameState = await gameroom.state(url, roomId, width, height, theme);
  await loadImages(gameState);

  if (frameMs === undefined || frameMs < 16) {
    renderToCanvas(gameState);
    return;
  }

  let frameTime = 0;
  let lastFrame = 0;
  let lastState = 0;

  function tick(timestamp) {
    if (document.querySelector("#canvas") == null){
      imageCache = {};
    } else {
      let rendered = false;
      const {width, height} = resizeCanvas();
      if (frameMs == 16) {
        renderToCanvas(gameState);
        rendered = true;
      } else {
        let deltaTime = timestamp - lastFrame;
        lastFrame = timestamp;
        frameTime += deltaTime;
        if (frameTime >= frameMs) {
          frameTime = frameTime % frameMs;
          renderToCanvas(gameState);
          rendered = true;
        }
      }
      requestAnimationFrame(tick);
      if (rendered) {
        let now = performance.now();
        let theme = isDarkMode() ? "dark": "light";
        gameroom.tick(url, roomId, width, height, theme).then(async (nextState)=>{
          await loadImages(nextState);
          if (now > lastState) {
            lastState = now;
            gameState = nextState;
          }
        }).catch(()=>{});
      }
    }
  }
  
  requestAnimationFrame(tick);
}

async function loadImages(gameState) {
  let imgPromises = [];
  for (const obj of gameState) {
    let src = obj["image"];
    if (src) {
      if (!imageCache[src]) {
        const img = new Image();
        img.src = src;
        let promise = new Promise((resolve) => img.addEventListener("load", resolve));
        imgPromises.push(promise);
        imageCache[src] = img;
      }
    }
  }
  await Promise.allSettled(imgPromises);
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
  return { width: canvasWidth, height: canvasHeight };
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

function textAlignment(textAlign, height, width, textHeight, charWidth) {
  if (textAlign == null) {
    textAlign = "";
  }
  if (height == null) {
    height = 0;
  }
  if (width == null) {
    width = 0;
  }
  if (textHeight == null) {
    textHeight = 0;
  }

  let alignment = {"align": "start", "yOffset": textHeight, "xOffset": 0};
  textAlign = textAlign.toLowerCase();

  if (textAlign.includes("center")) {
    alignment["align"] = "center";
    alignment["yOffset"] = Math.round(height/2) + Math.round(textHeight/2);
    alignment["xOffset"] = Math.max(Math.round(width/2), charWidth);
  }
  if (textAlign.includes("left")) {
    alignment["align"] = "left";
    alignment["xOffset"] = 0;
  }
  if (textAlign.includes("right")) {
    alignment["align"] = "right";
    alignment["xOffset"] = width;
  }
  if (textAlign.includes("top")) {
    alignment["yOffset"] = textHeight;
  }
  if (textAlign.includes("bottom")) {
    alignment["yOffset"] = height - Math.round(textHeight/2);
  }
  return alignment;
}

function renderToCanvas(gameState) {
  const canvas = document.querySelector("#canvas");
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, canvas.width, canvas.height);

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
      let measurements = ctx.measureText(text);
      let textHeight = measurements.fontBoundingBoxAscent;
      let textWidth = Math.max(width, Math.ceil(measurements.width));
      let charWidth = Math.ceil(ctx.measureText("x").width / 2);
      let {align, yOffset, xOffset} = textAlignment(textAlign, height, width, textHeight, charWidth);
      ctx.textAlign = align;
      let text_x = x + xOffset;
      let text_y = y + yOffset;
      ctx.fillText(text, text_x, text_y, textWidth);
      ctx.restore();
      console.debug(`drew text: ${[x, y, text_x, text_y, width, textWidth, textColor, fontSize, textAlign, text].join(", ")}`);
    }
  }
}

export { renderGameroomPage };
