# コントリビューション

[README に戻る](./README.ja.md)

## 仕組み

| 部分 | ライブラリ |
| --- | --- |
| YouTube Music の検索 | [YouTube.js](https://github.com/LuanRT/YouTube.js) (youtubei.js) |
| CORS を回避するリクエスト | [libcurl.js](https://github.com/ading2210/libcurl.js) (WASM 版 libcurl) を Wisp WebSocket プロキシ経由で使用 |
| 再生 | ダウンロード中のチャンクを `MediaSource` に追加して逐次再生。完了した `Blob` はキャッシュ(直近の数曲、メモリ上)とフォールバックに使用 |

ライブラリは初回利用時に jsDelivr から読み込みます(バージョン固定: libcurl.js 0.7.5、youtubei.js 18.3.0、`@ohrstrom/faad2-wasm` 2.11.2-rc.4、js-yaml 4.3.3)。

YouTube のプレイヤーリクエスト(クライアント定義、ヘッダー、Cookie)は yt-dlp と同じ方法で組み立てています。YouTube.js がアプリ系クライアント向けに送るリクエストの形は、現在「Sign in to confirm you're not a bot」で拒否されるためです。

**プロバイダー:** 1 つの音楽サービスに関わる処理(検索、音声のダウンロード、サービスのページ、カバー画像の補助、接続テストの手順)は、`src/providers/index.js` の `providers` レジストリの裏側にまとまっています。それ以外の部分はこのインターフェースだけを経由するので、新しいサービスはプロバイダを 1 つ追加すれば足ります。インターフェースの説明はレジストリの上のコメントにあります。

ダミー曲のアーティスト名と曲名は実際のものです。アルバム名がダミー曲の識別 ID で、`Synthesis <キー>` の形です(キーは曲 ID の前にサービスのタグを付けたもの。`sc.123` など。YouTube にはタグがなく、動画 ID そのものがキーです)。アルバム名は曲ごとに固有なので、`spotify:local:` の URI は重なりません。

`synthesis-spicetify.js` は生成物です。ソースは `src/`(ES モジュール)にあり、[esbuild](https://esbuild.github.io/) が Spicetify とマーケットプレイスが読み込む 1 ファイルにまとめます。`src/` を編集してから次を実行してください。

```sh
npm install     # 初回のみ
npm run build   # synthesis-spicetify.js を出力(src/ と一緒にコミットする)
npm run apply   # ビルド後、Extensions にコピーし、未登録なら config に登録して `spicetify apply` まで実行
npm run lint
npm test         # 単体テスト(Node 標準のテストランナー)
npm run check   # lint、テスト、ビルドを順に実行し、コミット済みの synthesis-spicetify.js が古ければ失敗する(CI と同じ)
```

`npm run watch` は変更のたびに再ビルドします。コミット済みの `synthesis-spicetify.js` が `npm run build` の出力と違うと、CI が失敗します。

| パス | 内容 |
| --- | --- |
| `src/main.js`, `boot.js`, `app.js` | エントリポイント、Spicetify の準備待ち、起動順 |
| `src/providers/` | プロバイダーのレジストリ。`youtube/`、`soundcloud/`、`niconico/`、`archive/` |
| `src/net/` | libcurl.js と Wisp 接続 |
| `src/playback/` | 音声キャッシュ、MSE / PCM ストリーミング、再生制御、自動再生、クロスフェード |
| `src/comments/` | 「再生中の曲」パネルのコメントカード(取得は `src/providers/` の各プロバイダー) |
| `src/scrobble/` | ListenBrainz のクライアントとスクロブラー(何をもって 1 回の再生とするか) |
| `src/placeholders/` | 無音のローカルファイル(タグ、MP3、フォルダ、掃除、プレイリスト選択) |
| `src/handoff/` | ダミー曲の Spotify への受け渡しと、開始時の引き継ぎ |
| `src/home/` | ホーム画面のおすすめ(Spotify にない曲の候補選び) |
| `src/lyrics/` | 歌詞(LRCLIB から取得、LRC の解析、歌詞カードと拡大表示) |
| `src/display/` | Spotify の行に表示する本来のアルバム名 |
| `src/video/` | 「再生中の曲」パネルの動画カードと niconico の動画変換 |
| `src/import/` | 移行ツールで見つからなかった曲をプレイリストに追加 |
| `src/ui/` | 検索ページ、プレイヤーバー、設定、スタイル |
| `src/i18n/` | 文字列(`ja.js`, `en.js`) |

リリース: `main` に push すると自動で実行されます。[semantic-release](https://github.com/semantic-release/semantic-release) がコミットメッセージ([Conventional Commits](https://www.conventionalcommits.org/ja/))から次のバージョンを決め、`VERSION` の更新と再ビルドを `main` にコミットして、タグと GitHub Release を作成します。タグは手で打ちません。

## プルリクエスト

- コミットメッセージは [Conventional Commits](https://www.conventionalcommits.org/ja/) の形式で書いてください。リリースのバージョンはここから決まります。
- プルリクエストを出す前に `npm run check` を実行し、再ビルドした `synthesis-spicetify.js` を `src/` と一緒にコミットしてください。
