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
- 再生、次に再生、キューに追加、Spotify のプレイリストに保存
- Spotify 本体のプレイヤーバー、キュー、プレイリスト、シークバー、前へ/次へ、リピート、シャッフル([再生の仕組み](#再生の仕組み)を参照)
- Spotify を開き直したとき、前回聞いていた曲を復元
- Synthesis で再生中の曲の歌詞を [LRCLIB](https://lrclib.net) から表示(プレイヤーバーのボタン。時間付きの歌詞は曲に合わせて動き、行をクリックするとその位置へシークします。[歌詞](#歌詞)を参照)
- Synthesis で再生中の YouTube Music / SoundCloud / niconico の曲のコメントを表示([コメント](#コメント)を参照)
- Spotify のクロスフェード設定に合わせて、Synthesis の曲同士をクロスフェード(条件は[クロスフェード](#クロスフェード)を参照)
- 再生した曲を [ListenBrainz](https://listenbrainz.org/) にスクロブル([スクロブル](#スクロブル)を参照)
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

再生機能は**既定でオフ**です。インストール直後に一度だけ公開 Wisp で再生できるかを試し、通った場合のみ自動でオンになります(フォルダ選択のダイアログは最初の再生時に出ます)。共有の公開 Wisp プロキシは YouTube に弾かれるため、自分の PC 上で小さなプロキシサーバー(Wisp)を動かす必要があります([詳細](#ローカル-wisp-が必要な理由))。

1. 必要なものを用意します: [Node.js](https://nodejs.org/) 22.12 以上(npm が付属します。`node --version` で確認できます)。Linux では加えて systemd も必要です。

   **Linux の場合:** 再生には Spotify のローカルファイル再生を使うため(公開 Wisp の場合も同じ)、FFmpeg 4.4 が必要です。Arch 系では自動で入らないので、`sudo pacman -S --needed ffmpeg4.4` を実行してから Spotify を再起動してください。通常の `ffmpeg` パッケージでは代わりになりません。
2. Spotify の設定で「再生機能を有効化」をオンにします。拡張がセットアップ手順(Linux / macOS / Windows(PowerShell 7 以上または CMD)共通の 1 行コマンド)を表示し、接続を確認します。確認できると再生機能が有効になります。

   手動で入れる場合は、このリポジトリを clone して次を実行します。

   ```sh
   node setup.mjs install
   ```

3. 削除は、同じコマンドの `install` を `uninstall` に変えて実行します。

サーバーはログイン時に起動します。Node.js のパスはインストール時に記録されるので、Node.js を移動・入れ替えたらもう一度 `install` を実行してください。
オプションなどの詳細は[ローカル Wisp ランチャー](#ローカル-wisp-ランチャー)を見てください。

> 「再生機能を有効化」をオンにすると、公開 Wisp とローカル Wisp で再生できるかを同時に確認します。公開 Wisp はほぼ弾かれますが、通った場合はローカルサーバー無しで再生機能が有効になります。どちらも通らなければ、ローカルサーバーのセットアップ手順を表示します。

## 使い方

1. **楽曲を検索**: 曲名、アーティスト名、アルバム名などを検索バーに入力します。
2. **プロバイダーを選択**: 利用可能な音楽プロバイダーから検索先を選びます。
3. **再生する**: 検索結果から楽曲を選択すると再生が始まります。
4. **楽しむ**: Spotify に存在しない楽曲も、対応プロバイダーを通じて再生できます。

### 前回の曲の復元

Spotify は起動時にローカルファイルを復元しないため、Spotify 以外の曲は再起動すると消えてしまいます。そこで拡張が、再生中の曲とその位置を数秒ごとに記録し、次の起動で元に戻します。Spotify をその曲のダミー曲に移し、保存した位置で**一時停止**の状態にします。再生ボタンを押すまでは何もダウンロードせず、押すとその位置から再生します(長い曲では、ダウンロードがその位置に届くまで数秒かかることがあります)。再生ボタンを押す前にシークバーを動かすこともできます。

- 別の曲を再生すると記録は新しい曲に置き換わります。通常の Spotify の曲を再生した場合は、Spotify 自身が復元するため記録を削除します。
- 再生機能がオフのとき、すでに何かを再生しているとき、その曲のダミー曲ファイルが残っていないとき(使われていないファイルの自動整理で消えた場合など。最後の曲のファイルは整理の対象外です)は復元しません。
- 曲が入っていたプレイリストやアルバムは復元しません。曲は単独で始まるため、その後はプロバイダーのおすすめ曲が続きます(自動再生を参照)。
- [設定](#設定)でオフにできます。オフにすると保存した記録を削除します。

### 歌詞

Synthesis で曲を再生している間、Spotify のプレイヤーバーに歌詞ボタンが出ます。歌詞は Spotify 標準の歌詞と同じ、「再生中の曲」パネル(右側)のカードに表示され、ボタンはそのパネルを開きます。カードの拡大ボタンを押すとメイン画面の上に歌詞を表示し、**Esc**・閉じるボタン・別のページへの移動で閉じます。歌詞は [LRCLIB](https://lrclib.net) から取得し、曲の再生が始まるときに検索します(そのとき曲名・アーティスト名・長さを lrclib.net に送ります)。検索中と歌詞が見つからないときは、ボタンがグレーアウトします。時間付きの歌詞は歌っている行が光り、行をクリックするとその位置にシークします。時間のない歌詞はプレーンテキストで表示します。曲の長さと 5 秒以上ずれる結果は別バージョンの可能性が高いため使いません。そのため、歌詞が出ない曲もあります。ディスクには何も書き込みません。[設定](#設定)の **歌詞を表示** でオフにできます。

#### Spicy Lyrics で歌詞を表示する

[Spicy Lyrics](https://github.com/Spikerko/spicy-lyrics) 拡張を使っている場合、[設定](#設定)の「歌詞を Spicy Lyrics で表示」をオンにすると、Synthesisで再生した曲の歌詞も Spicy Lyrics の歌詞ビューで表示されます。このスイッチは「歌詞を表示」の下にあり、そちらがオンの場合だけ表示され、働きます。歌詞は LRCLIB のものなので、表示は単語ごとではなく行ごとです。Spicy Lyrics 自身の歌詞ライブラリは、曲を Spotify のトラックID で探す仕組みのため使えません。

- 歌詞を TTML に変換し、曲のプレースホルダーの URI をキーにして Spicy Lyrics のローカル歌詞データベースに入れます。Spicy Lyrics はこのデータベースを曲が切り替わるときに読むので、曲を再生またはキューに追加したときに歌詞を探します(曲の再生開始は、歌詞を最大1.5秒だけ待ちます)。そのため、キューに追加した曲は歌詞ボタンや歌詞カードより早い、キューに追加した時点で LRCLIB に曲名・アーティスト名・長さが送られ、歌詞は Spicy Lyrics のデータベース(ディスク上)に書き込まれます。初期設定ではオフです。
- 同時に置くのは最大12曲です。置いたものには目印が付いていて、設定をオフにしたときや次の起動時に削除されます。同じ曲に自分でアップロードした歌詞は上書きしません。
- Spicy Lyrics 自身のデータベース(IndexedDB の `spicylyrics`、ストア `lyricsStore`)に直接書き込みます。公開されたインターフェースではないため、Spicy Lyrics の更新で動かなくなる可能性があります。Spicy Lyrics が無ければ何も起きません。
- Spicy Lyrics が表示している曲(曲の開始前に歌詞がデータベースにあった曲)には、再生中ビューの歌詞カードを出しません。プレイヤーバーの歌詞ボタンは Synthesis の全画面の歌詞ビューを開きます。
- 曲の開始に歌詞が間に合わなかった場合、Spicy Lyrics は「ローカルファイル」の表示になります。歌詞ビューを開き直すと見つかります。

### コメント

YouTube Music・SoundCloud・niconico の曲を Synthesis で再生している間、「再生中の曲」パネルにコメントのカードが出ます(歌詞カードがある場合はその下)。Internet Archive の曲には出ません。カードは最初は閉じていて、**表示**を押すまでコメントは取得しません。一度開くと、**閉じる**を押すまでは、次の曲以降も自動で読み込みます。

- YouTube と SoundCloud は投稿者名・アイコン付きで表示し、**もっと見る**で続きを読み込みます。
- niconico は再生位置の順に並び、曲の進行に合わせてスクロールします。投稿者コメントは表示しません。
- SoundCloud と niconico の時刻をクリックすると、その位置にシークします。
- 長いコメントは数行で省略され、クリックすると全文を表示します。

### クロスフェード

Spotify の設定でクロスフェードをオンにしている場合、Synthesis の曲から次の Synthesis の曲へ切り替わるときに、前の曲をフェードアウトしながら次の曲をフェードインします(最大 12 秒)。専用の設定はありません。

次の場合は重ねて再生しません。

- 前の曲のダウンロードが終わっていない場合や、前の曲を Web Audio で再生している場合(SoundCloud と niconico の AAC)。Spotify が早めに次の曲へ切り替えても、前の曲が終わるまで待ってから次の曲を始めます。
- 自分で曲をスキップした場合。すぐに切り替わります。
- 次の曲が通常の Spotify の曲の場合。Synthesis の曲はその時点で止まります。

### スクロブル

[設定](#設定)で **ListenBrainz にスクロブル** をオンにし、ユーザートークン(listenbrainz.org/settings)を貼り付けます。曲の半分か 4 分のどちらか短い方まで実際に聴いた時点で、その曲を記録します。一時停止中や読み込み中の時間は数えず、30 秒未満の曲は記録しません。曲を再生し始めたときは「再生中」も送ります。

- Spotify 自身の曲も同じ基準で送ります(スイッチ「Spotify の曲もスクロブル」、既定はオン)。ListenBrainz 側ですでに Spotify の履歴を取り込んでいる場合は二重になるので、オフにしてください。Spotify のリピートで同じ曲が繰り返されたときは、再生位置が先頭に戻った時点で改めて数えます。
- 送れなかった記録(オフライン、レート制限など)は 1 分ごとにやり直しますが、メモリ上にしか持たないため、Spotify を閉じると消えます。
- Spotify のページが `api.listenbrainz.org` への直接の通信を止める場合は、libcurl.js と Wisp プロキシ経由で送ります。

### 再生の仕組み

Spotify のプレイヤー、キュー、プレイリストには、Spotify の曲とローカルファイルしか入れられません。そこで、再生・キュー追加・保存する曲ごとに**無音のローカルファイル(ダミー曲)**を作り(アーティスト名と曲名は本物で、アルバム名 `Synthesis <キー>` が曲の識別 ID)、ほかのローカル曲と同じように Spotify に渡します。Spotify がそのファイルを再生し始めると、拡張が Spotify を一時停止し、代わりに実際の曲を再生します。曲が終わると、Spotify はそのファイルの次の曲に進みます。表示される曲名・アーティスト名・カバー画像はファイル自体のタグと埋め込み画像なので、Spotify はほかのローカル曲と同じようにどこでも表示します。書き換えるのは行のアルバム名だけで、ファイルや Spotify のデータは変更しません。

**セットアップ:** 再生機能をオンにすると、Spotify のローカルファイルも自動で有効になります。フォルダ選択のダイアログが一度出るので、`setup.mjs install` が作った Music フォルダの中の `Synthesis` フォルダを選んでください。このフォルダには、フルパスを書いた目印のファイル(`.synthesis-placeholders`)があるので、拡張がそのパスをローカルファイルのソースに自動で追加し、Spotify 側のダイアログは出ません。それ以外のフォルダ(公開 Wisp で使っていてスクリプトを実行していない場合など)を選ぶと、続けて Spotify 側のダイアログが出るので、そちらでも同じフォルダを選んでください(Spotify の設定で自分で追加しても構いません)。権限の確認が再び出たら許可してください。

**注意:**

- ファイルは曲の長さ 1 秒あたり約 2 KB です。使われていないものは自動で削除されます([設定](#設定)を参照)。プレイリストに入っているものは削除されません。
- 保存した曲は、そのフォルダがある PC でだけ再生できます(他のデバイスでは不可)。ダミー曲のファイルを消すと、そのプレイリストの行は再生できなくなります。

## 設定

Spotify のプロフィールメニューから「Synthesis Spicetify 設定」を開きます。変更はすぐに反映されます。

| 設定 | 説明 |
| --- | --- |
| **再生機能を有効化** | 既定はオフ。オンにするとセットアップ手順を表示し、`ws://localhost:6001/` への接続を確認します。オフにすると再生中の曲を止めます。 |
| **自動再生** | 検索から再生した曲が終わったとき(または「次へ」を押したとき)、その曲のサービスのおすすめ曲を続けて再生します。プレイリストやキューの再生には影響しません。既定はオン。 |
| **前回の曲を復元** | 起動時に、前回再生していた曲を一時停止の状態で、保存した位置に戻します。オフにすると保存した記録を削除します。既定はオン。[前回の曲の復元](#前回の曲の復元)を参照。 |
| **ホーム画面におすすめを表示** | 既定はオン。Spotify のホーム画面に、Spotify にない曲のおすすめを表示します(お気に入りの曲や Synthesis で再生・保存した曲がもとです)。再生機能がオンのときだけ表示されます。更新ボタンは、前回の取得が終わってから 30 秒たつと再び押せます。保存する内容と読み取る Spotify のインターフェースは[プライバシーと免責](#プライバシーと免責)を参照。 |
| **動画を表示** | 初期状態はオフ。YouTube / ニコニコの曲の動画を「再生中の曲」パネルに音声と同期して表示します(最大480p、追加の通信量あり)。静止画だけの「アートトラック」には表示しません。 |
| **ニコニコの動画を変換して表示** | 初期状態はオフ。SpotifyはH.264を再生できないため、[ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)(`@ffmpeg/core` 0.12.10、jsDelivrから約32MB)でPC内でVP8に変換します。CPUを使います。 |
| **歌詞を表示** | 既定はオン。Synthesis で再生中の曲のプレイヤーバーに歌詞ボタンを出します。[歌詞](#歌詞)を参照。 |
| **ListenBrainz にスクロブル** | 既定はオフ。ListenBrainz のユーザートークンが必要で、Spotify 自身の曲は別のスイッチです。**トークンを確認**で有効かどうか確かめられます。[スクロブル](#スクロブル)を参照。 |
| **ダミー曲を自動整理** | 起動の少し後に、プレイリストやキューで使われていない 24 時間以上前のダミー曲を削除します。**今すぐ整理**では、経過時間に関係なく使われていないダミー曲をすべて削除します。既定はオン。 |
| **公開 Wisp プロキシ** | 1 行に 1 つ、上から順に試します。既定は `wss://wisp.mercurywork.shop/`。再生機能がオンの間は、ローカルの `ws://localhost:6001/` を最初に試します。 |
| **接続テスト** | libcurl、セッション、検索、プレイヤーリクエスト、音声ダウンロードまでを順に試し、各ステップの結果を表示します。 |
| **音声キャッシュを削除** | ダウンロード済みの音声(直近の数曲をメモリにキャッシュ)を解放します。 |
| **すべて初期化** | 拡張が保存したデータ(設定、プレイリストに保存した曲の情報、最後に再生した曲、おすすめの照会結果、SoundCloud の client_id、プレースホルダーフォルダの記憶)をすべて消し、Spicy Lyrics に渡した歌詞を取り除いて、Spotify を再読み込みします。導入直後の状態に戻りますが、Spotify 側の Local Files の登録、プレイリストの中身、フォルダ内のプレースホルダーファイルは消しません。確認のため 2 回押します。 |

## トラブルシューティング

まず設定の**接続テスト**を実行すると、どのステップで失敗しているかが分かります。

| メッセージ | 考えられる原因と対処 |
| --- | --- |
| エラーは出ないが、音が鳴らず、シークバーが進まず、再生 / 一時停止も効かない(手動でシークしたときだけ音が出る) | Linux で Spotify がローカルファイルをデコードできていません。FFmpeg 4.4(Arch なら `ffmpeg4.4`)を入れて、Spotify を再起動してください。 |
| `LOGIN_REQUIRED: Sign in to confirm you're not a bot` | Wisp プロキシの IP が弾かれています。再生機能をオンにして、ローカル Wisp サーバーを用意してください。 |
| `No usable Wisp server` | 再生機能がオンならローカルサーバーを起動してください。オフなら、ネットワークと公開 Wisp の URL を確認してください。 |
| libcurl のステップが最初で失敗する | Spotify の CSP が WASM や jsDelivr からの import をブロックしている可能性があります。 |
| プレイヤーのステップで `EvalError` / CSP エラー | 一部のストリーム URL の復号に必要な `eval` を Spotify がブロックしています。`visionos` だけを使ってください。 |
| ローカル Wisp で `player request failed: HTTP 400/403` または `LOGIN_REQUIRED` | クライアント定義が古くなっています。[クライアント定義の更新](#クライアント定義の更新)を参照してください。 |

**ローカル Wisp のログ:** Linux は `journalctl --user -u synthesis-spicetify-wisp.service`。macOS は wisp-js ディレクトリの隣の `wisp.log`。Windows にはログファイルがありません(詳細は[ローカル Wisp ランチャー](#ローカル-wisp-ランチャー)を参照)。

## プライバシーと免責

- リクエストは Wisp プロキシ経由で送られます。再生機能をオンにするまでは共有の公開サーバーで、接続先のホスト名が見えます(TLS は Spotify 内で終端されます)。ローカルサーバーを使う場合は自分の PC です。
- YouTube のセッション Cookie はメモリ上にのみ保持します。
- 最後に再生した曲(サービス、ID、曲名、アーティスト、アルバム、カバー画像の URL、ダミー曲の URI、再生位置)は、次回の起動で復元するためにブラウザのローカルストレージに保存します。保存先はあなたの PC だけで、「前回の曲を復元」をオフにすると削除します。
- ListenBrainz のユーザートークンは、ほかの設定と一緒にブラウザのローカルストレージに保存し、「すべて初期化」で削除します。送信先は `api.listenbrainz.org` だけです。記録する曲ごとに、アーティスト、曲名、アルバム、長さ、サービス上のページ URL を送ります。
- SoundCloud の `client_id` は soundcloud.com 自身のスクリプトから読み取り、ブラウザのローカルストレージにキャッシュします。公開された値で、あなた個人とは紐づきません。
- ホーム画面のおすすめは、Spotify にある曲かどうかを覚えておき、起動のたびに問い合わせ直さないようにします。おすすめした曲のサービスと ID(最大 3,000 曲)を、答えと問い合わせた日時とともに、ブラウザのローカルストレージ(`synthesis-spicetify:on-spotify`)に保存します。Spotify にある曲は 30 日、ない曲は 3 日で忘れます。保存先はあなたの PC だけで、「すべて初期化」で削除されます。
- ホーム画面のおすすめは、お気に入りの曲を Spotify 自身のクライアント(`Spicetify.Platform.LibraryAPI`)から読み取り、曲の検索にはその検索(`Spicetify.GraphQL`)を使います。`api.spotify.com` は使いません。これらは公開されたインターフェースではないため、Spotify の更新で動かなくなることがあります。その場合はおすすめが空になるだけで、ほかの機能には影響しません。
- 非公式の YouTube / SoundCloud API を使っており、各サービスの利用規約に反する可能性があります(SoundCloud の API 規約は、その曲を他のサービスと混ぜることも禁じています)。自己責任で使ってください。
- SoundCloud がフルで提供している曲だけを表示します。プレビュー、Go+、暗号化されたストリームは除外します。
- SoundCloud は AAC のみで、Spotify 内の Chromium はこれを再生できません。そのため拡張が [FAAD2](https://github.com/knik0/faad2) の WebAssembly 版(`@ohrstrom/faad2-wasm`、jsDelivr から読み込み)で復号し、ダウンロードと復号の続きを待たずに Web Audio で再生します。最初の約 10 秒分が揃ったところで再生が始まります。Web Audio を起動できない場合は、全体を復号してから WAV として再生するため、数秒かかります。
- niconico の検索は、公式のスナップショット検索 API (反映が遅れる) ではなく、公式サイトと同じ非公式のリアルタイム API (`nvapi.nicovideo.jp`) を使います。再生はゲストの DMS ストリーム (AES-128 暗号化された fMP4 の AAC) で、SoundCloud の AAC と同様にページ内で復号・デコードします。有料・チャンネル会員限定・地域制限のある動画は再生できません。
- Spotify、Google、YouTube、SoundCloud、niconico とは無関係です。

## 技術的な詳細

### 仕組み

| 部分 | ライブラリ |
| --- | --- |
| YouTube Music の検索 | [YouTube.js](https://github.com/LuanRT/YouTube.js) (youtubei.js) |
| CORS を回避するリクエスト | [libcurl.js](https://github.com/ading2210/libcurl.js) (WASM 版 libcurl) を Wisp WebSocket プロキシ経由で使用 |
| 再生 | ダウンロード中のチャンクを `MediaSource` に追加して逐次再生。完了した `Blob` はキャッシュ(直近の数曲、メモリ上)とフォールバックに使用 |

ライブラリは初回利用時に jsDelivr から読み込みます(バージョン固定: libcurl.js 0.7.5、youtubei.js 18.3.0、`@ohrstrom/faad2-wasm` 2.11.2-rc.4、js-yaml 4.1.1)。

YouTube のプレイヤーリクエスト(クライアント定義、ヘッダー、Cookie)は yt-dlp と同じ方法で組み立てています。YouTube.js がアプリ系クライアント向けに送るリクエストの形は、現在「Sign in to confirm you're not a bot」で拒否されるためです。

**プロバイダー:** 1 つの音楽サービスに関わる処理(検索、音声のダウンロード、サービスのページ、カバー画像の補助、接続テストの手順)は、`src/providers/index.js` の `providers` レジストリの裏側にまとまっています。それ以外の部分はこのインターフェースだけを経由するので、新しいサービスはプロバイダを 1 つ追加すれば足ります。インターフェースの説明はレジストリの上のコメントにあります。

ダミー曲のアーティスト名と曲名は実際のものです。アルバム名がダミー曲の識別 ID で、`Synthesis <キー>` の形です(キーは曲 ID の前にサービスのタグを付けたもの。`sc.123` など。YouTube にはタグがなく、動画 ID そのものがキーです)。アルバム名は曲ごとに固有なので、`spotify:local:` の URI は重なりません。


### ローカル Wisp が必要な理由

libcurl.js は Wisp プロキシ経由で通信します。TLS は Spotify 内で終端されるので、プロキシには接続先のホスト名しか見えません。ただ、YouTube はプロキシの IP アドレスで判定します。公開されている共有 Wisp サーバーはデータセンターの IP で動いていて、YouTube に弾かれます。検索は通りますが、再生はできません。自分の PC で動かす Wisp なら自分の IP が使われるので、再生できます。このため、再生機能は既定でオフにしています。


### ローカル Wisp ランチャー

`setup.mjs` は、Wisp サーバー([wisp-js](https://github.com/MercuryWorkshop/wisp-js)、バージョン固定)を npm で `~/.local/share/synthesis-spicetify/wisp-js`(Windows は `%LOCALAPPDATA%\synthesis-spicetify\wisp-js`)にインストールし、ログイン時に `127.0.0.1:6001` で起動するよう登録します。インストール後、このスクリプトは不要です(設定のセットアップコマンドはこれをダウンロードして実行し、インストールに成功すると削除します)。

**コマンド:** `install` と `uninstall`。`install --port 番号` でポートを変えられます(設定のローカル Wisp URL も合わせて変更してください)。`install` は、ダミー曲のフォルダ(Music フォルダの中の `Synthesis`。Linux は XDG の音楽ディレクトリ、macOS は `~/Music`、Windows は「ミュージック」フォルダ)と目印のファイルも作ります。`--folder パス` で別のフォルダにできます。`install --wisp-only` は Wisp サーバーと自動起動だけを設定し、ダミー曲のフォルダは作りません(`--folder` とは併用できません)。`--wisp-only` のときだけ `--host アドレス` で待ち受けアドレスを指定できます(既定は `127.0.0.1` で、このPC自身のみ)。`--host 0.0.0.0` にすると別のマシンから接続でき、そのサーバーを別マシンから公開 Wisp として使えます。設定の公開 Wisp プロキシにその URL を追加してください。Spotify は localhost 以外への平文の `ws://` を許可しないため、`wss://`(ポートの手前に TLS のリバースプロキシ)を使ってください。サーバーに認証はないので、信頼できるネットワークにだけポートを開けてください。サーバーは Spotify のページからの接続だけを受け付け、80番と443番ポートにだけ接続します。以前のバージョンでインストールした場合、この制限を有効にするには `install` をもう一度実行してください。`uninstall` はフォルダとその中身を残します。

**登録されるもの:**

| OS | 登録先 | ログ |
| --- | --- | --- |
| Linux | systemd のユーザーユニット `synthesis-spicetify-wisp.service` | `journalctl --user -u synthesis-spicetify-wisp.service` |
| macOS | LaunchAgent | wisp-js ディレクトリの隣の `wisp.log` |
| Windows | ログイン時に実行するタスクスケジューラのタスク(`conhost.exe --headless` でウィンドウなしで実行) | なし。エラーを見たいときは `install` で表示されるコマンドを自分で実行してください。 |

systemd が無い Linux では、`install` は wisp-js のインストールだけを行い、自分の自動起動に登録するためのコマンドを表示します。

**動作確認の状況:** インストール、生成される systemd ユニット、サーバーの起動は Linux で確認しています。macOS と Windows の自動起動の登録は実機では確認していないため、この 2 つでは実験的な機能として扱ってください。動かないときは、サーバーを手動で起動し(`install` がコマンドを表示します)、そのコマンドを自分の自動起動に追加してください。


### クライアント定義の更新

YouTube 側の受け付ける内容が変わると、ローカル Wisp でもプレイヤーリクエストが `HTTP 400/403` や `LOGIN_REQUIRED` で失敗するようになります。`src/providers/youtube/audio.js` の `CLIENT_DEFS` を、yt-dlp の `INNERTUBE_CLIENTS` (`yt_dlp/extractor/youtube/_base.py`) に合わせて更新してください。


## 開発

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
| `src/providers/` | プロバイダーのレジストリ。`youtube/`、`soundcloud/`、`niconico/` |
| `src/net/` | libcurl.js と Wisp 接続 |
| `src/playback/` | 音声キャッシュ、MSE / PCM ストリーミング、再生制御、自動再生、クロスフェード |
| `src/comments/` | 「再生中の曲」パネルのコメントカード(取得は `src/providers/` の各プロバイダー) |
| `src/scrobble/` | ListenBrainz のクライアントとスクロブラー(何をもって 1 回の再生とするか) |
| `src/placeholders/` | 無音のローカルファイル(タグ、MP3、フォルダ、掃除、プレイリスト選択) |
| `src/handoff/` | ダミー曲の Spotify への受け渡しと、開始時の引き継ぎ |
| `src/home/` | ホーム画面のおすすめ(Spotify にない曲の候補選び) |
| `src/lyrics/` | 歌詞(LRCLIB から取得、LRC の解析、歌詞カードと拡大表示) |
| `src/display/` | Spotify の行に表示する本来のアルバム名 |
| `src/ui/` | 検索ページ、プレイヤーバー、設定、スタイル |
| `src/i18n/` | 文字列(`ja.js`, `en.js`) |

リリース: `main` に push すると自動で実行されます。[semantic-release](https://github.com/semantic-release/semantic-release) がコミットメッセージ([Conventional Commits](https://www.conventionalcommits.org/ja/))から次のバージョンを決め、`VERSION` の更新と再ビルドを `main` にコミットして、タグと GitHub Release を作成します。タグは手で打ちません。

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
