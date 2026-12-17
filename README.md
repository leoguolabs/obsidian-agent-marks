# Agent Marks

Collect questions and editing requests while reading Markdown notes in Obsidian. Select passages across files and copy one prompt with the original text, vault-relative paths, line and column ranges, and your comments. Paste it into the AI assistant of your choice.

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [日本語](README.ja.md) · [Download](https://github.com/leoguolabs/obsidian-agent-marks/releases/latest)

[Add to Obsidian](https://community.obsidian.md/plugins/agent-marks) · [Try the complete sample essay](examples/The%20Last%20Hour%20at%20the%20Library.md)

**For a one-off question**, select text, click **Mark**, then **Copy once**. The clipboard gets just this excerpt, its vault-relative path and position, and your optional comment. Leave the comment blank to ask your question after pasting. This action does not change the saved list or add anything to the next **Copy all**.

## Walkthrough

The screenshots follow a fictional essay, *The Last Hour at the Library*. A library that used to close at six now stays open until nine on Thursdays. Two sentences in the draft deserve a closer look.

### 1. Select a passage

In Reading view, drag over “The extra hour changed everything.” Click **Mark** beside the selection. In the editor, you can also use the context menu or assign a hotkey to **Agent Marks: Mark selection**.

![Reading view with the first sentence selected and the floating Mark button](images/01-select.png)

### 2. Ask for a specific revision

The library gained three evening hours. Ask for a concrete example instead of a sweeping claim. The dialog shows the original sentence and its exact location on line 7. Click **Save** to keep reading.

![Add mark dialog showing the original sentence, source path and revision request](images/02-comment.png)

### 3. Mark another claim

Select “The evening shift costs the library nothing.” The **Marks · 1** indicator shows that the first request is still in the list. You can also switch notes and keep collecting marks.

![A second passage selected with the first mark saved in the status bar](images/03-next.png)

### 4. Add a question

The next paragraph describes a reading group that now pays to meet elsewhere. Ask who bears the cost. Choose **Save** to review both requests, or **Save and copy all** to copy immediately (Cmd/Ctrl + Enter).

![A question about the cost of opening late attached to line 11](images/04-second.png)

### 5. Review the list

Click **Marks · 2** in the status bar. Check the excerpts and file paths. Use **Edit** to refine a request or **Remove** to leave it out.

![The two saved comments with independent Edit and Remove controls](images/05-review.png)

### 6. Copy both requests

Click **Copy all**. A notification confirms that two marks reached the clipboard. Copying keeps the list intact.

![Clipboard confirmation above the two saved marks](images/06-copy.png)

### 7. Paste the prompt

The screenshot shows the clipboard contents pasted into a blank Obsidian note so you can inspect them locally. To ask your AI assistant, paste the same text into its input. For edits, give your assistant access to the vault folder and confirm the intended files before applying changes.

![The pasted prompt with both source locations, Markdown excerpts and comments](images/07-paste.png)

## Install

Requires Obsidian desktop 1.8.7 or later. Tested on macOS with Obsidian 1.13.7 and 1.15.1. Mobile is unsupported.

Open [Agent Marks in the community directory](https://community.obsidian.md/plugins/agent-marks), choose **Add to Obsidian**, then install and enable the plugin in your vault.

### Manual installation

1. Download the plugin ZIP from [Releases](https://github.com/leoguolabs/obsidian-agent-marks/releases/latest), not the GitHub source archive.
2. Extract the `agent-marks` folder into your vault's `.obsidian/plugins/` folder. When updating, replace only `main.js`, `manifest.json` and `styles.css`. Keep your existing `data.json`.
3. Open **Settings → Community plugins**, refresh the list and enable **Agent Marks**. For updates, turn it off and back on.

## Source locations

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
