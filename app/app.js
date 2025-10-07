
async function info(baseUrl) {
  let url = baseUrl + "/info";
  let response = await fetch(url);
  console.log(await response.json());
}

info("https://utasbot.dev/kit214/vm3");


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

customElements.define("app-throbber", Throbber);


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

customElements.define("app-dialog", Dialog);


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

customElements.define("list-item", ListItem);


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

customElements.define("app-header", Header);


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

customElements.define("app-button", Button);

let node = document.getElementById("server-page").content.cloneNode(true);
document.querySelector("main").appendChild(node);
document.querySelector("app-dialog").open();
