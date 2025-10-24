
import { Router } from "./modules/router.js";


window.addEventListener('load', () => {
  let x_api_key = localStorage.getItem("x-api-key");
  if (x_api_key == null) {
    localStorage.setItem("x-api-key", "tmstorey");
  }
  
  let router = new Router();
  router.renderRoute();
});
