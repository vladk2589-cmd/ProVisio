"use strict";
function readPref(key) {
  try {
    return localStorage.getItem("provisio-" + key);
  } catch {
    return null;
  }
}
function writePref(key, value) {
  try {
    localStorage.setItem("provisio-" + key, value);
  } catch {}
}
document.documentElement.classList.toggle(
  "night",
  readPref("night") !== "false",
);
