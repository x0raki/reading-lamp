# 読書灯

読書に入るための、静かなタイマーです。

余計な説明や入力を減らして、時間を選び、灯して、読み終えたら小さく共有できます。

## Demo

https://x0raki.github.io/reading-lamp/

## Features

- 10 / 15 / 25分の読書タイマー
- 読書中だけ出る、控えめな呼吸ドット
- 途中停止・完了後の 𝕏 共有
- 終了音のオン / オフ
- インストール不要の静的サイト

## Usage

1. 読む時間を選ぶ
2. `灯す` を押す
3. 読み終えたら、必要なら `𝕏` で共有する

## Privacy

読書灯はサーバーにデータを保存しません。

𝕏共有ボタンは投稿画面を開くだけです。自動投稿はしません。

## Development

このリポジトリはHTML / CSS / JavaScriptだけで動きます。

ローカルで確認する場合:

```sh
python3 -m http.server 4173
```

そのあと、ブラウザで開きます。

```text
http://127.0.0.1:4173/
```

## Deploy

GitHub Pages の `Deploy from a branch` で公開しています。

公開手順:

1. 変更を `main` に push する
2. GitHub の `Settings > Pages` を開く
3. `Build and deployment` の `Source` を `Deploy from a branch` にする
4. `Branch` を `main` / `/ (root)` にする
5. 保存後、公開URLを開く

公開URL:

https://x0raki.github.io/reading-lamp/
