
function isDarkMode() {
  let darkMode = localStorage.getItem("dark-mode");
  return darkMode && darkMode == "true";
}

function setupDarkMode(button) {
  if (button) {
    let main = document.querySelector("main");
    button.addEventListener('click', () => {
      toggleDarkMode();
      setDarkMode(button);
    });
    setDarkMode(button);
  }
}

function toggleDarkMode() {
  if (isDarkMode()) {
    localStorage.setItem("dark-mode", false);
  } else {
    localStorage.setItem("dark-mode", true);
  }
}

function setDarkMode(button) {
  let main = document.querySelector("main");
  if (isDarkMode()) {
    main.classList.add("dark-mode");
    button.setAttribute("icon", "🔅");
    button.textContent = "Light mode";
  } else {
    main.classList.remove("dark-mode");
    button.setAttribute("icon", "moon");
    button.textContent = "Dark mode";
  }
}

export { isDarkMode, setupDarkMode };
