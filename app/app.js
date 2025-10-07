
//import { info, game, room, players, joke } from "./modules/api.js";
//import { Throbber, Dialog, ListItem, Header, Button, createSlotElement } from "./modules/elements.js";
import { renderServerPage } from "./modules/servers.js";
import { renderGamesPage } from "./modules/games.js";



window.addEventListener('load', () => {
  renderGamesPage("https://utasbot.dev/kit214/vm3");
  //renderServerPage();
  //document.querySelector("app-dialog").open();
});

/*
let joke_response = await joke("https://utasbot.dev/kit214/vm3");
console.log(joke_response["message"]);
*/
