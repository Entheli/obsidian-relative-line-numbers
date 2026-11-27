var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => RelativeLineNumbersPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var import_view = require("@codemirror/view");
var import_state = require("@codemirror/state");
var RelativeNumberMarker = class extends import_view.GutterMarker {
  constructor(text) {
    super();
    this.text = text;
  }
  toDOM() {
    const element = document.createElement("span");
    element.className = "relative-line-number";
    element.textContent = this.text;
    return element;
  }
};
var relativeLineNumbers = () => {
  const markerCache = /* @__PURE__ */ new Map();
  const marker = (value) => {
    let result = markerCache.get(value);
    if (!result) {
      result = new RelativeNumberMarker(String(value));
      markerCache.set(value, result);
    }
    return result;
  };
  return [
    (0, import_view.gutter)({
      class: "cm-lineNumbers relative-line-numbers-gutter",
      markers: (view) => {
        const builder = new import_state.RangeSetBuilder();
        const cursorLine = view.state.doc.lineAt(view.state.selection.main.head).number;
        for (let lineNumber = 1; lineNumber <= view.state.doc.lines; lineNumber++) {
          const line = view.state.doc.line(lineNumber);
          const distance = Math.abs(lineNumber - cursorLine);
          builder.add(line.from, line.from, marker(distance === 0 ? lineNumber : distance));
        }
        return builder.finish();
      },
      lineMarkerChange: (update) => update.selectionSet || update.docChanged
    })
  ];
};
var RelativeLineNumbersPlugin = class extends import_obsidian.Plugin {
  onload() {
    this.registerEditorExtension(relativeLineNumbers());
  }
};
