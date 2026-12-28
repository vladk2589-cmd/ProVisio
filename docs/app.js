"use strict";
const $ = (s) => document.querySelector(s);
const menu = $(".hamburger"),
  nav = $("nav");
const toggle = (open) => {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
};
menu.onclick = () => toggle(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (nav.classList.contains("open") && !menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});

const modes = [
  ["slides", $(".desc h2").textContent, $(".desc p").textContent],
  [
    "editor",
    "Один шаблон для кількох пісень",
    "Змінюйте шрифт, розташування тексту та фон. Збережіть оформлення як шаблон, щоб застосувати його до наступної пісні.",
  ],
  [
    "bible",
    "Кілька віршів на екрані",
    "Знайдіть книгу за назвою й виберіть вірші з Ctrl або Shift. Розмір тексту підлаштується під екран. Стрілки перемикають вірші. Подвійний клік в історії повертає уривок на екран.",
  ],
  [
    "timer",
    "Відлік до початку служіння",
    "Задайте тривалість відліку, виберіть розмір цифр і розташуйте таймер у центрі або в куті екрана. Коли залишається менше години, видно тільки хвилини й секунди. На нулі відлік зупиняється.",
  ],
];
const viewer = $("#viewer"),
  tabs = $("#tabs"),
  mainTabs = $(".modes");
tabs.innerHTML = mainTabs.innerHTML;
function refresh(el) {
  el.classList.remove("swap");
  void el.offsetWidth;
  el.classList.add("swap");
}
let current = 0,
  shown = 0;
function select(i, modal) {
  const [file, title, info] = modes[i];
  const target = modal ? viewer : $("#features");
  const pic = target.querySelector("img");
  pic.src = file + ".png?v=general212";
  pic.alt = title + " у ProVisio";
  refresh(pic);
  if (modal) {
    shown = i;
    $(".caption").textContent = info;
  } else {
    current = i;
    $(".desc h2").textContent = title;
    $(".desc p").textContent = info;
    refresh($(".desc"));
  }
  [...(modal ? tabs : mainTabs).children].forEach((el, j) =>
    el.setAttribute("aria-pressed", String(j === i)),
  );
}
for (const group of [tabs, mainTabs]) {
  Array.from(group.children).forEach(
    (b, i) => (b.onclick = () => select(i, group === tabs)),
  );
}
function show(i) {
  select(i, true);
  viewer.showModal();
  tabs.children[i].focus({ preventScroll: true });
}

$(".frame").onclick = () => show(current);
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    select((shown + (e.key === "ArrowRight" ? 1 : 3)) % 4, true);
    tabs.children[shown].focus();
  }
});
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      dialog.close();
  });
}

const theme = $(".theme");
function syncTheme() {
  const night = document.documentElement.classList.contains("night");
  theme.setAttribute("aria-checked", String(night));
  theme.title = night ? "Увімкнути світлу тему" : "Увімкнути темну тему";
  $("meta[name=theme-color]").content = night ? "#070a14" : "#edf5ff";
}
syncTheme();
theme.onclick = () => {
  writePref(
    "night",
    String(document.documentElement.classList.toggle("night")),
  );
  syncTheme();
};
const paths = document.querySelectorAll(".paths button");
for (const button of paths) {
  button.onclick = () => {
    for (const option of paths) {
      const selected = button === option;
      option.setAttribute("aria-pressed", String(selected));
      document.getElementById(option.getAttribute("aria-controls")).hidden =
        !selected;
    }
  };
}
function expandFAQ() {
  if (location.hash === "#integrity") $("#integrity").open = true;
}
expandFAQ();
window.addEventListener("hashchange", expandFAQ);
$('a[href="#integrity"]').onclick = () => {
  $("#integrity").open = true;
};
const demo = $("#demo"),
  track = $(".film"),
  play = $("#play"),
  full = $(".full");
const scenes = [
  [1, "Новий день"],
  [3, "Промінь ранковий торкається вікон,\nТиша спадає з розбуджених вулиць."],
  [5, "Ми відкриваємо день для добра,\nКожна хвилина для нього пора."],
  [2, "За новий день ми дякуємо Тобі.\nМир і любов нехай живуть у нас."],
  [4, "Мир вам!"],
];
let idx = 0,
  autoplay;
function pause() {
  clearTimeout(autoplay);
  autoplay = undefined;
  play.setAttribute("aria-label", "Автопоказ");
  play.classList.remove("playing");
}
function jump(n, automatic = false) {
  if (!automatic) pause();
  idx = Math.min(Math.max(n, 0), scenes.length - 1);
  const [id, line] = scenes[idx];
  $(".slide img").src = "scene" + id + ".jpg";
  $(".slide p").textContent = line;
  $(".slide p").classList.toggle("lyric", line.includes("\n"));
  refresh($(".slide"));
  $("#counter").textContent = idx + 1 + " / " + scenes.length;
  $(".previous").disabled = idx === 0;
  $(".next").disabled = idx === scenes.length - 1;
  Array.from(track.children).forEach((el, j) =>
    el.setAttribute("aria-pressed", String(idx === j)),
  );
}
scenes.forEach(([picture, label], i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", "Слайд " + (i + 1) + ". " + label);
  b.style.backgroundImage = "url(scene" + picture + ".jpg)";
  b.onclick = () => jump(i);
  track.append(b);
});
function advance() {
  if (idx === scenes.length - 1) {
    pause();
    return;
  }
  autoplay = setTimeout(() => {
    jump(idx + 1, true);
    advance();
  }, 5000);
}
play.onclick = () => {
  if (autoplay) {
    pause();
    return;
  }
  if (idx === scenes.length - 1) jump(0);
  play.classList.add("playing");
  play.setAttribute("aria-label", "Пауза");
  advance();
};
$("#sample").onclick = () => {
  jump(0);
  demo.showModal();
  play.focus();
};
$(".previous").onclick = () => jump(idx - 1);
$(".next").onclick = () => jump(idx + 1);
demo.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    jump(idx + (e.key === "ArrowRight" ? 1 : -1));
  }
});
if (!document.fullscreenEnabled) full.hidden = true;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $(".slide").requestFullscreen();
  } catch {
    full.hidden = true;
  }
};
document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement) {
    document.fullscreenElement.focus();
    document.fullscreenElement.onkeydown = (e) => {
      if (e.key === " ") {
        e.preventDefault();
        play.click();
      }
    };
  } else play.focus({ preventScroll: true });
});
document.querySelector(".slide").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
};
demo.onclose = pause;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const showSection = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          showSection.unobserve(e.target);
          e.target.animate(
            [
              { opacity: 0, transform: "translateY(16px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 530, easing: "cubic-bezier(.22,1,.36,1)" },
          );
        }
    },
    { threshold: 0.04 },
  );
  document
    .querySelectorAll(".section:not([hidden])")
    .forEach((el) => showSection.observe(el));
  document.querySelectorAll("details").forEach((el) =>
    el.addEventListener("toggle", () => {
      if (el.open)
        el.querySelector("p")?.animate(
          [
            { opacity: 0, transform: "translateY(-5px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 240 },
        );
    }),
  );
}
