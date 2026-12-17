# Agent Marks

[インストール](https://community.obsidian.md/plugins/agent-marks) · [English walkthrough](README.md#walkthrough) · [The Last Hour at the Library](examples/The%20Last%20Hour%20at%20the%20Library.md)

Obsidian の複数のノートから質問や修正依頼を集め、引用、保管庫からの相対パス、行と列、コメントをまとめてコピーできます。

1. デスクトップ版 Obsidian 1.8.7 以降が必要です。[リリース](https://github.com/leoguolabs/obsidian-agent-marks/releases/latest)の ZIP 内の agent-marks フォルダーを保管庫の .obsidian/plugins/ に展開し、プラグインを有効にします。
2. 閲覧または編集モードでテキストを選び、「マーク」を押します。質問を入力し「保存」を押します。
3. 最後に「保存してすべてコピー」を押し、AI ツールに貼り付けます。ステータスバーの「マーク」から編集・削除できます。

表示言語とクリップボードの言語は個別に選べます。位置は選択時点のもので、正確に特定できない場合は閲覧時の選択範囲を記録します。通信やノートの書き換えは行いません。既定では .obsidian/plugins/agent-marks/data.json に平文で保存します。一覧を空にして「次回もマークを保持」をオフにすると、保管庫を閉じたときやプラグインを無効にしたときにマークが消えます。共有前に内容を確認してください。

**一度だけ質問する場合**は、テキストを選んで「マーク」→「今回だけコピー」を押します。選択範囲、相対パス、位置、任意のコメントだけがコピーされ、一覧には追加されません。

[English](README.md) · [MIT](LICENSE)
