
import { Router } from "./modules/router.js";


window.addEventListener('load', () => {
  let router = new Router();
  router.renderRoute();
  //document.querySelector("app-dialog").open();
});
