
async function info(baseUrl) {
  let url = baseUrl + "/info";
  let response = await fetch(url);
  return response.json();
}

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
  let serverItem = await createServerItem("https://utasbot.dev/kit214/vm3");
  node.querySelector("#server-list").append(serverItem);
  document.querySelector("main").appendChild(node);
}


function renderTemplate(element, templateId) {
  const template = document.getElementById(templateId).content;
  let node = template.cloneNode(true);
  if (element.shadowRoot) {
    element.shadowRoot.innerHTML = "";
  } else {
    element.attachShadow({ mode: "open" });
  }
  element.shadowRoot.appendChild(node);
}


class Throbber extends HTMLElement {
  static observedAttributes = [];

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    this.render();
  }

  render() {
    renderTemplate(this, "app-throbber");
  }
}


class Dialog extends HTMLElement {
  static observedAttributes = [];

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    this.render();
  }

  render() {
    renderTemplate(this, "app-dialog");
  }

  open() {
    if (!this.shadowRoot) {
      this.render()
    }
    this.shadowRoot.querySelector("dialog").showModal();
  }

  close() {
    if (!this.shadowRoot) {
      this.render()
    }
    this.shadowRoot.querySelector("dialog").close();
  }
}


class ListItem extends HTMLElement {
  static observedAttributes = [];

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    this.render();
  }

  render() {
    renderTemplate(this, "list-item")
  }
}


class Header extends HTMLElement {
  static observedAttributes = [];

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    this.render();
  }

  render() {
    renderTemplate(this, "app-header");
  }
}


class Button extends HTMLElement {
  static observedAttributes = ["icon"];

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback(name, oldValue, newValue) {
    this.render();
  }

  render() {
    const template = document.getElementById("app-button").content;
    let node = template.cloneNode(true);
    let icon = this.getAttribute("icon");
    if (icon) {
      if (/^[a-z\-]*$/.test(icon)) {
        node.querySelector("use").setAttribute("xlink:href","bytesize-symbols.min.svg#i-"+icon);
      } else {
        node.querySelector("svg").remove();
        let span = document.createElement("span");
        span.setAttribute("class", "emoji large");
        span.innerHTML = icon;
        node.querySelector('[name="icon"]').prepend(span);
      }
    } else {
      node.querySelector("svg").remove();
    }
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    } else {
      this.attachShadow({ mode: "open" });
    }
    this.shadowRoot.appendChild(node);
  }
}

customElements.define("app-throbber", Throbber);
customElements.define("app-dialog", Dialog);
customElements.define("list-item", ListItem);
customElements.define("app-header", Header);
customElements.define("app-button", Button);

window.addEventListener('load', () => {
  renderServerPage();
  //document.querySelector("app-dialog").open();
});
