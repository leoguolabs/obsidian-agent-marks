# Agent Marks

Collect questions and editing requests while reading Markdown notes in Obsidian. Select passages across files and copy one prompt with the original text, vault-relative paths, line and column ranges, and your comments. Paste it into the AI assistant of your choice.

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Download](https://github.com/leoguolabs/obsidian-agent-marks/releases/latest)

![A selected passage, source position and question in the Add mark dialog](images/mark.png)

## Install

Requires Obsidian desktop 1.8.7 or later. Tested on macOS with Obsidian 1.13.7 and 1.15.1. Mobile is unsupported.

1. Download the plugin ZIP from [Releases](https://github.com/leoguolabs/obsidian-agent-marks/releases/latest), not the GitHub source archive.
2. Extract the `agent-marks` folder into your vault's `.obsidian/plugins/` folder. When updating, replace only `main.js`, `manifest.json` and `styles.css`. Keep your existing `data.json`.
3. Open **Settings → Community plugins**, refresh the list and enable **Agent Marks**. For updates, turn it off and back on.

## Review a note

1. Drag over text in Reading view or the editor, then click **Mark**. You can also assign a hotkey to **Agent Marks: Mark selection**.
2. Type a question or requested change. Choose **Save** to collect more passages across notes.
3. Choose **Save and copy all** or press **Cmd/Ctrl + Enter**. Paste into your AI tool. For file edits, open the vault folder in that tool first.
4. Click **Marks** in the status bar to edit, remove, copy or clear entries. Copying keeps the list.

For example, selecting a word in a draft produces an entry like this:

```markdown
### 1. Notes/Draft.md · L7:C1–L7:C7

Excerpt
> Faster

Comment
How much faster? Cite the measurement.
```

Positions use one-based lines and UTF-16 columns with an exclusive end. Reading selections can span paragraphs, formatted text, links and tables. When the exact source is ambiguous, the prompt identifies a rendered selection with a paragraph range when available. Marks are snapshots. Check them after editing or deleting notes. Renames made while the plugin is running update stored paths.

## Languages and privacy

In **Settings → Agent Marks**, choose English, Simplified Chinese, Traditional Chinese or Japanese. The interface follows Obsidian by default and falls back to English. Upgrading with saved marks does not override the app language. If 1.2.0 saved Chinese as a preference, choose **Follow Obsidian** to reset it. Set the clipboard language separately to change instructions and labels without translating excerpts or comments. You can also hide the floating button.

The plugin makes no network requests, needs no API key and never writes to your notes. By default it stores paths, excerpts and comments in plain text in `.obsidian/plugins/agent-marks/data.json`. Exclude this file from Git and sync if needed. To keep new marks in memory only, clear the list and turn off **Keep marks between sessions**. In this mode disabling the plugin or closing the vault discards marks. Settings are still saved. Clearing the list does not erase clipboard history, backups or externally pasted content. Review text before sharing it.

## Development

The readable `main.js` is the runtime source. No compilation or runtime dependencies are needed.

- Node.js 22+ and the `zip` command: run `node package.mjs` for tests, release files, a manual installation ZIP and SHA-256 checksums in `dist/`.
- macOS with Obsidian installed: run `pnpm install --frozen-lockfile`, then `pnpm test:e2e`. This launches an isolated desktop profile and temporary vault and overwrites the system clipboard. Set `OBSIDIAN_UPDATE_ASAR` to a local Obsidian update archive to test a different version.
- Report problems in [Issues](https://github.com/leoguolabs/obsidian-agent-marks/issues) with your plugin version, Obsidian version, operating system and a minimal example. Remove private paths and note contents.

[MIT license](LICENSE)
