import {Plugin} from "obsidian";
import {EditorView, gutter, GutterMarker, ViewUpdate} from "@codemirror/view";
import {Extension, RangeSetBuilder} from "@codemirror/state";

class RelativeNumberMarker extends GutterMarker {
	constructor(private readonly text: string) {
		super();
	}

	toDOM(): HTMLElement {
		const element = document.createElement("span");
		element.className = "relative-line-number";
		element.textContent = this.text;
		return element;
	}
}

const relativeLineNumbers = (): Extension => {
	const markerCache = new Map<number, RelativeNumberMarker>();
	const marker = (value: number): RelativeNumberMarker => {
		let result = markerCache.get(value);
		if (!result) {
			result = new RelativeNumberMarker(String(value));
			markerCache.set(value, result);
		}
		return result;
	};

	return [
		gutter({
			class: "cm-lineNumbers relative-line-numbers-gutter",
			markers: (view) => {
				const builder = new RangeSetBuilder<GutterMarker>();
				const cursorLine = view.state.doc.lineAt(view.state.selection.main.head).number;
				for (let lineNumber = 1; lineNumber <= view.state.doc.lines; lineNumber++) {
					const line = view.state.doc.line(lineNumber);
					const distance = Math.abs(lineNumber - cursorLine);
					builder.add(line.from, line.from, marker(distance === 0 ? lineNumber : distance));
				}
				return builder.finish();
			},
			lineMarkerChange: (update: ViewUpdate) => update.selectionSet || update.docChanged,
		}),
	];
};

export default class RelativeLineNumbersPlugin extends Plugin {
	onload(): void {
		this.registerEditorExtension(relativeLineNumbers());
	}
}
