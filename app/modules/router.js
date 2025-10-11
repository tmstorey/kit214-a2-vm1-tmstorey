
import { renderServerPage } from "./servers.js";
import { renderGamesPage } from "./games.js";
import { renderRoomsPage } from "./rooms.js";
import { renderGameroomPage } from "./gameroom.js";
import { renderInputPage } from "./input.js";
import { setupDarkMode } from "./darkmode.js";
import { successToast, errorToast } from "./elements.js";


function segments(path) {
  if (path.startsWith("/")) {
    path = path.substring(1);
  }
  if (path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return path.split("/");
}

class Router {
  constructor() {
    this.routes = {
      "/app": renderServerPage,
      "/app/:serverId": renderGamesPage, 
      "/app/:serverId/rooms/:gameId": renderRoomsPage,
      "/app/:serverId/rooms/:gameId/:roomId": renderGameroomPage,
      "/app/:serverId/rooms/:gameId/:roomId/input": renderInputPage,
    };
    window.addEventListener("popstate", (_event) => {this.renderRoute();});
  }

  renderRoute(){
    const path = segments(window.location.pathname);
    let node = null;
    for (const route of Object.keys(this.routes)){
      let params = {};
      let routeSegments = segments(route);
      let error = false;
      for (let i in path) {
        if (i >= routeSegments.length) {
          error = true;
          break;
        }
        let segment = routeSegments[i];
        if (segment.startsWith(":")) {
          params[segment.substring(1)] = path[i];
        } else {
          if (segment != path[i]) {
            error = true;
            break;
          }
        }
      }
      if (!error) {
        node = this.routes[route](params, this);
        break;
      }
    }
    if (node == null) {
      console.debug("No routes found, returning home.")
      node = renderServerPage({}, this);
      errorToast("Not found: " + window.location.href);
      window.history.pushState({}, "", "/app");
    }

    let main = document.querySelector("main");
    
    let dialogs = main.querySelectorAll("app-dialog");
    for (const dialog of dialogs) {
      dialog.remove();
    }

    let darkModeButton = node.querySelector(".dark-mode");
    setupDarkMode(darkModeButton);

    let sections = main.querySelectorAll("section");
    for (const section of sections) {
      section.classList.add("page-out");
      setTimeout(()=>section.remove(), 500);
    }
    let section = document.createElement("section");
    section.appendChild(node);
    main.appendChild(section);
  }

  go(route, params) {
    window.history.pushState({}, "", route);
    this.renderRoute();
    if (params) {
      errorToast(params["error"]);
      successToast(params["success"]);
    }
  }
}

export { Router };