
async function info(baseUrl) {
  let url = baseUrl + "/info";
  let response = await fetch(url);
  console.log(await response.json());
}

info("https://utasbot.dev/kit214/vm3");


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
    const template = document.getElementById("app-throbber").content;
    let node = template.cloneNode(true);
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    } else {
      this.attachShadow({ mode: "open" });
    }
    this.shadowRoot.appendChild(node);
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
    const template = document.getElementById("app-dialog").content;
    let node = template.cloneNode(true);
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    } else {
      this.attachShadow({ mode: "open" });
    }
    this.shadowRoot.appendChild(node);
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
    const template = document.getElementById("list-item").content;
    let node = template.cloneNode(true);
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    } else {
      this.attachShadow({ mode: "open" });
    }
    this.shadowRoot.appendChild(node);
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
    const template = document.getElementById("app-header").content;
    let node = template.cloneNode(true);
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    } else {
      this.attachShadow({ mode: "open" });
    }
    this.shadowRoot.appendChild(node);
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
