import { app } from "../../../scripts/app.js";
import { api } from "../../../scripts/api.js";

const API_ROOT = "/kemmy-sequential-prompt-list";
const LANGUAGE_KEY = "kemmy-sequential-prompt-list.language";
const JAPANESE = {
  "Language": "表示言語", "Prompt list files": "リストファイル",
  "Open a saved list or start a new one. Save to keep your edits in a JSON file.": "保存済みリストを開くか、新規ファイルで始めます。編集をJSONに残すには保存してください。",
  "Prompt items": "実行する項目",
  "Each checked item runs once, from top to bottom.": "チェックした項目を上から順に1回ずつ実行します。",
  "Select the folder that contains your wildcard files. Each line becomes one list item.": "ワイルドカードのフォルダーを選びます。TXTの有効な1行を1項目として追加します。",
  "Run settings": "実行設定", "Run mode": "実行する内容",
  "List, then random prompts": "リストの後にランダム生成", "List only": "リストのみ",
  "Random prompts only": "ランダム生成のみ",
  "Random prompt template": "ランダム生成のテンプレート", "Random prompt count": "ランダム生成の件数",
  "Wildcard seed": "抽選シード", "Seed for each prompt": "項目ごとのシード",
  "Increment": "1ずつ増やす", "Fixed": "固定", "Randomize": "ランダム", "Decrement": "1ずつ減らす",
  "After each run": "実行後のシード", "Skip duplicate expansions": "重複した抽選結果を除外",
  "Use __name__ to draw from a wildcard file. For ordered TXT lines, import them into the list below.": "__名前__ でワイルドカードを抽選します。TXTを上から順に使う場合は下のリストに取り込んでください。",
  "Prefix prompt": "前に付けるプロンプト", "Suffix prompt": "後ろに付けるプロンプト",
  "Prompt": "プロンプト", "Conditioning": "条件付け", "CLIP": "CLIP",
  "New file": "新規ファイル", "Load": "読み込み", "Save": "保存", "Refresh": "更新",
  "Choose saved JSON...": "保存済みJSONを選択…", "New filename.json": "ファイル名.json",
  "Wildcard TXT": "ワイルドカードTXT", "Choose wildcard folder": "フォルダーを選択",
  "Choose wildcard TXT...": "TXTファイルを選択…", "Append lines": "行を追加",
  "+ Add List Item": "+ 項目を追加", "Enable all": "全選択", "Disable all": "全解除",
  "Duplicate": "複製", "Delete": "削除", "Move up": "上へ", "Move down": "下へ",
  "Enable item": "項目を有効にする", "Item title": "項目名",
  "One list item's prompt. Line breaks remain inside this item.": "1項目分のプロンプト。改行しても同じ項目です。",
  "No list items. Add an item or import a TXT file.": "項目がありません。項目を追加するか、TXTを取り込んでください。",
  "Start an empty list? Save any edits you want to keep first.": "空のリストを開始しますか？残したい編集は先に保存してください。",
  "New list. Enter a filename and press Save.": "空のリストを開始しました。ファイル名を入力して保存してください。",
  "A JSON with this name already exists. Choose a new name.": "同名のJSONがあります。別のファイル名を入力してください。",
  "Select a saved JSON file first.": "先に保存済みJSONを選んでください。",
  "Enter a filename before saving.": "保存するファイル名を入力してください。",
  "File list refreshed.": "ファイル一覧を更新しました。",
  "No TXT files found.": "TXTファイルが見つかりません。",
  "No non-comment prompt lines found.": "取り込める行がありません。",
  "The list changed while importing. Please try again.": "取り込み中にリストが切り替わりました。もう一度お試しください。",
};

