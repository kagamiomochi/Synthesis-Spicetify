<div align="center">
  <h1>Synthesis Spicetify</h1>
  <p>Transcending all musical boundaries.</p>
  <img src="./logo.png" alt="logo" width="300">

  Spotifyの音楽カタログの枠を超えて再生できるようにする [Spicetify](https://spicetify.app/) 拡張機能です。

  ![GitHub Tag](https://img.shields.io/github/v/tag/kagamiomochi/Synthesis-Spicetify?sort=semver&style=for-the-badge&label=Latest%20Version)

  [English](./README.md) | 日本語
</div>

## 機能

- 検索結果ページに「Spotify」「YouTube Music」「SoundCloud」「niconico」「Internet Archive」のタブを追加 (Internet Archive は試験的な対応で、音楽系コレクションのみが対象。全サービス横断のタブには含まれない)
- 再生、すぐ次に再生、[次に再生]に追加、Spotify のプレイリストに保存
- Spotify 本体のプレイヤーバー、[次に再生]、プレイリスト、シークバー、前へ/次へ、リピート、シャッフル([再生の仕組み](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/playback.md#再生の仕組み)を参照)
- Spotify を開き直したとき、前回聞いていた曲を復元
- Synthesis で再生中の曲の歌詞を [LRCLIB](https://lrclib.net) から表示(プレイヤーバーのボタン。時間付きの歌詞は曲に合わせて動き、行をクリックするとその位置へシークします。[歌詞](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md#歌詞)を参照)
- Synthesis で再生中の YouTube Music / SoundCloud / niconico の曲のコメントを表示([コメント](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md#コメント)を参照)
- Spotify のクロスフェード設定に合わせて、Synthesis の曲同士をクロスフェード(条件は[クロスフェード](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md#クロスフェード)を参照)
- Spotify のイコライザー設定を Synthesis で再生する曲にも適用([イコライザー](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md#イコライザー)を参照)
- 再生した曲を [ListenBrainz](https://listenbrainz.org/) にスクロブル([スクロブル](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md#スクロブル)を参照)
- プレイリストの移行(Tune My Music)で見つからなかった曲を、YouTube Music から探して追加([取りこぼし曲の追加](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md#取りこぼし曲の追加-tune-my-music)を参照)
- 再生機能は任意でオンにする方式です。オフの場合でも検索と「ブラウザで開く」は使えます([再生機能を有効にする](#再生機能を有効にする)を参照)

## インストール

**Marketplace:** Spotify の Spicetify Marketplace で「Synthesis Spicetify」を検索してインストールします。

または

**手動:** `synthesis-spicetify.js` を Spicetify の `Extensions` フォルダに置き、次を実行します。

```sh
spicetify config extensions synthesis-spicetify.js
spicetify apply
```

## 再生機能を有効にする

再生機能は**既定でオフ**です。インストール直後に一度だけ公開 Wisp で再生できるかを試し、通った場合のみ自動でオンになります(フォルダ選択のダイアログは最初の再生時に出ます)。共有の公開 Wisp プロキシは YouTube に弾かれるため、自分の PC 上で小さなプロキシサーバー(Wisp)を動かす必要があります([詳細](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/playback.md#ローカル-wisp-が必要な理由))。

1. 必要なものを用意します: [Node.js](https://nodejs.org/) 22.12 以上(npm が付属します。`node --version` で確認できます)。Linux では加えて systemd も必要です。

   **Linux の場合:** 再生には Spotify のローカルファイル再生を使うため(公開 Wisp の場合も同じ)、FFmpeg 4.4 が必要です。Arch 系では自動で入らないので、`sudo pacman -S --needed ffmpeg4.4` を実行してから Spotify を再起動してください。通常の `ffmpeg` パッケージでは代わりになりません。
2. Spotify の設定で「再生機能を有効化」をオンにします。拡張がセットアップ手順(Linux / macOS / Windows(PowerShell 7 以上または CMD)共通の 1 行コマンド)を表示し、接続を確認します。確認できると再生機能が有効になります。

   手動で入れる場合は、このリポジトリを clone して次を実行します。

   ```sh
   node setup.mjs install
   ```

3. 削除は、同じコマンドの `install` を `uninstall` に変えて実行します。

サーバーはログイン時に起動します。Node.js のパスはインストール時に記録されるので、Node.js を移動・入れ替えたらもう一度 `install` を実行してください。
オプションなどの詳細は[ローカル Wisp ランチャー](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/playback.md#ローカル-wisp-ランチャー)を見てください。

> 「再生機能を有効化」をオンにすると、公開 Wisp とローカル Wisp で再生できるかを同時に確認します。公開 Wisp はほぼ弾かれますが、通った場合はローカルサーバー無しで再生機能が有効になります。どちらも通らなければ、ローカルサーバーのセットアップ手順を表示します。

## 使い方

1. **楽曲を検索**: 曲名、アーティスト名、アルバム名などを検索バーに入力します。
2. **プロバイダーを選択**: 利用可能な音楽プロバイダーから検索先を選びます。
3. **再生する**: 検索結果から楽曲を選択すると再生が始まります。
4. **楽しむ**: Spotify に存在しない楽曲も、対応プロバイダーを通じて再生できます。

## ドキュメント

- [機能の詳細](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/features.md)
- [再生の仕組みとローカル Wisp](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/playback.md)
- [設定](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/settings.md)
- [トラブルシューティング](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/troubleshooting.md)
- [プライバシーと免責](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/privacy.md)
- [コントリビューション](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/CONTRIBUTING.ja.md)

## トラブルシューティング

まず設定の**接続テスト**を実行してください。よくあるメッセージと対処: [トラブルシューティング](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/troubleshooting.md)

## 免責事項

- 非公式の YouTube / SoundCloud API を使っており、各サービスの利用規約に反する可能性があります(SoundCloud の API 規約は、その曲を他のサービスと混ぜることも禁じています)。自己責任で使ってください。
- Spotify、Google、YouTube、SoundCloud、niconico とは無関係です。

詳細: [プライバシーと免責](https://github.com/kagamiomochi/Synthesis-Spicetify/blob/main/docs/ja/privacy.md)

## クレジット

- [YouTube.js](https://github.com/LuanRT/YouTube.js) (LuanRT) — MIT
- [libcurl.js](https://github.com/ading2210/libcurl.js) (ading2210) — LGPL-3.0-or-later
- [wisp-js](https://github.com/MercuryWorkshop/wisp-js) (MercuryWorkshop、ローカル Wisp サーバー) — LGPL-3.0-or-later
- [faad2-wasm](https://github.com/ohrstrom/faad2-wasm) (Jonas Ohrstrom) — `LICENSE` ファイルでは AGPL-3.0-or-later(`package.json` の表記は LGPL-3.0-or-later)
- [FAAD2](https://github.com/knik0/faad2) — GPL-2.0-or-later. Code from FAAD2 is copyright (c) Nero AG, www.nero.com
- [js-yaml](https://github.com/nodeca/js-yaml) — MIT
- [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) (`@ffmpeg/core`) — GPL-2.0-or-later
- [yt-dlp](https://github.com/yt-dlp/yt-dlp)(プレイヤーリクエストの参照元として、そのクライアント定義を利用) — Unlicense
- [LRCLIB](https://lrclib.net)(歌詞)

## ライセンス

Synthesis Spicetify は [GNU General Public License v3.0 only](./LICENSE)(`GPL-3.0-only`)で公開しています。
上記のライブラリはこのリポジトリに含まれず、実行時またはセットアップ時にダウンロードされ、それぞれのライセンスに従います。
