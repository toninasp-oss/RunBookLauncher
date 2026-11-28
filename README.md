# RunBook Launcher — 1570 PoC

AndroidのWebブラウザから、Web Share APIで文字列 `1570` を共有する最小検証です。

## ローカル起動

このフォルダで次を実行し、Android端末から同一ネットワーク上のPCのアドレスへアクセスします。

```powershell
py -m http.server 8080
```

> AndroidでWeb Share APIが使えるかはブラウザとアクセス方法に依存します。HTTPSまたはブラウザが安全なコンテキストとして扱うURLで検証してください。

## 実機確認

1. Android Chromeでページを開く。
2. 「共有画面を開く」を押す。
3. Android標準の共有画面でChatGPTを選ぶ。
4. ChatGPTの入力欄に `1570` が入ることを確認する（送信不要）。
5. ChatGPTが共有先にない、または共有に失敗した場合は「発火コマンドをコピー」を押し、ChatGPTへ貼り付けられることを確認する。
6. 「コピーしてRunBook実行を開く」を押し、`1570` がコピーされた後にRunBook実行プロジェクトが開くことを確認する。自動送信は行わない。

本PoCは既存RunBookや他システムへ接続・変更を行いません。外部API、広告、有料サービスは使用しません。
