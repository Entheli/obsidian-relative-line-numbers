# Relative Line Numbers

Плагин для Obsidian, который показывает номера строк в редакторе в стиле Vim `relativenumber`.

## Как это выглядит

- текущая строка показывает свой обычный номер;
- остальные строки показывают расстояние до текущей строки;
- номера пересчитываются при перемещении курсора и изменении документа.

Например, если курсор находится на строке 10:

```text
5
4
3
2
1
10  <- текущая строка
1
2
3
4
```

## Структура плагина

- `manifest.json` — метаданные плагина для Obsidian;
- `main.ts` — исходный TypeScript-код;
- `main.js` — скомпилированный файл, который загружает Obsidian;
- `styles.css` — оформление области номеров строк;
- `package.json` — команды сборки и зависимости разработчика;
- `package-lock.json` — зафиксированные версии npm-зависимостей.

## Как работает код

Плагин использует API Obsidian `registerEditorExtension()` и расширение CodeMirror 6 `gutter()`.

При загрузке выполняется:

```ts
this.registerEditorExtension(relativeLineNumbers());
```

`relativeLineNumbers()` создаёт собственную область (gutter) слева от текста редактора.
Для каждой строки плагин:

1. получает номер строки, на которой находится курсор;
2. вычисляет расстояние `Math.abs(lineNumber - cursorLine)`;
3. для текущей строки использует её обычный номер;
4. для остальных строк показывает вычисленное расстояние;
5. создаёт `GutterMarker`, который отображается как HTML-элемент с номером.

Обновление gutter происходит только при изменении выделения или текста документа:

```ts
lineMarkerChange: (update) => update.selectionSet || update.docChanged
```

Это позволяет не пересчитывать номера при каждом не связанном с редактором обновлении интерфейса.

## Почему CodeMirror не включается в `main.js`

В `package.json` CodeMirror отмечен как внешний модуль:

```text
--external:@codemirror/state
--external:@codemirror/view
```

Obsidian уже содержит собственные экземпляры CodeMirror. Если собрать ещё одну копию внутрь плагина, объекты расширений CodeMirror окажутся созданными разными экземплярами библиотеки. Тогда Obsidian может показать ошибку:

```text
Unrecognized extension value in extension set
```

Поэтому плагин использует CodeMirror, предоставляемый окружением Obsidian, и не дублирует его в bundle.

## Сборка

Для сборки нужен Node.js 18 или новее и npm.

Перейти в каталог плагина:

```bash
cd .obsidian/plugins/relative-line-numbers
```

Установить зависимости:

```bash
npm ci
```

Собрать плагин:

```bash
npm run build
```

Команда сборки запускает esbuild:

```text
esbuild main.ts --bundle \
  --external:obsidian \
  --external:@codemirror/state \
  --external:@codemirror/view \
  --format=cjs \
  --platform=node \
  --outfile=main.js
```

После сборки Obsidian использует файл `main.js`. Файл `main.ts` нужен для разработки и сам по себе Obsidian не загружает.

## Установка в vault

Папка плагина должна находиться здесь:

```text
.obsidian/plugins/relative-line-numbers/
```

В ней должны быть как минимум:

```text
manifest.json
main.js
styles.css
```

Плагин добавлен в `.obsidian/community-plugins.json`, поэтому после перезапуска Obsidian он может быть включён автоматически. Если этого не произошло, включите его в:

**Settings → Community plugins → Relative Line Numbers**

После пересборки можно перезагрузить плагин через Obsidian CLI:

```bash
obsidian plugin:reload id=relative-line-numbers
```

Если плагин ещё не был обнаружен после создания каталога, сначала перезагрузите vault:

```bash
obsidian reload
```

## Проверка после изменений

Проверить ошибки загрузки:

```bash
obsidian dev:errors
```

Проверить, что номера присутствуют в редакторе:

```bash
obsidian dev:dom selector='.cm-gutter' text
```

Ожидаемый результат — последовательность относительных номеров без ошибки `Unrecognized extension value`.

## Ограничения

- Плагин меняет номера только в редакторе Markdown CodeMirror 6.
- В режиме чтения номера строк не отображаются.
- Ширина gutter задаётся CSS и рассчитана на обычные значения номеров строк.
- Формат номеров не настраивается через Settings: текущая версия использует Vim-style поведение постоянно.
