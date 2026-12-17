# Agent Marks

[社区安装](https://community.obsidian.md/plugins/agent-marks) · [English walkthrough](README.md#walkthrough) · [The Last Hour at the Library](examples/The%20Last%20Hour%20at%20the%20Library.md)

在 Obsidian 桌面版中跨笔记收集问题和修改意见，一次复制给 AI Agent。插件不联网，也不会改写笔记。

1. 在 Markdown 阅读或编辑视图中用鼠标选中文字，点击浮动的「标记」。两种视图都能使用“标记选中文字”命令，编辑模式还可通过右键菜单添加标记。
2. 填写批注。点「保存」继续收集，最后一条点「保存并复制全部」或按 ⌘ Enter（Windows 用 Ctrl Enter）。
3. 在 AI Agent 输入框中粘贴。点击底部「AI 标记」可编辑、移除、清空或再次复制。

**临时提问**时，选中文字，点「标记」→「临时复制」。仅复制本次选文、相对路径、位置和可选批注，不加入标记列表。也可以留空，粘贴后再提问。

## 位置和隐私

路径以当前库为根目录。L5:C5–L5:C10 表示第 5 行第 5 列起，到第 10 列之前为止。列按编辑器的 UTF-16 单元计算。记录保留标记时的原文和行列，后续编辑不会自动移动位置。阅读视图支持跨段、链接、粗体和表格。遇到无法精确匹配的渲染内容，仍可直接标记，插件会保留可见选文并注明所在段落或“按选文定位”。

复制后仍保留标记。原文、路径和批注会写入库的 .obsidian/plugins/agent-marks/data.json。如果库使用 Git 或同步服务，注意排除该文件。分享前请检查标记列表。

## 安装与测试

将 main.js、manifest.json、styles.css 放入库的 .obsidian/plugins/agent-marks/，在第三方插件列表刷新并启用 Agent Marks。运行插件无需安装依赖。

在 macOS 安装 Obsidian 后，执行以下命令测试。默认创建临时库并启动独立的 Obsidian 进程，会覆盖系统剪贴板。

```sh
pnpm install --frozen-lockfile
pnpm test:e2e
```

指定已有库时，先安装相同版本并确保标记列表为空。测试会打开临时笔记，可能更新最近访问记录。可通过 OBSIDIAN_UPDATE_ASAR 指定本机已安装的 Obsidian 更新包。

```sh
OBSIDIAN_TEST_VAULT="/path/to/vault" pnpm test:e2e
```

## 语言与数据

在设置 → Agent Marks 中选择简体中文、繁体中文、英语或日语。界面默认跟随 Obsidian，不受已有批注影响。若 1.2.0 已保存中文偏好，可选择「跟随 Obsidian」恢复自动模式。剪贴板提示语可以单独选择语言，不翻译原文和批注。可关闭选区浮动按钮。

如需仅在本次会话使用，先清空列表，再关闭「重新打开后保留标记」。关闭库或禁用插件后，这些标记会丢失。清空不会删除系统剪贴板、备份或已经粘贴的内容。

适用于 Obsidian 桌面版 1.8.7 及以上。[下载发布包](https://github.com/leoguolabs/obsidian-agent-marks/releases/latest)，解压到库的插件目录。升级时保留 data.json，替换三个插件文件后关闭再开启插件。

[English](README.md) · [MIT 许可证](LICENSE)