const css = `
.dom-widget:has(> .opt-panel){background:transparent!important;border:0!important;box-shadow:none!important;outline:0!important}
.opt-panel{font:12px sans-serif;color:var(--input-text,#ddd);background:var(--comfy-input-bg,#222);padding:8px;border-radius:6px;box-sizing:border-box;width:100%;max-width:100%;overflow-x:hidden;overflow-y:auto;max-height:620px;overscroll-behavior:contain}
.opt-library-panel{height:620px;max-height:620px;overflow:hidden;display:flex;flex-direction:column}
.opt-toolbar,.opt-row-actions{display:flex;gap:5px;align-items:center;margin-bottom:6px;flex-wrap:wrap;min-width:0;max-width:100%}.opt-toolbar>*,.opt-row-actions>*{min-width:0;max-width:100%}
.opt-file-grid{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px;width:100%;margin-bottom:5px}.opt-file-grid select,.opt-file-grid input{min-width:0}
.opt-top-spacer{height:16px;min-height:16px;flex:none}
.opt-filter-bar{position:sticky;top:0;z-index:2;background:var(--comfy-input-bg,#222);padding:4px 0 6px}
.opt-filter-grid{display:grid;grid-template-columns:minmax(120px,1fr) minmax(90px,.6fr);gap:5px}
.opt-tabs{display:flex;gap:4px;overflow-x:auto;white-space:nowrap;padding:4px 0;scrollbar-width:thin;overscroll-behavior:contain}.opt-tab{flex:0 0 auto}.opt-tab-active{border-color:#6aa9ff!important;background:#17395d!important}
.opt-category-editor{border:1px solid #555;border-radius:6px;padding:7px;margin:6px 0}.opt-category-row{display:grid;grid-template-columns:minmax(100px,1fr) auto auto;gap:5px;align-items:center;margin:5px 0}
.opt-selection-summary{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:6px 0}.opt-selection-summary .opt-count{font-weight:700;flex:1}
.opt-selected-pane{flex:0 1 auto;max-height:190px;min-height:0;overflow:auto;border-bottom:1px solid #555;padding-bottom:6px;overscroll-behavior:contain}
.opt-library-pane{flex:1 1 auto;min-height:160px;overflow-x:hidden;overflow-y:auto;padding-top:4px;overscroll-behavior:contain}
.opt-panel button,.opt-panel input,.opt-panel select,.opt-panel textarea{font:inherit;color:inherit;background:#292929;border:1px solid #555;border-radius:4px;padding:4px;box-sizing:border-box}
.opt-panel button{cursor:pointer}.opt-panel button:hover{background:#3a3a3a}.opt-panel input[type=text],.opt-panel textarea,.opt-panel select{width:100%}
.opt-list-section{border-bottom:1px solid var(--border-color,#555);margin-bottom:8px;padding-bottom:6px}
.opt-list-header{display:flex;justify-content:space-between;gap:6px;margin-bottom:6px;flex-wrap:wrap}
.opt-list-header select{width:auto}.opt-panel button.opt-primary{border-color:#6197bb;background:#254057;color:#f1f7ff}
.opt-panel .opt-language{align-items:center;display:flex;justify-content:space-between;gap:8px;margin:0 0 10px}
.opt-language select{width:auto}.opt-section-title{display:block;font-weight:700;margin:0 0 4px}
.opt-hint{line-height:1.45;margin:0 0 7px;color:var(--input-text,#ddd);opacity:.8}
.opt-setting{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:5px;flex-wrap:wrap}
.opt-setting select,.opt-setting input[type=number]{width:min(100%,185px)}.opt-setting textarea{min-height:58px}
.opt-panel summary{cursor:pointer;margin-bottom:6px}.opt-panel button:disabled{opacity:.5;cursor:default}
.opt-panel :focus-visible{outline:2px solid #78b8e1;outline-offset:1px}
.opt-card{border:1px solid #555;border-radius:6px;padding:6px;margin:6px 0;background:#202020;max-width:100%;box-sizing:border-box}.opt-card-head{display:flex;gap:6px;align-items:center;min-width:0;max-width:100%;flex-wrap:wrap}.opt-card img,.opt-card-head>img{width:58px;height:58px;min-width:58px;object-fit:cover;border-radius:5px;background:#111}.opt-card textarea{min-height:58px;resize:vertical;margin-top:5px}.opt-muted{opacity:.7}.opt-selected{border-color:#6aa9ff;background:#17283c;box-shadow:inset 3px 0 #6aa9ff}.opt-title{font-weight:700;margin:5px 0}.opt-hidden{display:none!important}.opt-status{min-height:16px;color:#9dccff}
`;

