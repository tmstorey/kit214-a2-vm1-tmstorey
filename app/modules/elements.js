
import { isDarkMode } from "./darkmode.js";

function getNode(templateId) {
  const template = document.getElementById(templateId).content;
  let node = template.cloneNode(true);
  return node;
}

function renderNode(element, node) {
  if (element.shadowRoot) {
    element.shadowRoot.innerHTML = "";
  } else {
    element.attachShadow({ mode: "open" });
  }
  element.shadowRoot.appendChild(node);
}

function renderTemplate(element, templateId) {
  let node = getNode(templateId);
  renderNode(element, node)
}

function randomId() {
  return Math.random().toString(36).replace("0.", "id-");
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
    let node = getNode("app-dialog");
    if (isDarkMode()) {
      node.querySelector("dialog").classList.add("dark-mode");
    }
    renderNode(this, node)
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


class Toast extends HTMLElement {
  static observedAttributes = ["error", "success"];

  constructor() {
    super();
  }

  connectedCallback() {
    this.render();
    let id = randomId();
    this.setAttribute("id", id);
    setTimeout(()=>document.querySelector("#"+id).remove(), 6000);
  }

  attributeChangedCallback(name, oldValue, newValue) {
    this.render();
  }

  render() {
    let node = getNode("app-toast");
    let error = this.getAttribute("error");
    if (error) {
      node.querySelector(".toast").classList.add("error");
    }
    let success = this.getAttribute("success");
    if (success) {
      node.querySelector(".toast").classList.add("success");
    }
    if (isDarkMode()) {
      node.querySelector(".toast").classList.add("dark-mode");
    }
    renderNode(this, node)
  }
}


class Button extends HTMLElement {
  static observedAttributes = ["icon", "color", "large", "disabled"];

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
    let node = getNode("app-button");
    let icon = this.getAttribute("icon");
    if (icon) {
      if (/^[a-z\-]*$/.test(icon)) {
        node.querySelector("use").setAttribute("xlink:href","/app/bytesize-symbols.min.svg#i-"+icon);
      } else if (icon.startsWith("http")) {
        node.querySelector("svg").remove();
        let img = document.createElement("img");
        img.setAttribute("src", icon);
        img.setAttribute("class", "button-image");
        node.querySelector('[name="icon"]').prepend(img);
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
    
    let large = this.getAttribute("large");
    if (large == "true") {
      node.querySelector("button").classList.add("class", "large");
    }
    
    let disabled = this.getAttribute("disabled");
    if (disabled == "true") {
      node.querySelector("button").disabled = true;
    } else {
      node.querySelector("button").disabled = false;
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
customElements.define("app-toast", Toast);
customElements.define("app-button", Button);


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

function createDialogButton(dialog, text, icon, slot, color) {
  let node = createButton(text, icon, slot, color);
  node.addEventListener('click', () => dialog.open());
  return node;
}

function createBackButton(url, router) {
  let node = document.createElement("app-button");
  node.textContent = " ";
  node.setAttribute("icon", "arrow-left");
  node.addEventListener('click', () => router.go(url));
  return node;
}

function createInfoDialog(info, heading) {
  let node = document.getElementById("dialog-info").content.cloneNode(true);
  let dialog = node.querySelector("app-dialog");
  node.querySelector("button").addEventListener('click', () => dialog.close());
  let title = createSlotElement("span", "title", heading);
  let text = createSlotElement("pre", "fields", info);
  dialog.append(title);
  dialog.append(text);
  return dialog;
}

function createEditDialog(editable, heading, callback) {
  let node = document.getElementById("dialog-edit").content.cloneNode(true);
  let dialog = node.querySelector("app-dialog");
  node.querySelector("button").addEventListener('click', () => dialog.close());
  let title = createSlotElement("span", "title", heading);
  dialog.append(title);

  let keys;
  if (Array.isArray(editable)) {
    keys = editable;
  } else {
    keys = Object.keys(editable);
  }

  for (const key of keys) {
    let label = createSlotElement("label", "fields", key);
    let input = createSlotElement("input", "fields", "");
    let id = randomId();
    input.setAttribute("id", id);
    input.setAttribute("type", "text");
    input.setAttribute("name", key);
    if (!Array.isArray(editable)) {
      input.value = editable[key];
    }
    label.htmlFor = id;
    dialog.append(label);
    dialog.append(input);
  }

  if (keys.length == 0) {
    let placeholder = createSlotElement("em", "fields", "None");
    dialog.append(placeholder);
  }

  node.querySelector('input[type="submit"]').addEventListener('click', (event) => {
    if (callback) {
      let inputs = dialog.querySelectorAll('input[type="text"]');
      let values = {};
      for (const input of inputs) {
        let name = input.getAttribute("name");
        values[name] = input.value;
      }
      callback(event, values);
    }
    dialog.close();
  });

  return dialog;
}

function createDeleteDialog(name, heading, callback) {
  let node = document.getElementById("dialog-delete").content.cloneNode(true);
  let dialog = node.querySelector("app-dialog");
  node.querySelector("button").addEventListener('click', () => dialog.close());
  node.querySelector('input[type="submit"]').addEventListener('click', (event) => {
    if (callback) {
      callback(event);
    }
    dialog.close();
  });
  let content = `Are you sure you want to delete ${name}?`;
  let title = createSlotElement("span", "title", heading);
  let text = createSlotElement("span", "fields", content);
  dialog.append(title);
  dialog.append(text);
  return dialog;
}

function createSlotElement(element, slot, text) {
  let node = document.createElement(element);
  node.slot = slot;
  node.textContent = text;
  return node;
}

function createToast(text, mode) {
  let node = document.createElement("app-toast");
  node.textContent = text;
  if (mode == "error" || mode == "success") {
    node.setAttribute(mode, "true");
  }
  return node;
}

function errorToast(error) {
  if (error) {
    let toast = createToast(error, "error");
    document.querySelector("body").appendChild(toast);
  }
}

function successToast(success) {
  if (success) {
    let toast = createToast(success, "success");
    document.querySelector("body").appendChild(toast);
  }
}


export {
  Throbber, Dialog, ListItem, Header, Button,
  createButton, createDialogButton, createBackButton,
  createInfoDialog, createEditDialog, createDeleteDialog,
  createSlotElement, createToast, errorToast, successToast
};
