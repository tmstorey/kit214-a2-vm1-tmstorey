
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
  static observedAttributes = ["icon", "color"];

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
    let color = this.getAttribute("color");
    if (color) {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(`
        .button {
          background-color: ${color};
          color: var(--color-light, white)
        }
        .button:hover {
          background-color: ${color};
        }`);
      this.shadowRoot.adoptedStyleSheets.push(sheet);
    }
    this.shadowRoot.appendChild(node);
  }
}


customElements.define("app-throbber", Throbber);
customElements.define("app-dialog", Dialog);
customElements.define("list-item", ListItem);
customElements.define("app-header", Header);
customElements.define("app-button", Button);


function createSlotElement(element, slot, text) {
  let node = document.createElement(element);
  node.slot = slot;
  node.textContent = text;
  return node;
}

function createButton(text, icon, slot, color) {
  let node = document.createElement("app-button");
  node.textContent = text;
  node.setAttribute("icon", icon);
  if (slot) {
    node.slot = slot;
  }
  if (color) {
    node.setAttribute("color", color);
  }
  return node;
}


export { Throbber, Dialog, ListItem, Header, Button, createSlotElement, createButton };
