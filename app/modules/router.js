
import { renderServerPage } from "./servers.js";
import { renderGamesPage } from "./games.js";
import { renderRoomsPage } from "./rooms.js";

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
    };
    window.addEventListener("popstate", (_event) => {this.renderRoute();});
  }

  renderRoute(){
    const path = segments(window.location.pathname);
    let success = false;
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
        success = true;
        this.routes[route](params, this);
        break;
      }
    }
    if (!success) {
      console.log("No routes found, returning home.")
      renderServerPage({"error": "Not found: " + window.location.href}, this);
    }
  }

  go(route) {
    window.history.pushState({}, '', route);
    this.renderRoute();
  }
}

export { Router };