function ensureStyles() {
  if (document.getElementById("ordered-prompt-tools-style")) return;
  const style = document.createElement("style");
  style.id = "ordered-prompt-tools-style";
  style.textContent = css;
  document.head.appendChild(style);
}

function parseJSON(value, fallback) {
  try { return typeof value === "string" ? JSON.parse(value) : (value ?? fallback); }
  catch { return fallback; }
}

function uuid() {
  return globalThis.crypto?.randomUUID?.() || `opt-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function findWidget(node, name) {
  return node.widgets?.find((widget) => widget.name === name);
}

function hideWidget(widget, preserveBehavior = false) {
  if (!widget) return;
  widget.hidden = true;
  if (widget.element) widget.element.hidden = true;
  if (!preserveBehavior) widget.type = "hidden";
  widget.draw = () => {};
  widget.computeSize = () => [0, 0];
  widget.computeLayoutSize = () => ({ minHeight: 0, maxHeight: 0, minWidth: 0, maxWidth: 0 });
  if (!preserveBehavior) widget.serializeValue = async () => widget.value;
}

function element(tag, properties = {}, children = []) {
  const item = document.createElement(tag);
  Object.assign(item, properties);
  for (const child of children) item.append(child);
  return item;
}

function isolateDomWidgetWheel(container) {
  container.setAttribute("data-capture-wheel", "true");
  const stopCanvasWheel = (event) => event.stopPropagation();
  container.addEventListener("wheel", stopCanvasWheel, { capture: true, passive: true });
  container.addEventListener("mousewheel", stopCanvasWheel, { capture: true, passive: true });
}

async function jsonRequest(url, options = {}) {
  const response = await api.fetchApi(url, options);
  if (!response.ok) throw new Error((await response.text()) || `${response.status}`);
  return response.json();
}

function addDomEditor(node, name, container, minHeight = 520, refreshControls = () => {}) {
  const widgetMargin = 0;
  const syncWidth = () => {
    const width = Math.max(100, Number(node.size?.[0] || 0) - widgetMargin * 2);
    container.style.width = `${width}px`;
    container.style.maxWidth = `${width}px`;
    container.style.minWidth = "0";
  };
  const widget = node.addDOMWidget(name, "custom", container, {
    serialize: false,
    hideOnZoom: false,
    getValue: () => null,
    setValue: () => {},
    margin: widgetMargin,
    onDraw: () => { syncWidth(); refreshControls(); },
    afterResize: syncWidth,
  });
  syncWidth();
  container.style.setProperty("--comfy-widget-min-height", `${minHeight}px`);
  container.style.setProperty("--comfy-widget-height", `${minHeight}px`);
  widget.computeSize = () => [0, minHeight];
  node.setSize([node.size[0], Math.max(node.size[1], minHeight + 150)]);
  return widget;
}
function setupListNode(node) {
  ensureStyles();
  const stateWidget = findWidget(node, "records_json");
  hideWidget(stateWidget);
  let state = parseJSON(stateWidget?.value, { version: 1, records: [] });
  state.records ||= [];
  let language = "en";
  try { if (localStorage.getItem(LANGUAGE_KEY) === "ja") language = "ja"; } catch {}
  const t = (label) => language === "ja" ? (JAPANESE[label] || label) : label;
  const labels = [];
  function localized(item, property, label) {
    item[property] = t(label);
    labels.push([item, property, label]);
    return item;
  }
  function button(label, onclick, properties = {}) {
    return localized(element("button", { onclick, ...properties }), "textContent", label);
  }
  const container = element("div", { className: "opt-panel" });
  isolateDomWidgetWheel(container);
  const topSpacer = element("div", { className: "opt-top-spacer" });
  const status = element("div", { className: "opt-status" });
  const listArea = element("div");
  const controls = [];
  function setting(name, label, type, options = []) {
    const widget = findWidget(node, name);
    if (!widget) return null;
    hideWidget(widget, true);
    const select = options.length > 0;
    const field = element(select ? "select" : type === "textarea" ? "textarea" : "input");
    if (!select && type !== "textarea") field.type = type;
    if (type === "number") {
      field.min = widget.options?.min ?? 0;
      if (widget.options?.max !== undefined) field.max = widget.options.max;
      field.step = 1;
    }
    for (const [value, text] of options) {
      field.append(localized(element("option", { value }), "textContent", text));
    }
    const refresh = () => {
      field.disabled = (node.inputs || []).some((input) => input.name === name && input.link != null);
      if (document.activeElement === field) return;
      if (type === "checkbox") field.checked = Boolean(widget.value);
      else if (field.value !== String(widget.value ?? "")) field.value = String(widget.value ?? "");
    };
    const edit = () => {
      if (type === "number" && (!field.value || !field.checkValidity())) return;
      const value = type === "checkbox" ? field.checked : type === "number" ? Number(field.value) : field.value;
      widget.value = value;
      widget.callback?.(value);
      node.graph?.setDirtyCanvas(true, true);
    };
    if (type === "textarea") field.oninput = edit;
    else field.onchange = edit;
    field.onblur = refresh;
    controls.push(refresh);
    refresh();
    return element("label", { className: "opt-setting" }, [localized(element("span"), "textContent", label), field]);
  }
  const settings = [
    setting("run_mode", "Run mode", "select", [
      ["scenario then dynamic", "List, then random prompts"], ["scenario only", "List only"],
      ["dynamic only", "Random prompts only"],
    ]),
    setting("dynamic_prompt_template", "Random prompt template", "textarea"),
    setting("dynamic_count", "Random prompt count", "number"),
    setting("dynamic_seed", "Wildcard seed", "number"),
    setting("control_after_generate", "After each run", "select", [
      ["fixed", "Fixed"], ["increment", "Increment"], ["decrement", "Decrement"], ["randomize", "Randomize"],
    ]),
    setting("seed_mode", "Seed for each prompt", "select", [["increment", "Increment"], ["fixed", "Fixed"]]),
    setting("avoid_duplicates", "Skip duplicate expansions", "checkbox"),
  ].filter(Boolean);
  function translatePorts() {
    const portLabels = {
      clip: "CLIP", prefix_prompt: "Prefix prompt", suffix_prompt: "Suffix prompt",
      conditioning: "Conditioning", prompt: "Prompt",
    };
    for (const port of [...(node.inputs || []), ...(node.outputs || [])]) {
      const label = portLabels[port.name];
      if (label) port.label = t(label);
    }
    node.graph?.setDirtyCanvas(true, true);
  }
  const fileName = localized(element("input", { type: "text", value: state.file_name || "", style: "flex:1" }), "placeholder", "New filename.json");
  const fileSelect = element("select", { title: "Saved prompt-list JSON files" });
  const wildcardFiles = new Map();
  const wildcardFolder = element("input", { type: "file", multiple: true, hidden: true });
  wildcardFolder.setAttribute("webkitdirectory", "");
  const wildcardSelect = element("select", { title: "Wildcard text files in the chosen folder" });
  const wildcardPlaceholder = () => element("option", { value: "", textContent: t("Choose wildcard TXT...") });
  wildcardSelect.append(wildcardPlaceholder());
  const importWildcard = button("Append lines", null, { disabled: true });
  let importing = false;
  const updateImportButton = () => {
    importWildcard.disabled = importing || !wildcardFiles.has(wildcardSelect.value);
  };

  wildcardFolder.onchange = () => {
    wildcardFiles.clear();
    wildcardSelect.replaceChildren(wildcardPlaceholder());
    const files = Array.from(wildcardFolder.files || [])
      .filter((file) => /\.txt$/i.test(file.name))
      .sort((a, b) => a.webkitRelativePath.localeCompare(b.webkitRelativePath, undefined, { numeric: true }));
    for (const file of files) {
      const path = file.webkitRelativePath || file.name;
      wildcardFiles.set(path, file);
      wildcardSelect.append(element("option", { value: path, textContent: path }));
    }
    if (files.length === 1) wildcardSelect.selectedIndex = 1;
    status.textContent = files.length ? (language === "ja" ? `TXTファイル ${files.length} 件` : `Found ${files.length} TXT file(s).`) : t("No TXT files found.");
    wildcardFolder.value = "";
    updateImportButton();
  };
  wildcardSelect.onchange = updateImportButton;
  importWildcard.onclick = async () => {
    const file = wildcardFiles.get(wildcardSelect.value);
    if (!file || importing || fileBusy) return;
    const destination = state;
    importing = true;
    updateImportButton();
    try {
      const content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
      const records = content.split(/\r\n|\n|\r/).flatMap((line, index) => {
        const prompt = line.trim();
        return prompt && !prompt.startsWith("#")
          ? [{ id: uuid(), enabled: true, title: `${file.name} #${index + 1}`, prompt }]
          : [];
      });
      if (state !== destination) throw new Error(t("The list changed while importing. Please try again."));
      if (!records.length) throw new Error(t("No non-comment prompt lines found."));
      state.records = state.records.concat(records);
      sync();
      render();
      status.textContent = language === "ja" ? `${file.name} の ${records.length} 行を追加しました。JSONに残すには保存してください。` : `Appended ${records.length} line(s) from ${file.name}. Save to keep them in a list JSON.`;
    } catch (error) {
      status.textContent = language === "ja" ? `TXT（UTF-8）の取り込みに失敗しました。 ${error.message}` : `Could not import TXT (UTF-8): ${error.message}`;
    } finally {
      importing = false;
      updateImportButton();
    }
  };

  function setFileName(value) {
    fileName.value = value || "";
    state.file_name = fileName.value;
    sync();
  }

  async function refreshFiles(preferred = fileName.value) {
    const result = await jsonRequest(`${API_ROOT}/lists`);
    fileSelect.replaceChildren(element("option", { value: "", textContent: t("Choose saved JSON...") }));
    for (const name of result.files || []) {
      fileSelect.append(element("option", { value: name, textContent: name }));
    }
    fileSelect.value = (result.files || []).includes(preferred) ? preferred : "";
    fileSelect.title = result.directory ? `Saved in: ${result.directory}` : "Saved prompt-list JSON files";
  }

  async function loadCurrentFile() {
    const requested = fileName.value.trim();
    if (!requested) throw new Error(t("Select a saved JSON file first."));
    state = await jsonRequest(`${API_ROOT}/lists/${encodeURIComponent(requested)}`);
    state.records ||= [];
    fileName.value = state.file_name || requested;
    sync(); render();
    await refreshFiles(fileName.value);
    status.textContent = language === "ja" ? `${fileName.value} を読み込みました。` : `Loaded ${fileName.value}`;
  }

  async function saveCurrentFile() {
    const requested = fileName.value.trim();
    if (!requested) throw new Error(t("Enter a filename before saving."));
    if (state.new_file) {
      const result = await jsonRequest(`${API_ROOT}/lists`);
      const normalized = requested.normalize("NFC").replace(/[. ]+$/, "");
      const name = (/\.json$/i.test(normalized) ? normalized : normalized + ".json").toLowerCase();
      if ((result.files || []).some((file) => file.normalize("NFC").toLowerCase() === name)) {
        throw new Error(t("A JSON with this name already exists. Choose a new name."));
      }
    }
    state.file_name = requested;
    const saved = await jsonRequest(`${API_ROOT}/lists/${encodeURIComponent(requested)}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(state) });
    state.file_name = saved.file_name || requested;
    delete state.new_file;
    fileName.value = saved.file_name || requested;
    sync(); render();
    await refreshFiles(fileName.value);
    status.textContent = language === "ja" ? `${fileName.value} を保存しました。` : `Saved ${fileName.value}`;
  }

  function sync() {
    if (stateWidget) { stateWidget.value = JSON.stringify(state); stateWidget.callback?.(stateWidget.value); }
    node.graph?.setDirtyCanvas(true, true);
  }

  function move(index, delta) {
    const next = index + delta;
    if (next < 0 || next >= state.records.length) return;
    [state.records[index], state.records[next]] = [state.records[next], state.records[index]];
    sync(); render();
  }

  function addRecord(record = {}) {
    state.records.push({ id: uuid(), enabled: true, title: `List Item ${String(state.records.length + 1).padStart(3, "0")}`, prompt: "", ...record });
    sync(); render();
  }

  function render() {
    listArea.replaceChildren();
    state.records.forEach((record, index) => {
      const card = element("div", { className: "opt-card" });
      const enabled = element("input", { type: "checkbox", checked: record.enabled !== false, onchange: () => { record.enabled = enabled.checked; sync(); } });
      enabled.setAttribute("aria-label", t("Enable item"));
      const title = element("input", { type: "text", value: record.title || `List Item ${String(index + 1).padStart(3, "0")}`, style: "flex:1", oninput: () => { record.title = title.value; sync(); } });
      title.setAttribute("aria-label", t("Item title"));
      const head = element("div", { className: "opt-card-head" }, [enabled, element("span", { textContent: `#${String(index + 1).padStart(3, "0")}` }), title]);
      const prompt = element("textarea", { value: record.prompt || "", placeholder: t("One list item's prompt. Line breaks remain inside this item."), oninput: () => { record.prompt = prompt.value; sync(); } });
      prompt.setAttribute("aria-label", "Prompt");
      const actions = element("div", { className: "opt-row-actions" }, [
        element("button", { textContent: "↑", title: t("Move up"), onclick: () => move(index, -1) }),
        element("button", { textContent: "↓", title: t("Move down"), onclick: () => move(index, 1) }),
        element("button", { textContent: t("Duplicate"), onclick: () => addRecord({ ...record, id: uuid(), title: `${record.title || "List Item"} copy` }) }),
        element("button", { textContent: t("Delete"), onclick: () => { state.records.splice(index, 1); sync(); render(); } }),
      ]);
      card.append(head, prompt, actions); listArea.append(card);
    });
    if (!state.records.length) listArea.append(element("div", { className: "opt-muted", textContent: t("No list items. Add an item or import a TXT file.") }));
  }

  let fileBusy = false;
  const fileAction = (action) => async () => {
    if (fileBusy || importing) return;
    fileBusy = true;
    fileName.disabled = fileSelect.disabled = true;
    try { await action(); }
    catch (error) { status.textContent = error.message; }
    finally {
      fileBusy = false;
      fileName.disabled = fileSelect.disabled = false;
    }
  };
  const newFile = button("New file", () => {
    if (fileBusy || importing) return;
    if (state.records.length && !window.confirm(t("Start an empty list? Save any edits you want to keep first."))) return;
    state = { version: 1, records: [], file_name: "", new_file: true };
    fileName.value = fileSelect.value = "";
    sync();
    render();
    status.textContent = t("New list. Enter a filename and press Save.");
    fileName.focus();
  });
  const languagePicker = element("select", { title: "Language / 言語" }, [
    element("option", { value: "en", textContent: "English" }),
    element("option", { value: "ja", textContent: "日本語" }),
  ]);
  languagePicker.setAttribute("aria-label", "Language / 言語");
  fileName.setAttribute("aria-label", "JSON filename / JSONファイル名");
  fileSelect.setAttribute("aria-label", "Saved JSON / 保存済みJSON");
  wildcardSelect.setAttribute("aria-label", "Wildcard TXT / ワイルドカードTXT");
  languagePicker.value = language;
  languagePicker.onchange = () => {
    language = languagePicker.value;
    try { localStorage.setItem(LANGUAGE_KEY, language); } catch {}
    for (const [item, property, label] of labels) item[property] = t(label);
    if (fileSelect.options[0]) fileSelect.options[0].textContent = t("Choose saved JSON...");
    wildcardSelect.options[0].textContent = t("Choose wildcard TXT...");
    status.textContent = "";
    translatePorts();
    render();
  };
  status.setAttribute("role", "status");
  fileSelect.onchange = () => { if (fileSelect.value) setFileName(fileSelect.value); };
  fileName.oninput = () => { state.file_name = fileName.value; sync(); fileSelect.value = ""; };
  const filePicker = element("div", { className: "opt-file-grid" }, [
    fileSelect,
    button("Refresh", fileAction(async () => { await refreshFiles(); status.textContent = t("File list refreshed."); })),
  ]);
  const fileBar = element("div", { className: "opt-toolbar" }, [
    fileName,
    button("Load", fileAction(loadCurrentFile)),
    button("Save", fileAction(saveCurrentFile), { className: "opt-primary" }),
  ]);
  const enableBar = element("div", { className: "opt-toolbar" }, [
    button("Enable all", () => {
      state.records.forEach((record) => { record.enabled = true; });
      sync(); render();
    }),
    button("Disable all", () => {
      state.records.forEach((record) => { record.enabled = false; });
      sync(); render();
    }),
  ]);
  const addButton = button("+ Add List Item", () => addRecord());
  const wildcardBar = element("div", { className: "opt-file-grid" }, [
    wildcardSelect,
    importWildcard,
  ]);
  const chooseFolder = button("Choose wildcard folder", () => wildcardFolder.click());
  const fileSection = element("div", { className: "opt-list-section" }, [
    element("div", { className: "opt-list-header" }, [
      localized(element("span", { className: "opt-section-title" }), "textContent", "Prompt list files"), newFile,
    ]),
    localized(element("p", { className: "opt-hint" }), "textContent", "Open a saved list or start a new one. Save to keep your edits in a JSON file."),
    filePicker, fileBar,
  ]);
  const importSection = element("details", { className: "opt-list-section" }, [
    localized(element("summary"), "textContent", "Wildcard TXT"),
    localized(element("p", { className: "opt-hint" }), "textContent", "Select the folder that contains your wildcard files. Each line becomes one list item."),
    wildcardFolder, element("div", { className: "opt-toolbar" }, [chooseFolder]), wildcardBar,
  ]);
  enableBar.prepend(addButton);
  const heading = element("label", { className: "opt-language" }, [
    localized(element("span"), "textContent", "Language"), languagePicker,
  ]);
  container.append(topSpacer, heading, fileSection);
  if (settings.length) {
    container.append(element("details", { className: "opt-list-section" }, [
      localized(element("summary"), "textContent", "Run settings"),
      localized(element("p", { className: "opt-hint" }), "textContent", "Use __name__ to draw from a wildcard file. For ordered TXT lines, import them into the list below."),
      ...settings,
    ]));
  }
  container.append(importSection,
    localized(element("span", { className: "opt-section-title" }), "textContent", "Prompt items"),
    localized(element("p", { className: "opt-hint" }), "textContent", "Each checked item runs once, from top to bottom."),
    enableBar, status, listArea);
  const refreshControls = () => controls.forEach((refresh) => refresh());
  addDomEditor(node, "sequential_prompt_list_editor", container, 600, refreshControls);
  render();
  setTimeout(() => {
    state = parseJSON(stateWidget?.value, state);
    state.records ||= [];
    fileName.value = state.file_name || "";
    refreshControls();
    translatePorts();
    render();
    refreshFiles(fileName.value).catch((error) => { status.textContent = error.message; });
  }, 0);
}


app.registerExtension({
  name: "KemmySequentialPromptList.Editor",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (["OPTSequentialPromptList", "OPTSequentialPromptListString", "OPTSequentialPromptListDynamicTail"].includes(nodeData.name)) {
      const original = nodeType.prototype.onNodeCreated;
      nodeType.prototype.onNodeCreated = function () { original?.apply(this, arguments); setupListNode(this); };
    }
  },
});
