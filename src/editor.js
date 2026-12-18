/*
 * The edit panel: lets the sender fill in To / Message / From, pick a language
 * and copy the share link.
 *
 * The server decides whether this page is a card someone received (see
 * api/index.ts). Recipients never get the panel, so this file does nothing then.
 */
(function () {
  "use strict";

  const boot = window.__JULEHILSEN__;
  if (!boot || boot.shared) return;

  const FIELDS = ["to", "msg", "from"];
  // The keys inside the share link. They must match api/index.ts, or old links break.
  const LINK_KEYS = {
    to: "input-til",
    msg: "input-hilsen",
    from: "input-fra",
  };
  const PENCIL =
    '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.21a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>' +
    "</svg>";

  const languages = boot.languages;
  const limits = boot.limits;
  const state = {
    lang: boot.lang,
    values: { to: "", msg: "", from: "" },
    open: false,
  };
  const wide = window.matchMedia("(min-width: 1100px)");
  const els = {};
  let statusTimer;

  const t = () => languages[state.lang];

  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (name) {
      const value = props[name];
      if (value === false || value == null) return;
      if (name.indexOf("on") === 0) {
        el.addEventListener(name.slice(2).toLowerCase(), value);
      } else {
        el.setAttribute(name, value === true ? "" : value);
      }
    });
    el.append(...children);
    return el;
  }

  function build() {
    // The button that opens the panel. Big and labelled so it is easy to find.
    const icon = h("span", { class: "editor__icon" });
    icon.innerHTML = PENCIL;
    els.openLabel = h("span");
    els.openBtn = h(
      "button",
      {
        type: "button",
        class: "editor__open",
        "aria-expanded": "false",
        "aria-controls": "editor-panel",
        onClick: function () {
          setOpen(true, true);
        },
      },
      icon,
      els.openLabel,
    );

    els.title = h("h2", { id: "editor-title" });
    els.close = h(
      "button",
      {
        type: "button",
        class: "editor__close",
        onClick: function () {
          setOpen(false, true);
        },
      },
      "×",
    );
    els.intro = h("p", { class: "editor__intro" });

    els.langLabel = h("span", { class: "editor__label", id: "editor-lang-label" });
    const langRadios = Object.keys(languages).map(function (code) {
      const input = h("input", {
        type: "radio",
        name: "editor-lang",
        value: code,
        checked: code === state.lang,
        onChange: function () {
          setLang(code);
        },
      });
      return h(
        "label",
        { class: "editor__lang", lang: languages[code].htmlLang },
        input,
        h("span", {}, languages[code].name),
      );
    });

    els.fields = {};
    FIELDS.forEach(function (key) {
      const id = "editor-" + key;
      const isMessage = key === "msg";
      const control = h(isMessage ? "textarea" : "input", {
        id: id,
        name: key,
        type: isMessage ? false : "text",
        rows: isMessage ? 4 : false,
        maxlength: limits[key],
        autocomplete: "off",
        onInput: function (e) {
          onField(key, e.target);
        },
      });
      const label = h("label", { for: id });
      els.fields[key] = {
        label: label,
        control: control,
        wrap: h("div", { class: "editor__field" }, label, control),
      };
    });

    els.shareTitle = h("h3");
    els.link = h("input", {
      type: "text",
      readonly: true,
      class: "editor__link",
      onFocus: function (e) {
        e.target.select();
      },
    });
    els.copy = h("button", {
      type: "button",
      class: "editor__copy",
      onClick: copyLink,
    });
    els.status = h("p", { class: "editor__status", role: "status" });

    els.panel = h(
      "aside",
      {
        class: "editor__panel",
        id: "editor-panel",
        "aria-labelledby": "editor-title",
      },
      h("header", { class: "editor__header" }, els.title, els.close),
      h(
        "div",
        { class: "editor__body" },
        els.intro,
        h(
          "div",
          { class: "editor__group" },
          els.langLabel,
          h(
            "div",
            {
              class: "editor__langs",
              role: "radiogroup",
              "aria-labelledby": "editor-lang-label",
            },
            ...langRadios,
          ),
        ),
        ...FIELDS.map(function (key) {
          return els.fields[key].wrap;
        }),
      ),
      h(
        "footer",
        { class: "editor__footer" },
        els.shareTitle,
        h("div", { class: "editor__share" }, els.link, els.copy),
        els.status,
      ),
    );

    els.root = h("div", { class: "editor" }, els.openBtn, els.panel);
  }

  // Everything the user can read, in the current language.
  function applyTexts() {
    const ui = t().ui;
    els.openLabel.textContent = ui.open;
    els.title.textContent = ui.title;
    els.intro.textContent = ui.intro;
    els.close.setAttribute("aria-label", ui.close);
    els.langLabel.textContent = ui.language;
    FIELDS.forEach(function (key) {
      els.fields[key].label.textContent = ui[key];
      // Empty field = the card shows this text, so show it as a hint.
      els.fields[key].control.placeholder = t().card[key];
    });
    els.shareTitle.textContent = ui.shareTitle;
    els.link.setAttribute("aria-label", ui.shareTitle);
    els.copy.textContent = ui.copy;
  }

  // The card shows what was typed, or the language's default text when empty.
  function renderCard() {
    FIELDS.forEach(function (key) {
      const node = document.querySelector('[data-field="' + key + '"]');
      if (node) node.textContent = state.values[key].trim() || t().card[key];
    });
  }

  function buildLink() {
    if (!window.LZString) return "";
    const params = new URLSearchParams();
    FIELDS.forEach(function (key) {
      const value = state.values[key].trim();
      if (value) params.set(LINK_KEYS[key], value);
    });
    // /en/sindre-holm?c=<card>. The name is only there to make the link readable.
    const slug = slugify(state.values.from);
    return (
      location.origin +
      "/" +
      t().path +
      (slug ? "/" + slug : "") +
      "?c=" +
      LZString.compressToEncodedURIComponent(params.toString())
    );
  }

  // "Åse Ødegård" -> "ase-odegard"
  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/æ/g, "ae")
      .replace(/ø/g, "o")
      .replace(/å/g, "a")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+/, "")
      .slice(0, 30)
      .replace(/-+$/, "");
  }

  function updateLink() {
    const link = buildLink();
    els.link.value = link;
    els.copy.disabled = !link;
    clearStatus();
  }

  function onField(key, control) {
    let value = control.value;
    if (/[\r\n]/.test(value)) {
      value = value.replace(/\s*[\r\n]+\s*/g, " ");
      control.value = value;
    }
    state.values[key] = value;
    renderCard();
    updateLink();
  }

  function setLang(code) {
    if (!languages[code]) return;
    state.lang = code;
    document.documentElement.lang = languages[code].htmlLang;
    document.title = languages[code].og.titleDefault;
    // Keep the address in step (/en, /sv, /no) so a reload stays in this language
    history.replaceState(null, "", "/" + languages[code].path);
    applyTexts();
    renderCard();
    updateLink();
  }

  function setOpen(open, byUser) {
    state.open = open;
    document.body.classList.toggle("editor-open", open);
    els.root.classList.toggle("editor--open", open);
    els.openBtn.setAttribute("aria-expanded", String(open));
    els.panel.inert = !open;
    if (byUser) {
      (open ? els.fields.to.control : els.openBtn).focus({ preventScroll: true });
    }
  }

  function clearStatus() {
    clearTimeout(statusTimer);
    els.status.textContent = "";
    els.status.classList.remove("is-error");
    els.copy.classList.remove("is-done");
  }

  function flash(message, ok) {
    clearStatus();
    els.status.textContent = message;
    els.status.classList.toggle("is-error", !ok);
    els.copy.classList.toggle("is-done", ok);
    statusTimer = setTimeout(clearStatus, ok ? 2500 : 6000);
  }

  async function copyLink() {
    const url = els.link.value;
    if (!url) return;
    let ok = false;
    try {
      await navigator.clipboard.writeText(url);
      ok = true;
    } catch (e) {
      els.link.select();
      try {
        ok = document.execCommand("copy");
      } catch (e2) {
        ok = false;
      }
    }
    flash(ok ? t().ui.copied : t().ui.copyFailed, ok);
  }

  build();
  document.body.classList.add("editing");
  document.body.append(els.root);
  applyTexts();
  renderCard();
  updateLink();
  // Wide screens have room beside the card, so show the panel right away.
  setOpen(wide.matches, false);

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && state.open) setOpen(false, true);
  });
})();
