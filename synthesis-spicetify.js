// NAME: Synthesis Spicetify
// AUTHOR: kagamiomochi
// DESCRIPTION: Transcending all musical boundaries.
// SPDX-License-Identifier: GPL-3.0-only
// Generated from src/ by `npm run build`. Edit the files in src/, not this one.
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/i18n/ja.js
  var ja;
  var init_ja = __esm({
    "src/i18n/ja.js"() {
      ja = {
        tabSpotify: "Spotify",
        tabEvery: "全サービス",
        searching: (service) => `${service} を検索中...`,
        noResults: (service) => `${service} に該当する曲が見つかりませんでした。`,
        failed: (service) => `${service} の検索に失敗しました。`,
        retry: "再試行",
        loadingMore: "さらに読み込み中...",
        kindAll: "すべて",
        kindSongs: "曲",
        colTitle: "タイトル",
        colAlbum: "アルバム",
        colDuration: "長さ",
        kindArtists: "アーティスト",
        songLabel: "曲",
        artistLabel: "アーティスト",
        showAll: "すべて表示",
        noArtists: (service) => `${service} に該当するアーティストが見つかりませんでした。`,
        kindPlaylists: "プレイリスト",
        noPlaylistResults: (service) => `${service} に該当するプレイリストが見つかりませんでした。`,
        playlistUnsupported: (service) => `${service} はプレイリストに対応していません。`,
        playlistTracks: (count) => `${count} 曲`,
        playlistQueueAll: "[次に再生]に追加",
        playlistBack: "戻る",
        playlistLabel: "プレイリスト",
        playlistBy: (name) => `作成者：${name}`,
        playlistEmpty: "再生できる曲がありません。",
        playlistQueued: (name) => `プレイリスト「${name}」を順次[次に再生]に追加します`,
        kindAlbums: "アルバム",
        noAlbumResults: (service) => `${service} に該当するアルバムが見つかりませんでした。`,
        albumLabel: "アルバム",
        albumQueued: (name) => `アルバム「${name}」を順次[次に再生]に追加します`,
        followers: (count) => `フォロワー ${count} 人`,
        loadMoreFailed: "続きの読み込みに失敗しました。",
        openSettings: "設定を開く",
        play: "再生",
        addQueue: "[次に再生]に追加",
        playNext: "すぐ次に再生",
        openInSpotify: "Spotifyのページを開く",
        openBrowser: "ブラウザで開く",
        moreActions: "その他のオプション",
        loading: (p) => `読み込み中 ${Math.round(p * 100)}%`,
        addedNext: "この曲の次に再生します",
        playArtist: "アーティストの曲を再生",
        artistLoading: (name) => `${name} の曲を読み込み中...`,
        artistNoTracks: (name) => `${name} の再生できる曲が見つかりませんでした。`,
        artistFailed: (name) => `${name} の曲を取得できませんでした。`,
        artistQueued: (count) => `${count} 曲を再生リストに入れました(1曲目を再生、残りは[次に再生]に追加)`,
        artistQueueFailed: "続きの曲を[次に再生]に追加できませんでした。",
        playFailed: (m) => `再生に失敗しました: ${m}`,
        recommendFailed: "おすすめの曲を取得できなかったため、再生を止めました",
        playbackOnPublicToast: "公開 Wisp で再生できたため、再生機能を有効にしました",
        settingsTitle: "Synthesis Spicetify 設定",
        wispLabel: "公開 Wisp プロキシ (1行に1つ、上から順に試行)",
        wispInvalid: (urls) => `Wisp の URL は ws:// か wss:// で始めてください: ${urls}`,
        test: "接続テスト",
        clearCache: "音声キャッシュを削除",
        cacheCleared: "音声キャッシュを削除しました",
        copyLog: "ログをコピー",
        resetSettings: "すべて初期化",
        resetConfirm: "もう一度押すと全データを消して再読み込みします",
        resetDone: "初期化しました。Spotify を再読み込みします",
        importTitle: "取りこぼし曲を追加",
        importIntro: "Tune My Music の「見つからなかった曲」の CSV を読み込むか、「アーティスト - 曲名」を1行ずつ貼り付けてください。YouTube Music から探してプレイリストの末尾に追加します。追加した曲はこの PC でのみ再生できます。",
        importFile: "CSV / テキストファイル",
        importPlaceholder: "アーティスト - 曲名",
        importSearch: "検索",
        importAdd: (n) => `選んだ ${n} 曲を追加`,
        importSearching: (i, n) => `検索中 ${i} / ${n}`,
        importAdding: (i, n) => `追加中 ${i} / ${n}`,
        importDone: (added, left) => `${added} 曲を追加しました。未追加: ${left} 曲`,
        importStopped: (m) => `検索を中止しました: ${m}`,
        importNone: "(候補なし)",
        importCheck: "(要確認)",
        menu: "Synthesis Spicetify 設定",
        botHint: "共有Wispプロキシの出口IPがYouTubeに弾かれている可能性があります。自宅PCでローカルのWispサーバーを用意し、設定で「再生機能を有効化」をオンにしてください。",
        playbackLabel: "再生機能を有効化",
        playbackDesc: "オンにすると、再生できるかを確認します。できないときは、セットアップ手順をご案内します。オフのままでも、検索と「ブラウザで開く」は使えます。",
        playbackChecking: "再生できるか確認しています...",
        playbackPublicOk: "公開 Wisp で再生できました。",
        playbackNeedsLocal: (url) => `公開 Wisp では再生できず、${url} にも接続できませんでした。下の手順でローカル Wisp サーバーを用意してください。`,
        autoRecommendLabel: "自動再生",
        autoRecommendDesc: "検索から再生した曲が終わったとき、または次へを押したときに、次の配信元のおすすめの曲を再生します。プレイリストや[次に再生]からの再生には影響しません。",
        homeTitle: "Synthesisのおすすめ",
        homeRefresh: "更新",
        homeRefreshWait: (seconds) => `もう一度更新できるまであと${seconds}秒です。`,
        homeLoading: "おすすめを探しています...",
        homeNoSeeds: "おすすめのもとになる曲がまだありません。Spotifyでお気に入りの曲を登録するか、Synthesisで曲を再生・保存すると表示されます。",
        homeNone: "Spotifyにない曲は今回は見つかりませんでした。「更新」で探し直せます。",
        homeFailed: "おすすめを取得できませんでした。",
        homeLabel: "ホーム画面におすすめを表示",
        homeDesc: "Spotifyのホーム画面に、Spotifyにはない曲のおすすめを表示します。お気に入りの曲やSynthesisで再生・保存した曲をもとに配信元のおすすめを探し、Spotifyで見つかった曲は除きます。再生機能が有効なときだけ表示されます。",
        scrollLeft: "左へスクロール",
        scrollRight: "右へスクロール",
        restoreLabel: "前回の曲を復元",
        restoreDesc: "起動時に、前回再生していた曲を一時停止の状態で、保存した位置に戻します。再生ボタンを押すとそこから再生します。",
        equalizerLabel: "Spotify のイコライザーを適用",
        equalizerDesc: "Spotify の再生設定にあるイコライザーを、Synthesis で再生する曲にも適用します。Spotify のイコライザーがオフのときや、この Spotify が対応していないときは音を変えません。",
        commentsTitle: "コメント",
        commentsShow: "表示",
        commentsHide: "閉じる",
        commentsLoading: "コメントを読み込み中…",
        commentsNone: "コメントはありません",
        commentsMore: "もっと見る",
        commentsFailed: (message) => `コメントを取得できませんでした: ${message}`,
        commentsLabel: "コメントを表示",
        commentsDesc: "YouTube Music・SoundCloud・niconico の曲のコメントを、「再生中の曲」パネル(右側)のカードに表示します(歌詞カードがある場合はその下)。カードを開くまでコメントは取得しません。",
        lyricsButton: "歌詞",
        lyricsClose: "閉じる",
        lyricsExpand: "歌詞を拡大表示",
        lyricsLoading: "歌詞を探しています...",
        lyricsNone: "この曲の歌詞は見つかりませんでした。",
        lyricsInstrumental: "インストゥルメンタルの曲です。",
        lyricsFailed: (m) => `歌詞を取得できませんでした: ${m}`,
        lyricsSource: "歌詞提供: LRCLIB",
        lyricsSourceOpen: "LRCLIB の歌詞ページを開く",
        lyricsPlainNote: "この歌詞には時間情報がないため、曲に合わせて動きません。",
        videoTranscodeLabel: "ニコニコの動画を変換して表示",
        videoTranscodeDesc: "SpotifyはニコニコのH.264動画を再生できないため、PC内でVP8に変換します。約32MBの追加ダウンロードがあり、再生中はCPUを使います。性能が足りないと映像が止まります。",
        videoLabel: "動画を表示",
        videoDesc: "YouTube / ニコニコの曲に動画がある場合、「再生中の曲」パネル(右側)に表示します。クリックで全画面表示します。追加の通信量がかかります。15分を超える曲では表示しません。",
        videoLoading: "動画を読み込んでいます...",
        videoUnsupported: "このSpotifyでは、この動画の形式を再生できません。",
        videoFailed: (m) => `動画を取得できませんでした: ${m}`,
        videoOpen: "ブラウザで開く",
        lyricsLabel: "歌詞を表示",
        spicyLabel: "歌詞を Spicy Lyrics で表示",
        spicyDesc: "Spicy Lyrics 拡張が必要です。LRCLIB の歌詞を Spicy Lyrics に渡し、Spicy Lyrics の歌詞ビューで表示します(単語同期のデータがある曲は単語ごと、ない曲は行ごとの表示です)。曲を再生または[次に再生]に追加したときに、曲名・アーティスト名・長さを LRCLIB (lrclib.net) に送ります。",
        lyricsDesc: "Synthesisで再生中の曲の歌詞を、Spotify標準の歌詞と同じ「再生中の曲」パネル(右側)のカードに表示し、プレイヤーバーに歌詞ボタンを表示します。曲の再生が始まるときに、曲名・アーティスト名・長さを LRCLIB (lrclib.net) に送って歌詞を探し、見つからなければボタンをグレーアウトします。歌詞が見つかるかどうかは曲によります。",
        scrobbleLabel: "ListenBrainz にスクロブル",
        scrobbleDesc: "再生した曲を ListenBrainz に記録します。ユーザートークンは listenbrainz.org/settings で確認できます。",
        scrobbleSpotifyLabel: "Spotify の曲もスクロブル",
        scrobbleSpotifyDesc: "Spotify 自身の曲も記録します。ListenBrainz 側ですでに Spotify の再生履歴を取り込んでいる場合は、二重になることがあります。",
        scrobbleTokenLabel: "ListenBrainz のユーザートークン",
        scrobbleTokenPlaceholder: "トークンを貼り付け",
        scrobbleTest: "トークンを確認",
        scrobbleNeedToken: "ユーザートークンを入力してください。",
        scrobbleChecking: "確認しています...",
        scrobbleOk: (name) => `接続できました(ユーザー: ${name})`,
        scrobbleInvalid: "このトークンは無効です。",
        scrobbleFailed: (message) => `確認できませんでした: ${message}`,
        scrobbleAuthFailed: "ListenBrainz のトークンが無効なため、スクロブルできません。設定で確認してください。",
        cleanupLabel: "ダミー曲を自動整理",
        cleanupDesc: "起動してしばらく後に、どのプレイリストや[次に再生]からも使われていない古いダミー曲ファイル(24時間以上前のもの)を削除します。プレイリストに入っている曲は消しません。",
        cleanupNow: "今すぐ整理",
        cleanupDone: (n, mb) => `ダミー曲を ${n} 件整理しました(${mb} MB)`,
        cleanupNothing: "整理できるダミー曲はありませんでした",
        cleanupNoFolder: "ダミー曲のフォルダがまだ選ばれていません。曲を一度再生するか保存すると選べます。",
        cleanupPermission: "ダミー曲フォルダへのアクセスが許可されませんでした",
        cleanupUnsafe: "プレイリストの内容を確認できなかったため、整理を中止しました(何も削除していません)",
        cleanupBusy: "ダミー曲を作成中のため、あとでもう一度お試しください",
        cleanupFailed: "ダミー曲の整理に失敗しました",
        playbackOffNotice: "再生機能はオフです。検索結果の表示と「ブラウザで開く」のみ使えます。",
        playbackDisabled: "再生機能がオフです。設定で「再生機能を有効化」をオンにしてください。",
        playbackOnToast: "再生機能を有効にしました",
        playbackOffToast: "再生機能を無効にしました",
        showGuide: "セットアップ手順を見る",
        guideTitle: "ローカル Wisp サーバーのセットアップ",
        guideIntro: (url) => `再生するには、自分の PC で中継サーバー Wisp (${url}) を動かします。次の順に進めてみてください。`,
        guideStep1: "Node.js 22.12 以上をインストールします (Linux は systemd も必要です)。",
        guideStep2: "下のコマンドをターミナルで実行します (クリックでコピーできます)。Windows の場合は、CMD か PowerShell 7 以上を使ってください。",
        guideStep3: "終わったら「接続を確認」を押してください。",
        guideFolders: "接続できると、フォルダを選ぶ画面が開きます。\n「ミュージック (Music)」の中にある「Synthesis」フォルダを選んでください。上のコマンドで作られたフォルダです。アクセスの許可を聞かれたら「許可」してください。\n別のフォルダを選んだ場合は、画面がもう一度開くので、同じフォルダを選んでください。",
        guideFolderButton: "フォルダを選ぶ",
        guideCheck: "接続を確認",
        guideReadme: "詳しい手順 (README)",
        guideChecking: "ローカル Wisp を確認中...",
        guideOk: "接続できました。",
        guideFailed: (url) => `${url} に接続できませんでした。セットアップを済ませてから、もう一度確認してください。`,
        copyHint: "クリックでコピー",
        copied: "コピーしました",
        copySourceLink: "元の曲のリンクをコピー",
        noSourceLink: "この曲の元のリンクが分かりません",
        saveToPlaylist: "プレイリストに保存",
        pickPlaylist: "保存先のプレイリスト",
        currentPlaylist: "いま開いているプレイリスト",
        loadingPlaylists: "読み込み中...",
        noPlaylists: "プレイリストが見つかりませんでした。",
        saveNotIndexed: "ダミー曲が Spotify のローカルファイルに現れませんでした。選んだフォルダが Spotify の設定でローカルファイルのソースに入っているか確認してください。",
        saveFailed: (m) => `保存に失敗しました: ${m}`,
        badTrackId: "この曲は扱えません (IDが不正です)。",
        soundcloudRestricted: "この曲は SoundCloud 側の制限で全編を再生できません (プレビューのみ、または地域制限・非公開)。",
        soundcloudNoFormat: (formats) => `この曲は、この Spotify で再生できる形式が SoundCloud から提供されていません (提供: ${formats})。`,
        niconicoRestricted: (reason) => `この動画は再生できません (ニコニコ動画側の制限: ${reason})。`,
        pickFolder: "ダミー曲を置くフォルダを選んでください (Spotify のローカルファイルのソースに追加済みのフォルダ)。",
        pickFolderAt: (path) => `ダミー曲を置くフォルダとして ${path} を選んでください。`,
        folderMismatch: (path) => `選んだフォルダが登録済みのフォルダ (${path}) と違う可能性があります。違う場合、ダミー曲が Spotify に現れません。`,
        pickFolderFirst: "Music フォルダの中の Synthesis フォルダ (setup.mjs が作成) を選んでください。それ以外のフォルダを選ぶと、続けて Spotify 側のダイアログが出るので、そちらでも同じフォルダを選んでください。",
        folderSetupIncomplete: "ダミー曲フォルダの設定が完了していません。もう一度再生して、フォルダを選んでください。",
        localFilesPick: "もう一度、同じフォルダを選んでください。Spotify のローカルファイルのソースに自動で追加します。",
        localFilesReady: "ローカルファイルは有効で、フォルダも登録済みです。",
        localFilesAdded: (path) => `ローカルファイルを有効にし、${path} をソースに追加しました。`,
        localFilesCancelled: "フォルダの選択がキャンセルされました。「フォルダを選ぶ」を押すとやり直せます。",
        localFilesNeedsClick: "フォルダ選択のダイアログを開くにはクリックが必要です。「フォルダを選ぶ」を押してください。",
        localFilesFailed: "ローカルファイルの自動設定に失敗しました。Spotify の設定で手動で追加してください。",
        localFilesUnsupported: "この Spotify ではローカルファイルを自動設定できません。Spotify の設定で手動で追加してください。",
        placeholderNotPlayed: "Spotify がダミー曲を再生しませんでした。"
      };
    }
  });

  // src/i18n/en.js
  var en;
  var init_en = __esm({
    "src/i18n/en.js"() {
      en = {
        tabSpotify: "Spotify",
        tabEvery: "All services",
        searching: (service) => `Searching ${service}...`,
        noResults: (service) => `No matching songs on ${service}.`,
        failed: (service) => `${service} search failed.`,
        retry: "Retry",
        loadingMore: "Loading more...",
        kindAll: "All",
        kindSongs: "Songs",
        colTitle: "Title",
        colAlbum: "Album",
        colDuration: "Duration",
        kindArtists: "Artists",
        songLabel: "Song",
        artistLabel: "Artist",
        showAll: "Show all",
        noArtists: (service) => `No matching artists on ${service}.`,
        kindPlaylists: "Playlists",
        noPlaylistResults: (service) => `No matching playlists on ${service}.`,
        playlistUnsupported: (service) => `${service} does not support playlists.`,
        playlistTracks: (count) => `${count} songs`,
        playlistQueueAll: "Add to queue",
        playlistBack: "Back",
        playlistLabel: "Playlist",
        playlistBy: (name) => `By ${name}`,
        playlistEmpty: "No playable songs.",
        playlistQueued: (name) => `Adding the playlist "${name}" to the queue as it plays`,
        kindAlbums: "Albums",
        noAlbumResults: (service) => `No matching albums on ${service}.`,
        albumLabel: "Album",
        albumQueued: (name) => `Adding the album "${name}" to the queue as it plays`,
        followers: (count) => `${count} followers`,
        loadMoreFailed: "Failed to load more results.",
        openSettings: "Open settings",
        play: "Play",
        addQueue: "Add to queue",
        playNext: "Play next",
        openInSpotify: "Go to page",
        openBrowser: "Open in browser",
        moreActions: "More options",
        loading: (p) => `Loading ${Math.round(p * 100)}%`,
        addedNext: "Will play next",
        playArtist: "Play the artist's songs",
        artistLoading: (name) => `Loading songs by ${name}...`,
        artistNoTracks: (name) => `No playable songs found for ${name}.`,
        artistFailed: (name) => `Could not get the songs of ${name}.`,
        artistQueued: (count) => `${count} songs ready (the first one plays, the rest are queued)`,
        artistQueueFailed: "Could not add the following songs to the queue.",
        playFailed: (m) => `Playback failed: ${m}`,
        recommendFailed: "Could not get a recommended track, so playback was stopped",
        playbackOnPublicToast: "Playback works over the public Wisp, so it is now enabled",
        settingsTitle: "Synthesis Spicetify settings",
        wispLabel: "Public Wisp proxies (one per line, tried in order)",
        wispInvalid: (urls) => `A Wisp URL must start with ws:// or wss://: ${urls}`,
        test: "Connection test",
        clearCache: "Clear audio cache",
        cacheCleared: "Audio cache cleared",
        copyLog: "Copy log",
        resetSettings: "Reset everything",
        resetConfirm: "Click again to erase all data and reload",
        resetDone: "Reset done. Reloading Spotify",
        importTitle: "Add missed tracks",
        importIntro: 'Load the CSV of missing tracks from Tune My Music, or paste one "Artist - Title" per line. They are searched on YouTube Music and added to the end of a playlist. The added tracks play on this computer only.',
        importFile: "CSV / text file",
        importPlaceholder: "Artist - Title",
        importSearch: "Search",
        importAdd: (n) => `Add ${n} selected`,
        importSearching: (i, n) => `Searching ${i} / ${n}`,
        importAdding: (i, n) => `Adding ${i} / ${n}`,
        importDone: (added, left) => `Added ${added}. Not added: ${left}`,
        importStopped: (m) => `Search stopped: ${m}`,
        importNone: "(no result)",
        importCheck: "(please check)",
        menu: "Synthesis Spicetify settings",
        botHint: `The shared Wisp proxy's IP is probably flagged by YouTube. Set up a local Wisp server on your PC and turn on "Enable playback" in the settings.`,
        playbackLabel: "Enable playback",
        playbackDesc: "Turning this on checks whether playback works. If it does not, we will walk you through the setup. While off, you can still search and open results in the browser.",
        playbackChecking: "Checking whether playback works...",
        playbackPublicOk: "Playback works over the public Wisp.",
        playbackNeedsLocal: (url) => `Playback did not work over the public Wisp, and ${url} could not be reached. Set up a local Wisp server with the steps below.`,
        autoRecommendLabel: "Autoplay",
        autoRecommendDesc: "When a song played from a search ends, or when you tap Next, the next recommended song from that source will play. This does not affect playback from playlists or queues.",
        homeTitle: "Synthesis recommendations",
        homeRefresh: "Refresh",
        homeRefreshWait: (seconds) => `Please wait ${seconds} more seconds before refreshing again.`,
        homeLoading: "Looking for recommendations...",
        homeNoSeeds: "There is nothing to base recommendations on yet. Like some songs on Spotify, or play or save songs with Synthesis.",
        homeNone: "No songs missing from Spotify were found this time. Press Refresh to look again.",
        homeFailed: "Could not get recommendations.",
        homeLabel: "Recommendations on the home page",
        homeDesc: "Shows recommended songs that Spotify does not have on Spotify's home page. They are found from your Liked Songs and the songs you played or saved with Synthesis, and anything Spotify has is left out. Only shown while playback is enabled.",
        scrollLeft: "Scroll left",
        scrollRight: "Scroll right",
        restoreLabel: "Restore the last track",
        restoreDesc: "At startup, puts the track that was playing last back, paused at its saved position. Press play to continue from there.",
        equalizerLabel: "Follow Spotify's equalizer",
        equalizerDesc: "Applies the equalizer from Spotify's playback settings to the songs played with Synthesis. The sound is left unchanged while Spotify's equalizer is off or when this Spotify build does not offer it.",
        commentsTitle: "Comments",
        commentsShow: "Show",
        commentsHide: "Hide",
        commentsLoading: "Loading comments…",
        commentsNone: "No comments",
        commentsMore: "Show more",
        commentsFailed: (message) => `Could not load comments: ${message}`,
        commentsLabel: "Show comments",
        commentsDesc: "Shows the comments of a YouTube Music, SoundCloud or niconico song in a card of the Now Playing panel (on the right), under the lyrics card. No comment is requested until the card is opened.",
        lyricsButton: "Lyrics",
        lyricsClose: "Close",
        lyricsExpand: "Expand the lyrics",
        lyricsLoading: "Looking for the lyrics...",
        lyricsNone: "No lyrics were found for this song.",
        lyricsInstrumental: "This song is instrumental.",
        lyricsFailed: (m) => `Could not get the lyrics: ${m}`,
        lyricsSource: "Lyrics from LRCLIB",
        lyricsSourceOpen: "Open these lyrics on LRCLIB",
        lyricsPlainNote: "These lyrics have no timing, so they do not follow the song.",
        videoTranscodeLabel: "Convert niconico videos",
        videoTranscodeDesc: "Spotify cannot play niconico's H.264 video, so it is converted to VP8 on this PC. It downloads about 32 MB more and uses the CPU while playing. On a slow PC the picture stalls.",
        videoLabel: "Show videos",
        videoDesc: "Shows the video of a YouTube or niconico track, when it has one, in the Now Playing panel (on the right). Click it for full screen. It uses extra bandwidth. Tracks longer than 15 minutes get none.",
        videoLoading: "Loading the video...",
        videoUnsupported: "This Spotify cannot play the format of this video.",
        videoFailed: (m) => `Could not get the video: ${m}`,
        videoOpen: "Open in browser",
        lyricsLabel: "Show lyrics",
        spicyLabel: "Show the lyrics in Spicy Lyrics",
        spicyDesc: "Needs the Spicy Lyrics extension. The lyrics from LRCLIB are given to Spicy Lyrics, which draws them in its own lyrics view (word by word where word timing exists, otherwise line by line). The song's title, artist and length are sent to LRCLIB (lrclib.net) when a song is played or queued.",
        lyricsDesc: "Shows the lyrics of a song played with Synthesis in a card of the Now Playing panel (on the right), where Spotify shows its own lyrics, and adds a lyrics button to the player bar. When a song starts, its title, artist and length are sent to LRCLIB (lrclib.net) to look for the lyrics; the button is greyed out when none are found. Whether lyrics exist depends on the song.",
        scrobbleLabel: "Scrobble to ListenBrainz",
        scrobbleDesc: "Records the songs you've played to ListenBrainz. Your user token is on listenbrainz.org/settings.",
        scrobbleSpotifyLabel: "Also scrobble Spotify's own songs",
        scrobbleSpotifyDesc: "Records Spotify's own songs. If ListenBrainz already imports your Spotify listening history, they may be recorded twice.",
        scrobbleTokenLabel: "ListenBrainz user token",
        scrobbleTokenPlaceholder: "Paste the token",
        scrobbleTest: "Check token",
        scrobbleNeedToken: "Enter your user token.",
        scrobbleChecking: "Checking...",
        scrobbleOk: (name) => `Connected (user: ${name})`,
        scrobbleInvalid: "This token is not valid.",
        scrobbleFailed: (message) => `Could not check: ${message}`,
        scrobbleAuthFailed: "Cannot scrobble: the ListenBrainz token is not valid. Check it in the settings.",
        cleanupLabel: "Tidy up placeholders automatically",
        cleanupDesc: "Shortly after startup, deletes old placeholder files (older than 24 hours) that no playlist or queue uses. Songs that are in a playlist are never deleted.",
        cleanupNow: "Tidy up now",
        cleanupDone: (n, mb) => `Removed ${n} placeholder file(s) (${mb} MB)`,
        cleanupNothing: "No placeholder files to remove",
        cleanupNoFolder: "No placeholder folder has been chosen yet. It can be chosen when a song is first played or saved.",
        cleanupPermission: "Access to the placeholder folder was not granted",
        cleanupUnsafe: "Could not read the playlists, so the cleanup was cancelled (nothing was deleted)",
        cleanupBusy: "A placeholder is being made right now. Try again in a moment.",
        cleanupFailed: "Could not tidy up the placeholders",
        playbackOffNotice: "Playback is off. You can search and open results in the browser.",
        playbackDisabled: 'Playback is off. Turn on "Enable playback" in the settings.',
        playbackOnToast: "Playback enabled",
        playbackOffToast: "Playback disabled",
        showGuide: "Show setup steps",
        guideTitle: "Setting up the local Wisp server",
        guideIntro: (url) => `To play music, run a small relay server, Wisp (${url}), on your own PC. Here is how.`,
        guideStep1: "Install Node.js 22.12 or newer (Linux also needs systemd).",
        guideStep2: "Run the command below in a terminal (click to copy it). On Windows, please use CMD or PowerShell 7+.",
        guideStep3: 'When it finishes, press "Check connection".',
        guideFolders: 'Once connected, a folder picker opens.\nChoose the "Synthesis" folder inside your Music folder (the command above created it). If asked for access, please allow it.\nIf you choose a different folder, a second picker opens: choose that same folder again.',
        guideFolderButton: "Choose the folder",
        guideCheck: "Check connection",
        guideReadme: "Detailed steps (README)",
        guideChecking: "Checking the local Wisp server...",
        guideOk: "Connected.",
        guideFailed: (url) => `Could not connect to ${url}. Finish the setup and check again.`,
        copyHint: "Click to copy",
        copied: "Copied",
        copySourceLink: "Copy original track link",
        noSourceLink: "The original link of this track is unknown",
        saveToPlaylist: "Save to playlist",
        pickPlaylist: "Save to playlist",
        currentPlaylist: "Currently open playlist",
        loadingPlaylists: "Loading...",
        noPlaylists: "No playlists found.",
        saveNotIndexed: "The placeholder did not show up in Spotify's local files. Check that the chosen folder is a local files source in Spotify's settings.",
        saveFailed: (m) => `Saving failed: ${m}`,
        badTrackId: "This track cannot be used (invalid ID).",
        soundcloudRestricted: "This track cannot be played in full (SoundCloud only offers a preview, or it is restricted or private).",
        soundcloudNoFormat: (formats) => `SoundCloud offers no format of this track that this Spotify can play (offered: ${formats}).`,
        niconicoRestricted: (reason) => `This video cannot be played (restricted by niconico: ${reason}).`,
        pickFolder: "Choose the folder for the placeholder files (it must be a Local Files source in Spotify).",
        pickFolderAt: (path) => `Choose ${path} as the folder for the placeholder files.`,
        folderMismatch: (path) => `The chosen folder may differ from the registered one (${path}). If it does, the placeholders will not show up in Spotify.`,
        pickFolderFirst: "Choose the Synthesis folder in your Music folder (made by setup.mjs). With any other folder, Spotify's own dialog follows: choose the same folder there.",
        folderSetupIncomplete: "The placeholder folder is not set up yet. Play again and choose the folder.",
        localFilesPick: "Choose the same folder again. It is added to Spotify's Local Files sources automatically.",
        localFilesReady: "Local Files is on and the folder is already registered.",
        localFilesAdded: (path) => `Turned on Local Files and added ${path} as a source.`,
        localFilesCancelled: 'Folder selection was cancelled. Press "Choose the folder" to try again.',
        localFilesNeedsClick: 'The folder dialog needs a click. Press "Choose the folder".',
        localFilesFailed: "Could not set up Local Files automatically. Add the folder in Spotify's settings instead.",
        localFilesUnsupported: "This Spotify version cannot set up Local Files automatically. Add the folder in Spotify's settings instead.",
        placeholderNotPlayed: "Spotify did not play the placeholder."
      };
    }
  });

  // src/i18n/index.js
  function detectLanguage() {
    const tag = String(Spicetify.Locale?.getLocale?.() || navigator.language || "en");
    try {
      const locale = new Intl.Locale(tag);
      const language = locale.language;
      if (!language) return "en";
      if (language === "zh") {
        const region = locale.region ?? locale.maximize().region;
        return region === "TW" || region === "HK" ? `zh-${region}` : "zh-CN";
      }
      return language;
    } catch {
      return "en";
    }
  }
  function detectRegion() {
    try {
      const locale = new Intl.Locale(navigator.language || "en-US");
      const region = locale.region ?? locale.maximize().region;
      if (region && /^[A-Z]{2}$/.test(region)) return region;
    } catch {
    }
    return "US";
  }
  var requestLanguage, acceptLanguage, lang, t, STRINGS;
  var init_i18n = __esm({
    "src/i18n/index.js"() {
      init_ja();
      init_en();
      requestLanguage = detectLanguage();
      acceptLanguage = requestLanguage === "en" ? "en-US,en;q=0.5" : `${requestLanguage},en;q=0.5`;
      lang = requestLanguage === "ja" ? "ja" : "en";
      t = (key, ...args) => {
        const value = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
        return typeof value === "function" ? value(...args) : value;
      };
      STRINGS = { ja, en };
    }
  });

  // src/log.js
  function sanitize(text) {
    return String(text).replace(/((?:https?|wss?):\/\/[^\s"'<>?#]*)[?#][^\s"'<>]*/gi, "$1?…").replace(/\b(token|secret|password|authorization|cookie|sapisid|apisid|visitor_?data|po_?token)\b(\s*[=:]\s*)(?:bearer\s+)?(?:"[^"]*"|'[^']*'|\S+)/gi, "$1$2[hidden]").replace(/\b(bearer\s+)[\w.~+/=-]+/gi, "$1[hidden]").replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, "[uuid]");
  }
  function describe(arg, withStack) {
    if (typeof arg === "string") return arg;
    if (arg instanceof Error || arg && typeof arg === "object" && typeof arg.message === "string") {
      const head = `${arg.name || "Error"}: ${arg.message}`;
      if (!withStack || typeof arg.stack !== "string") return head;
      const frames = arg.stack.split("\n").filter((line) => /^\s*at /.test(line)).slice(0, STACK_FRAMES).map((line) => line.trim());
      return frames.length ? `${head} | ${frames.join(" | ")}` : head;
    }
    try {
      return JSON.stringify(arg) ?? String(arg);
    } catch {
      return String(arg);
    }
  }
  function recordLog(level, scope, args) {
    try {
      const withStack = level !== "info";
      let text = sanitize(args.map((arg) => describe(arg, withStack)).join(" "));
      if (text.length > MAX_TEXT) text = `${text.slice(0, MAX_TEXT)}…`;
      const last = entries[entries.length - 1];
      if (last && last.level === level && last.scope === scope && last.text === text) {
        last.count++;
        last.time = Date.now();
        return;
      }
      entries.push({ time: Date.now(), level, scope, text, count: 1 });
      if (entries.length > MAX_ENTRIES) entries.shift();
    } catch {
    }
  }
  function getLogText() {
    return entries.map((e) => `${clock(e.time)} ${LEVELS[e.level] ?? e.level} ${e.scope ? `[${e.scope}] ` : ""}${e.text}${e.count > 1 ? ` (x${e.count})` : ""}`).join("\n");
  }
  function isOurs(error, filename = "") {
    const stack = typeof error?.stack === "string" ? error.stack : "";
    const message = typeof error?.message === "string" ? error.message : typeof error === "string" ? error : "";
    return OURS.test(stack) || OURS.test(message) || OURS.test(filename);
  }
  function initErrorLog() {
    window.addEventListener("unhandledrejection", (event) => {
      if (isOurs(event.reason)) recordLog("error", "unhandled", [event.reason]);
    });
    window.addEventListener("error", (event) => {
      if (isOurs(event.error ?? event.message, event.filename)) recordLog("error", "uncaught", [event.error ?? event.message]);
    });
  }
  var PREFIX, MAX_ENTRIES, MAX_TEXT, STACK_FRAMES, entries, debug, debugError, logInfo, logWarn, logError, LEVELS, pad, clock, OURS;
  var init_log = __esm({
    "src/log.js"() {
      PREFIX = "[Synthesis Spicetify]";
      MAX_ENTRIES = 300;
      MAX_TEXT = 600;
      STACK_FRAMES = 3;
      entries = [];
      debug = (scope, ...args) => {
        recordLog("info", scope, args);
        console.log(`${PREFIX}[${scope}]`, ...args);
      };
      debugError = (scope, ...args) => {
        recordLog("error", scope, args);
        console.error(`${PREFIX}[${scope}]`, ...args);
      };
      logInfo = (message, ...args) => {
        recordLog("info", "", [message, ...args]);
        console.log(`${PREFIX} ${message}`, ...args);
      };
      logWarn = (message, ...args) => {
        recordLog("warn", "", [message, ...args]);
        console.warn(`${PREFIX} ${message}`, ...args);
      };
      logError = (message, ...args) => {
        recordLog("error", "", [message, ...args]);
        console.error(`${PREFIX} ${message}`, ...args);
      };
      LEVELS = { info: "INFO ", warn: "WARN ", error: "ERROR" };
      pad = (n, width = 2) => String(n).padStart(width, "0");
      clock = (ms) => {
        const d = new Date(ms);
        return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
      };
      OURS = /synthesis[-_ ]?spicetify/i;
    }
  });

  // src/util.js
  function formatTime(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return "";
    return mmss(Math.round(ms / 1e3));
  }
  function openExternal(url) {
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  }
  function throwIfAborted(signal) {
    if (signal?.aborted) throw abortError();
  }
  function withTimeout(promise, ms, label) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`${label || "operation"} timed out`)), ms);
      promise.then(
        (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        (error) => {
          clearTimeout(timer);
          reject(error);
        }
      );
    });
  }
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      try {
        Spicetify.Platform.ClipboardAPI.copy(text);
      } catch {
        return;
      }
    }
    notify(t("copied"));
  }
  var sleep, mmss, notify, abortError, rangesText, audioStateText;
  var init_util = __esm({
    "src/util.js"() {
      init_i18n();
      init_log();
      init_log();
      sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
      mmss = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
      notify = (message, isError = false) => {
        if (isError) recordLog("error", "notice", [message]);
        return Spicetify.showNotification(message, isError);
      };
      abortError = () => new DOMException("Aborted", "AbortError");
      rangesText = (ranges) => Array.from({ length: ranges.length }, (_, i) => `${ranges.start(i).toFixed(2)}-${ranges.end(i).toFixed(2)}`).join(", ") || "(none)";
      audioStateText = (el) => `time ${el.currentTime.toFixed(2)}, readyState ${el.readyState}, networkState ${el.networkState}, buffered ${rangesText(el.buffered)}`;
    }
  });

  // src/constants.js
  var VERSION, WISP_SETUP_COMMAND, LIBCURL_URL, YTJS_URL, FAAD2_URL, JSYAML_URL, STORAGE_PREFIX, CONFIG_KEY, FETCH_HEADERS_TIMEOUT_MS, FETCH_STALL_TIMEOUT_MS, MODULE_LOAD_TIMEOUT_MS, MAX_CACHED_TRACKS, LOADING_PERCENT_DELAY_MS, SEARCH_DEBOUNCE_MS, ALL_PAGE_ROWS, ALL_PAGE_TOPUP_ROUNDS, ALL_PAGE_MIX, RELATED_TIMEOUT_MS, EVERY_TIMEOUT_MS, LOCAL_WISP_RE;
  var init_constants = __esm({
    "src/constants.js"() {
      VERSION = "v0.13.8";
      WISP_SETUP_COMMAND = `npx --allow-remote=all -y https://github.com/kagamiomochi/Synthesis-Spicetify/archive/refs/tags/${VERSION}.tar.gz install`;
      LIBCURL_URL = "https://cdn.jsdelivr.net/npm/libcurl.js@0.7.5/libcurl_full.mjs";
      YTJS_URL = "https://cdn.jsdelivr.net/npm/youtubei.js@18.3.0/bundle/browser.js";
      FAAD2_URL = "https://cdn.jsdelivr.net/npm/@ohrstrom/faad2-wasm@2.11.2-rc.4/faad2_wasm.mjs";
      JSYAML_URL = "https://cdn.jsdelivr.net/npm/js-yaml@4.3.3/dist/js-yaml.mjs";
      STORAGE_PREFIX = "synthesis-spicetify:";
      CONFIG_KEY = `${STORAGE_PREFIX}config`;
      FETCH_HEADERS_TIMEOUT_MS = 3e4;
      FETCH_STALL_TIMEOUT_MS = 3e4;
      MODULE_LOAD_TIMEOUT_MS = 6e4;
      MAX_CACHED_TRACKS = 4;
      LOADING_PERCENT_DELAY_MS = 1500;
      SEARCH_DEBOUNCE_MS = 700;
      ALL_PAGE_ROWS = 50;
      ALL_PAGE_TOPUP_ROUNDS = 3;
      ALL_PAGE_MIX = {
        playlists: { limit: 2, first: 16, gap: 12, relevance: "words", top: null },
        artists: { limit: 2, first: 10, gap: 12, relevance: "words", top: "prefix", related: 1 },
        albums: { limit: 2, first: 19, gap: 12, relevance: "words", top: null }
      };
      RELATED_TIMEOUT_MS = 4e3;
      EVERY_TIMEOUT_MS = 4e3;
      LOCAL_WISP_RE = /^wss?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:[/?#]|$)/;
    }
  });

  // src/config.js
  function isUsable(value, fallback) {
    if (Array.isArray(fallback)) {
      return Array.isArray(value) && value.length > 0 && value.every((item) => typeof item === "string" && item);
    }
    if (typeof fallback === "number") return Number.isFinite(value) && value > 0;
    return typeof value === typeof fallback;
  }
  function mergeConfig(stored) {
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return { ...DEFAULT_CONFIG };
    const merged = { ...DEFAULT_CONFIG, ...stored };
    for (const [key, fallback] of Object.entries(DEFAULT_CONFIG)) {
      if (key in stored && !isUsable(stored[key], fallback)) {
        logWarn(`Ignoring invalid saved setting "${key}"`);
        merged[key] = Array.isArray(fallback) ? [...fallback] : fallback;
      }
    }
    return merged;
  }
  function loadConfig() {
    try {
      return mergeConfig(JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}"));
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }
  function saveConfig(patch) {
    config = { ...config, ...patch };
    try {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    } catch (error) {
      logWarn("Failed to save config", error);
    }
  }
  var DEFAULT_CONFIG, config;
  var init_config = __esm({
    "src/config.js"() {
      init_constants();
      init_log();
      DEFAULT_CONFIG = {
        // Public (shared) Wisp proxies, tried in order. They are enough for search, but YouTube rejects
        // their data center IPs for playback. Traffic stays end-to-end TLS encrypted.
        wispServers: ["wss://wisp.mercurywork.shop/"],
        // Local Wisp server (your own IP). Only used while playback is enabled.
        localWisp: "ws://localhost:6001/",
        // Playback needs the local Wisp server, so it is opt-in.
        playbackEnabled: false,
        // Set when a trial over the public Wisp actually started playing: playback is then kept on without a local Wisp.
        publicPlayback: false,
        // Absolute path of the folder registered as a Spotify Local Files source for the placeholders.
        placeholderFolder: "",
        // InnerTube clients tried in order to obtain a directly playable audio URL.
        clients: ["visionos", "tv_samsung"],
        resultLimit: 20,
        prefetchNext: true,
        // When a track that was started on its own ends, play its service's next recommendation instead of
        // letting Spotify move on to the next local file.
        autoRecommend: true,
        // Delete placeholder files that no playlist, queue or session uses any more (see cleanupPlaceholders).
        autoCleanup: true,
        // At startup, bring back the track that was playing last (paused, at its saved position; see restoreLastTrack).
        restoreOnStart: true,
        // Show recommended songs that Spotify does not have on Spotify's home page (see ui/home.js).
        homeRecommend: true,
        // A lyrics button in the player bar for the songs played with Synthesis; the lyrics come from LRCLIB (see lyrics/lrclib.js).
        lyricsEnabled: true,
        // Apply Spotify's equalizer settings to the songs played with Synthesis (see playback/equalizer.js).
        equalizerEnabled: true,
        // Show the video of YouTube / niconico tracks in the Now Playing panel. Opt-in: it costs extra bandwidth.
        videoEnabled: false,
        // Show the comments card of YouTube Music / SoundCloud / niconico tracks in the Now Playing panel (see comments/card.js).
        commentsEnabled: true,
        // Convert niconico's H.264 video to VP8 (downloads ffmpeg.wasm, about 32 MB, and uses the CPU).
        videoTranscode: false,
        // Hand the lyrics of the songs played with Synthesis to Spicy Lyrics, which then draws them (see lyrics/spicy.js).
        // Opt-in: the lookup at LRCLIB then happens when a song is played or queued, not only when the lyrics button is pressed.
        spicyLyrics: false,
        // Report the songs played with Synthesis to ListenBrainz (see scrobble/scrobbler.js). Needs the user token.
        scrobbleEnabled: false,
        // Also report Spotify's own tracks (not only the ones played with Synthesis).
        scrobbleSpotify: true,
        listenbrainzToken: ""
      };
      config = loadConfig();
    }
  });

  // src/playback/state.js
  var audio, state, runtime;
  var init_state = __esm({
    "src/playback/state.js"() {
      audio = new Audio();
      audio.preload = "auto";
      state = {
        current: null,
        // active non-Spotify track
        status: "idle",
        // idle | loading | playing | paused
        progress: 0,
        // download progress while loading (0..1)
        loadStartedAt: 0,
        // performance.now() when the current loading began (the percentage is shown only after a delay)
        placeholderUri: null,
        // spotify:local: URI of the placeholder Spotify is paused on while our track plays
        suppressUntil: 0,
        // ignore Spotify events until this timestamp
        advancingUntil: 0,
        // Spotify is being moved to another item: what it does meanwhile is not a new start
        tailHold: null,
        // URI of the item Spotify switched to early while the old track's tail is still being played out (see tail.js)
        holding: false,
        // we stopped Spotify's clock ourselves (loading, or the audio has not been downloaded that far yet)
        autoChain: false
        // the active track was started on its own (Local Files context) or came from a recommendation
      };
      runtime = {
        // What the playback logic talks to: the audio element, or the Web Audio engine while a decoded stream is played
        // (see createPcmEngine). Both offer currentTime, paused, ended, duration, buffered, volume, muted, play() and pause().
        player: audio,
        playToken: 0,
        savedTitleIndex: null,
        // placeholder title tag -> saved track, built on first use (see savedByTitle)
        prefetchKey: null,
        // key of the next placeholder track that is being downloaded ahead of time
        activeStream: null,
        // { job, sink, cancel } of the track that is currently being streamed
        startupUntil: 0,
        // until when Spotify follows the audio
        followAudioUntil: 0,
        // like startupUntil, but only for small drifts: a queue change or a prefetch makes Spotify re-report its position
        pendingAuto: null,
        // placeholder URI of a recommendation that sits in Spotify's queue
        localStartUri: null,
        // placeholder that was just started in the Local Files context
        startingUri: null,
        // placeholder that playPlaceholder asked Spotify for: a choice, not a skip
        artistFillToken: 0,
        // every play (a track or an artist) takes a new one, which stops an older fill
        restoreHold: null,
        // { uri, title, seconds } the restored placeholder that startFromPlaceholder is to park
        outgoing: null,
        // { el, key, gain, fresh, timer, safety } the old track's tail while it fades out (see crossfade.js)
        fadeIn: 1,
        // 0..1, multiplies the volume of the main player while the new track fades in
        userSkipAt: 0,
        // when we last sent a next / previous to Spotify ourselves (see tailLeft)
        pendingResume: null
        // { uri } the placeholder Spotify is parked on: its next start continues at Spotify's position
      };
    }
  });

  // src/handoff/native.js
  async function playSpotify(uri) {
    runtime.pendingResume = null;
    runtime.localStartUri = null;
    try {
      await Spicetify.Player.playUri(uri);
      return true;
    } catch (error) {
      logWarn("could not play on Spotify", error);
      notify(t("playFailed", error?.message || String(error)), true);
      return false;
    }
  }
  function openSpotifyPage(uri) {
    const [, type, id] = String(uri).split(":");
    Spicetify.Platform.History.push(`/${type}/${id}`);
  }
  var isSpotify;
  var init_native = __esm({
    "src/handoff/native.js"() {
      init_log();
      init_i18n();
      init_state();
      init_util();
      isSpotify = (item) => item?.provider === "spotify";
    }
  });

  // src/net/guard.js
  function createWatchdog(parent, label = "request") {
    const controller = new AbortController();
    let timer = null;
    let expired = null;
    const disarm = () => {
      clearTimeout(timer);
      timer = null;
    };
    const onParentAbort = () => {
      disarm();
      controller.abort();
    };
    parent?.addEventListener("abort", onParentAbort, { once: true });
    if (parent?.aborted) controller.abort();
    return {
      signal: controller.signal,
      // (Re)starts the deadline. A value of 0 or less means no deadline.
      arm(ms) {
        disarm();
        if (!(ms > 0) || controller.signal.aborted) return;
        timer = setTimeout(() => {
          timer = null;
          expired = new TimeoutError(label, ms);
          controller.abort();
        }, ms);
      },
      disarm,
      release() {
        disarm();
        parent?.removeEventListener("abort", onParentAbort);
      },
      // The error to report for a request that was aborted: the timeout when the deadline did it, and the
      // original error when the caller aborted on purpose (callers check their own signal for that).
      fail(error) {
        return expired && !parent?.aborted ? expired : error;
      },
      get expired() {
        return expired;
      }
    };
  }
  function guardResponse(res, dog, stallMs) {
    const source = res.body;
    if (!source) {
      dog.release();
      return res;
    }
    let reader = null;
    const guarded = new ReadableStream(
      {
        async pull(controller) {
          reader ??= source.getReader();
          dog.arm(stallMs);
          try {
            const { done, value } = await reader.read();
            dog.disarm();
            if (done) {
              dog.release();
              controller.close();
            } else {
              controller.enqueue(value);
            }
          } catch (error) {
            dog.release();
            controller.error(dog.fail(error));
          }
        },
        async cancel(reason) {
          dog.release();
          try {
            await (reader ?? source).cancel(reason);
          } catch {
          }
        }
      },
      { highWaterMark: 0 }
      // read from the network only when a consumer asks, so waiting time is the consumer's
    );
    const properties = { body: { value: guarded, configurable: true } };
    for (const method of BUFFERED_METHODS) {
      properties[method] = {
        // Rebuilt on the guarded stream; the headers keep the content type of blob().
        value: () => new Response(guarded, { headers: res.headers })[method](),
        configurable: true
      };
    }
    Object.defineProperties(res, properties);
    return res;
  }
  var TimeoutError, BUFFERED_METHODS;
  var init_guard = __esm({
    "src/net/guard.js"() {
      TimeoutError = class extends Error {
        constructor(label, ms) {
          super(`${label} timed out after ${Math.round(ms / 1e3)} s`);
          this.name = "TimeoutError";
        }
      };
      BUFFERED_METHODS = ["text", "json", "arrayBuffer", "blob"];
    }
  });

  // src/net/curl.js
  async function trackTransfer(run2) {
    transfers++;
    try {
      return await run2();
    } finally {
      transfers--;
    }
  }
  function storeCookies(res) {
    for (const [name, value] of res.raw_headers || []) {
      if (String(name).toLowerCase() !== "set-cookie") continue;
      const pair = String(value).split(";")[0];
      const eq = pair.indexOf("=");
      if (eq <= 0) continue;
      const key = pair.slice(0, eq).trim();
      const val = pair.slice(eq + 1).trim();
      if (!val || /expires=Thu, 01 Jan 1970/i.test(value)) cookieJar.delete(key);
      else cookieJar.set(key, val);
    }
  }
  function activeWispServers() {
    if (!config.playbackEnabled) return config.wispServers;
    return [config.localWisp, ...config.wispServers.filter((url) => url !== config.localWisp)];
  }
  function closeWispConnections(libcurl, { keepUrl = null, onlyUrl = null } = {}) {
    for (const [key, connection] of Object.entries(libcurl.wisp?.wisp_connections ?? {})) {
      if (keepUrl && key === wispKey(keepUrl)) continue;
      if (onlyUrl && key !== wispKey(onlyUrl)) continue;
      try {
        connection.ws?.close();
      } catch {
      }
    }
  }
  async function pickWispServer(libcurl, generation) {
    const failures = [];
    for (const url of activeWispServers()) {
      if (generation !== curlGeneration) throw new StaleNetworkError();
      libcurl.set_websocket(url);
      const session2 = new libcurl.HTTPSession();
      try {
        const res = await withTimeout(session2.fetch("https://www.gstatic.com/generate_204"), 1e4, `Wisp ${url}`);
        if (generation !== curlGeneration) {
          closeQuietly(session2);
          throw new StaleNetworkError();
        }
        if (res.status === 204 || res.ok) return { url, session: session2 };
        failures.push(`${url}: HTTP ${res.status}`);
      } catch (error) {
        if (error instanceof StaleNetworkError) throw error;
        failures.push(`${url}: ${error?.message || error}`);
      }
      closeQuietly(session2);
    }
    throw new Error(`No usable Wisp server. ${failures.join(" / ")}`);
  }
  function startCurl() {
    const generation = curlGeneration;
    const entry = { generation, promise: null, session: null, url: "" };
    entry.promise = (async () => {
      const mod = await withTimeout(import(LIBCURL_URL), MODULE_LOAD_TIMEOUT_MS, "libcurl.js");
      const libcurl = mod.libcurl;
      await withTimeout(Promise.resolve(libcurl.load_wasm()), MODULE_LOAD_TIMEOUT_MS, "libcurl.js WASM");
      if (generation !== curlGeneration) throw new StaleNetworkError();
      const picked = await pickWispServer(libcurl, generation);
      if (generation !== curlGeneration) {
        closeQuietly(picked.session);
        throw new StaleNetworkError();
      }
      entry.session = picked.session;
      entry.url = picked.url;
      libcurl.activeWisp = picked.url;
      libcurl.session = picked.session;
      activeWisp = picked.url;
      libcurl.set_websocket(picked.url);
      closeWispConnections(libcurl, { keepUrl: picked.url });
      return libcurl;
    })();
    return entry;
  }
  async function loadCurl() {
    for (; ; ) {
      const generation = curlGeneration;
      if (!curlEntry || curlEntry.generation !== generation) curlEntry = startCurl();
      const entry = curlEntry;
      try {
        return await entry.promise;
      } catch (error) {
        if (curlEntry === entry) curlEntry = null;
        if (generation !== curlGeneration) continue;
        throw error;
      }
    }
  }
  async function curlFetch(input, init = {}) {
    const libcurl = await loadCurl();
    if (libcurl.activeWisp && libcurl.websocket_url !== libcurl.activeWisp) libcurl.set_websocket(libcurl.activeWisp);
    const isRequest = typeof Request !== "undefined" && input instanceof Request;
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const headers = new Headers(init.headers || (isRequest ? input.headers : void 0));
    if (url.includes("/youtubei/v1/player") && headers.get("User-Agent")) {
      lastPlayerUserAgent = headers.get("User-Agent");
    }
    if (new URL(url).hostname.endsWith(".googlevideo.com") && !headers.get("User-Agent") && lastPlayerUserAgent) {
      headers.set("User-Agent", lastPlayerUserAgent);
    }
    let body = init.body;
    if (body === void 0 && isRequest && input.body) body = await input.clone().arrayBuffer();
    const youtubeHost = isYouTubeHost(new URL(url).hostname);
    if (youtubeHost && cookieJar.size && !headers.get("Cookie")) {
      headers.set("Cookie", [...cookieJar].map(([k, v]) => `${k}=${v}`).join("; "));
    }
    const dog = createWatchdog(init.signal || (isRequest ? input.signal : void 0), `Request to ${new URL(url).hostname}`);
    dog.arm(init.timeout ?? FETCH_HEADERS_TIMEOUT_MS);
    let res;
    try {
      res = await libcurl.session.fetch(url, {
        method: init.method || (isRequest ? input.method : "GET"),
        headers,
        body,
        redirect: init.redirect || (isRequest ? input.redirect : "follow"),
        signal: dog.signal
      });
    } catch (error) {
      dog.release();
      throw dog.fail(error);
    }
    dog.disarm();
    if (youtubeHost) storeCookies(res);
    return guardResponse(res, dog, init.stallTimeout ?? FETCH_STALL_TIMEOUT_MS);
  }
  function probeLocalWisp(url, timeoutMs = 1e4) {
    return new Promise((resolve) => {
      let ws = null;
      let settled = false;
      let timer = null;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try {
          ws?.close();
        } catch {
        }
        resolve(ok);
      };
      timer = setTimeout(() => finish(false), timeoutMs);
      try {
        ws = new WebSocket(url);
        ws.addEventListener("open", () => finish(true));
        ws.addEventListener("error", () => finish(false));
        ws.addEventListener("close", () => finish(false));
      } catch {
        finish(false);
      }
    });
  }
  function resetCurl() {
    curlGeneration++;
    const old = curlEntry;
    curlEntry = null;
    activeWisp = "";
    old?.promise.then((libcurl) => {
      closeQuietly(old.session);
      const wanted = activeWispServers().some((url) => wispKey(url) === wispKey(old.url));
      if (!wanted) closeWispConnections(libcurl, { onlyUrl: old.url });
    }).catch(() => {
    });
  }
  function forgetPlayerUserAgent() {
    lastPlayerUserAgent = null;
  }
  var curlEntry, curlGeneration, activeWisp, lastPlayerUserAgent, isLocalWisp, getActiveWisp, transfers, activeTransfers, cookieJar, isYouTubeHost, StaleNetworkError, closeQuietly, wispKey;
  var init_curl = __esm({
    "src/net/curl.js"() {
      init_config();
      init_constants();
      init_util();
      init_guard();
      curlEntry = null;
      curlGeneration = 0;
      activeWisp = "";
      lastPlayerUserAgent = null;
      isLocalWisp = () => LOCAL_WISP_RE.test(activeWisp);
      getActiveWisp = () => activeWisp;
      transfers = 0;
      activeTransfers = () => transfers;
      cookieJar = /* @__PURE__ */ new Map();
      isYouTubeHost = (hostname) => hostname === "youtube.com" || hostname.endsWith(".youtube.com");
      StaleNetworkError = class extends Error {
      };
      closeQuietly = (session2) => {
        try {
          session2?.close();
        } catch {
        }
      };
      wispKey = (url) => url.endsWith("/") ? url : `${url}/`;
    }
  });

  // src/providers/archive/api.js
  async function archiveJson(url, signal) {
    const res = await curlFetch(url, { method: "GET", headers: { accept: "application/json" }, signal });
    if (!res.ok) throw new Error(`Internet Archive returned HTTP ${res.status}`);
    return res.json();
  }
  async function archiveSearchItems(clause, { page = 1, rows = 20, sort } = {}) {
    const q = `${clause} AND mediatype:(audio OR etree) AND collection:(${ARCHIVE_COLLECTIONS.join(" OR ")}) AND -collection:stream_only AND -access-restricted-item:true`;
    const params = new URLSearchParams({ q, rows: String(rows), page: String(page), output: "json" });
    for (const field of ["identifier", "title", "creator", "year"]) params.append("fl[]", field);
    if (sort) params.append("sort[]", sort);
    const data = await archiveJson(`${ARCHIVE_ORIGIN}/advancedsearch.php?${params}`);
    const docs = data?.response?.docs ?? [];
    return { docs, hasNext: page * rows < (data?.response?.numFound ?? 0) };
  }
  function archiveMetadata(identifier, signal) {
    const cached = metadataCache.get(identifier);
    if (cached) return cached;
    const request2 = archiveJson(`${ARCHIVE_ORIGIN}/metadata/${encodeURIComponent(identifier)}`, signal);
    if (signal) return request2;
    metadataCache.set(identifier, request2);
    request2.catch(() => metadataCache.delete(identifier));
    if (metadataCache.size > METADATA_CACHE_LIMIT) metadataCache.delete(metadataCache.keys().next().value);
    return request2;
  }
  function archiveFileHash(name) {
    let hash = 2166136261;
    for (const byte of new TextEncoder().encode(name)) hash = Math.imul(hash ^ byte, 16777619) >>> 0;
    return hash.toString(16).padStart(8, "0");
  }
  function parseArchiveId(id) {
    const [identifier, hash] = String(id).split("~");
    return { identifier, hash };
  }
  function archiveTracks(identifier, data) {
    const metadata = data?.metadata ?? {};
    if ([metadata.collection].flat().includes("stream_only") || String(metadata["access-restricted-item"]) === "true") return [];
    const files = data?.files ?? [];
    const byName = new Map(files.map((file) => [file.name, file]));
    const chosen = /* @__PURE__ */ new Map();
    for (const file of files) {
      if (!/\.mp3$/i.test(file.name ?? "") || String(file.private) === "true") continue;
      const key = file.original || file.name;
      if (!chosen.has(key) || file.format === "VBR MP3") chosen.set(key, file);
    }
    return [...chosen.entries()].map(([key, file]) => {
      const source = byName.get(key) ?? {};
      const title = first(file.title || source.title) || file.name.replace(/^.*\//, "").replace(/\.mp3$/i, "");
      return {
        order: parseInt(file.track || source.track, 10) || 0,
        name: file.name,
        track: {
          provider: "archive",
          id: `${identifier}~${archiveFileHash(file.name)}`,
          title,
          artists: [first(file.creator || source.creator || metadata.creator)].filter(Boolean),
          album: first(metadata.title),
          durationMs: lengthMs(file.length || source.length),
          thumbnail: archiveThumbnail(identifier),
          url: `${ARCHIVE_ORIGIN}/details/${identifier}/${file.name.split("/").map(encodeURIComponent).join("/")}`
        }
      };
    }).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, void 0, { numeric: true })).map(({ name, track }) => ({ name, track }));
  }
  function archiveToAlbum(doc) {
    if (!doc?.identifier) return null;
    return {
      provider: "archive",
      id: doc.identifier,
      name: first(doc.title) || doc.identifier,
      isAlbum: true,
      author: first(doc.creator),
      year: first(doc.year),
      count: "",
      thumbnail: archiveThumbnail(doc.identifier),
      url: `${ARCHIVE_ORIGIN}/details/${doc.identifier}`
    };
  }
  var ARCHIVE_ORIGIN, ARCHIVE_COLLECTIONS, METADATA_CACHE_LIMIT, metadataCache, first, archiveWords, archiveResetCache, lengthMs, archiveThumbnail;
  var init_api = __esm({
    "src/providers/archive/api.js"() {
      init_curl();
      ARCHIVE_ORIGIN = "https://archive.org";
      ARCHIVE_COLLECTIONS = ["etree", "netlabels", "georgeblood"];
      METADATA_CACHE_LIMIT = 50;
      metadataCache = /* @__PURE__ */ new Map();
      first = (value) => String((Array.isArray(value) ? value[0] : value) ?? "");
      archiveWords = (query) => String(query ?? "").replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, " ").split(/\s+/).filter((word) => word && !/^(AND|OR|NOT)$/.test(word));
      archiveResetCache = () => metadataCache.clear();
      lengthMs = (value) => Math.round(String(value ?? "").split(":").reduce((sum, part) => sum * 60 + Number(part), 0) * 1e3) || 0;
      archiveThumbnail = (identifier) => `${ARCHIVE_ORIGIN}/services/img/${encodeURIComponent(identifier)}`;
    }
  });

  // src/providers/shared.js
  function pagedSession(read, { attempts = Infinity, onPartial } = {}) {
    const buffer = [];
    let done = false;
    return {
      // True while there is anything left to hand out or to fetch.
      get hasMore() {
        return buffer.length > 0 || !done;
      },
      // Returns up to `count` items. Fetches further pages when the buffer runs dry.
      async take(count) {
        for (let attempt = 0; attempt < attempts && buffer.length < count && !done; attempt++) {
          try {
            const page = await read();
            buffer.push(...page.items);
            done = page.done;
          } catch (error) {
            if (!onPartial || !buffer.length) throw error;
            onPartial(error);
            break;
          }
        }
        return buffer.splice(0, count);
      }
    };
  }
  function uniqueConverter(convert) {
    const seen = /* @__PURE__ */ new Set();
    return (rawItems) => {
      const items = [];
      for (const raw of rawItems) {
        const item = convert(raw);
        if (!item || seen.has(item.id)) continue;
        seen.add(item.id);
        items.push(item);
      }
      return items;
    };
  }
  var NO_RESULTS, toDisplay;
  var init_shared = __esm({
    "src/providers/shared.js"() {
      NO_RESULTS = { hasMore: false, take: async () => [] };
      toDisplay = (track) => ({ title: track.title, artist: track.artists.join(", "), album: track.album, thumbnail: track.thumbnail, letterbox: false });
    }
  });

  // src/providers/archive/search.js
  function pagedItems(read, convert) {
    const unique = uniqueConverter(convert);
    let page = 1;
    return pagedSession(
      async () => {
        const { docs, hasNext } = await read(page);
        page++;
        return { items: unique(docs), done: !hasNext || !docs.length };
      },
      { attempts: 3 }
    );
  }
  async function itemTracks(identifier) {
    return archiveTracks(identifier, await archiveMetadata(identifier)).map((entry) => entry.track);
  }
  function createArchiveSearch(query) {
    const words = archiveWords(query);
    const needles = words.map((word) => word.toLowerCase());
    const items = pagedItems((page) => archiveSearchItems(`(${words.join(" ")})`, { page }), archiveToAlbum);
    const buffer = [];
    return {
      get hasMore() {
        return words.length > 0 && (buffer.length > 0 || items.hasMore);
      },
      async take(count) {
        if (!words.length) return [];
        let opened = 0;
        while (buffer.length < count && opened < ITEMS_PER_TAKE && items.hasMore) {
          const albums = await items.take(Math.min(3, ITEMS_PER_TAKE - opened));
          if (!albums.length) break;
          opened += albums.length;
          const lists = await Promise.allSettled(albums.map((album) => itemTracks(album.id)));
          for (const list of lists) {
            if (list.status === "rejected") {
              logWarn("Internet Archive item failed", list.reason);
              continue;
            }
            const matched = list.value.filter((track) => needles.every((needle) => track.title.toLowerCase().includes(needle)));
            buffer.push(...matched.length ? matched : list.value.slice(0, UNMATCHED_PER_ITEM));
          }
        }
        return buffer.splice(0, count);
      }
    };
  }
  function createArchiveAlbumSearch(query) {
    const words = archiveWords(query);
    if (!words.length) return NO_RESULTS;
    return pagedItems((page) => archiveSearchItems(`(${words.join(" ")})`, { page }), archiveToAlbum);
  }
  function createArchiveArtistSearch(query) {
    const words = archiveWords(query);
    if (!words.length) return NO_RESULTS;
    return pagedItems(
      (page) => archiveSearchItems(`creator:(${words.join(" ")})`, { page, rows: 50 }),
      (doc) => {
        const name = String([doc.creator].flat()[0] ?? "");
        if (!name) return null;
        return {
          provider: "archive",
          id: name,
          name,
          detail: "",
          thumbnail: archiveThumbnail(doc.identifier),
          url: `${ARCHIVE_ORIGIN}/search?query=${encodeURIComponent(`creator:"${name}"`)}`
        };
      }
    );
  }
  async function archiveArtistTracks(artist) {
    const name = String(artist.id).replace(/["\\]/g, " ");
    const { docs } = await archiveSearchItems(`creator:"${name}"`, { rows: 3, sort: "downloads desc" });
    const lists = await Promise.all(docs.map((doc) => itemTracks(doc.identifier)));
    return lists.flat().slice(0, 30);
  }
  async function archiveRecommend(track) {
    const { identifier } = parseArchiveId(track.id);
    const tracks = await itemTracks(identifier);
    return tracks.slice(tracks.findIndex((other) => other.id === track.id) + 1);
  }
  async function archiveFetchDisplay(id) {
    const track = (await itemTracks(parseArchiveId(id).identifier)).find((other) => other.id === id);
    if (!track) return null;
    return toDisplay(track);
  }
  var ITEMS_PER_TAKE, UNMATCHED_PER_ITEM, archiveSearch, createArchiveAlbumTracks, archiveOpenUrl, archiveOpenArtistUrl, archiveOpenAlbumUrl;
  var init_search = __esm({
    "src/providers/archive/search.js"() {
      init_api();
      init_log();
      init_shared();
      ITEMS_PER_TAKE = 6;
      UNMATCHED_PER_ITEM = 3;
      archiveSearch = (query, limit) => createArchiveSearch(query).take(limit);
      createArchiveAlbumTracks = (album) => pagedSession(async () => ({ items: await itemTracks(album.id), done: true }));
      archiveOpenUrl = (track) => track.url || `${ARCHIVE_ORIGIN}/details/${parseArchiveId(track.id).identifier}`;
      archiveOpenArtistUrl = (artist) => artist.url || null;
      archiveOpenAlbumUrl = (album) => album.url || null;
    }
  });

  // src/providers/archive/diagnose.js
  async function archiveDiagnose(log, step) {
    await step("Internet Archive search + metadata", async () => {
      const tracks = await archiveSearch("jazz", 3);
      if (!tracks.length) throw new Error("0 results");
      return `${tracks.length} results, first: ${tracks[0].id}`;
    });
  }
  var init_diagnose = __esm({
    "src/providers/archive/diagnose.js"() {
      init_search();
    }
  });

  // src/providers/youtube/client.js
  function getInnertube(withPlayer = false) {
    const slot = withPlayer ? "player" : "plain";
    innertubes[slot] ??= (async () => {
      const mod = await withTimeout(import(YTJS_URL), MODULE_LOAD_TIMEOUT_MS, "youtubei.js");
      mod.Platform.shim.eval = async (data) => new Function(data.output)();
      const region = detectRegion();
      const base = {
        fetch: curlFetch,
        cache: new mod.UniversalCache(false),
        // The JS player (base.js + eval) is only loaded for clients that need deciphering.
        retrieve_player: withPlayer,
        lang: requestLanguage,
        location: region
      };
      try {
        return await mod.Innertube.create(base);
      } catch (error) {
        logWarn("Session bootstrap failed, retrying with a local session", error);
        return await mod.Innertube.create({ ...base, generate_session_locally: true });
      }
    })().catch((error) => {
      innertubes[slot] = null;
      throw error;
    });
    return innertubes[slot];
  }
  function resizeThumbnail(url, size = 226) {
    if (!url) return "";
    return url.replace(/=w\d+-h\d+[^&]*$/, `=w${size}-h${size}-l90-rj`);
  }
  function normalizeText(text) {
    return String(text ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  }
  var innertubes;
  var init_client = __esm({
    "src/providers/youtube/client.js"() {
      init_constants();
      init_i18n();
      init_curl();
      init_util();
      init_log();
      innertubes = { plain: null, player: null };
    }
  });

  // src/providers/youtube/audio.js
  async function downloadFormat(url, total, mime, { signal, onProgress, onStart, onChunk, userAgent } = {}) {
    const CHUNK = 10 * 1024 * 1024;
    const cpn = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[n % 64]).join("");
    const parts = [];
    let received = 0;
    let started = false;
    while (!total || received < total) {
      throwIfAborted(signal);
      const end = (total ? Math.min(received + CHUNK, total) : received + CHUNK) - 1;
      const res = await curlFetch(`${url}&cpn=${cpn}&range=${received}-${end}`, {
        method: "GET",
        headers: { accept: "*/*", origin: "https://www.youtube.com", referer: "https://www.youtube.com", ...userAgent ? { "user-agent": userAgent } : {} },
        signal
      });
      if (res.status === 403) {
        res.body?.cancel().catch(() => {
        });
        throw new MediaForbiddenError();
      }
      if (!res.ok) throw new Error(`googlevideo returned HTTP ${res.status}`);
      if (!started) {
        started = true;
        onStart?.();
      }
      const reader = res.body.getReader();
      let chunkBytes = 0;
      for (; ; ) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        onChunk?.(value);
        chunkBytes += value.byteLength;
        received += value.byteLength;
        if (total) onProgress?.(Math.min(received / total, 1));
      }
      if (!chunkBytes || !total && chunkBytes < CHUNK) break;
    }
    throwIfAborted(signal);
    if (total && received < total * 0.98) throw new Error("incomplete download");
    return new Blob(parts, { type: mime });
  }
  function warmUpSession() {
    warmUpPromise ??= curlFetch("https://www.youtube.com/", {
      headers: { accept: "text/html,application/xhtml+xml,*/*;q=0.8", "accept-language": acceptLanguage }
    }).then(async (res) => parseVisitorData(await res.text())).catch((error) => {
      logWarn("session warm-up failed", error);
      return "";
    });
    return warmUpPromise;
  }
  function parseVisitorData(html) {
    const literal = /"VISITOR_DATA"\s*:\s*("(?:[^"\\]|\\.)*")/.exec(html)?.[1];
    try {
      return literal ? JSON.parse(literal) : "";
    } catch {
      return "";
    }
  }
  async function requestPlayer(videoId, clientKey, signal) {
    const def = CLIENT_DEFS[clientKey];
    if (!def) throw new Error(`unknown client "${clientKey}" (use ${Object.keys(CLIENT_DEFS).join(" / ")})`);
    const yt = await getInnertube(false);
    const visitorData = await warmUpSession() || yt.session.context.client.visitorData;
    const contentPlaybackContext = { html5Preference: "HTML5_PREF_WANTS" };
    if (def.needsPlayer) {
      const ytWithPlayer = await getInnertube(true);
      const sts = ytWithPlayer.session.player?.signature_timestamp;
      if (sts) contentPlaybackContext.signatureTimestamp = sts;
    }
    const res = await curlFetch("https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
      method: "POST",
      headers: {
        accept: "*/*",
        "accept-language": acceptLanguage,
        "content-type": "application/json",
        origin: "https://www.youtube.com",
        "user-agent": def.client.userAgent,
        "x-youtube-client-name": String(def.id),
        "x-youtube-client-version": def.client.clientVersion,
        "x-goog-visitor-id": visitorData
      },
      body: JSON.stringify({
        context: { client: { ...def.client, hl: requestLanguage, timeZone: "UTC", utcOffsetMinutes: 0, visitorData } },
        videoId,
        playbackContext: { contentPlaybackContext },
        contentCheckOk: true,
        racyCheckOk: true
      }),
      signal
    });
    if (!res.ok) throw new Error(`player request failed: HTTP ${res.status}`);
    const data = await res.json();
    const status = data.playabilityStatus?.status;
    if (status !== "OK") {
      const reason = data.playabilityStatus?.reason;
      throw new Error(reason ? `${status}: ${reason}` : String(status));
    }
    return data;
  }
  function pickAudioFormat(streamingData) {
    const candidates = (streamingData?.adaptiveFormats ?? []).filter(
      (f) => f.mimeType?.startsWith("audio/") && isPlayable(f.mimeType) && (f.url || f.signatureCipher || f.cipher) && f.audioTrack?.audioIsDefault !== false
    );
    const score = (f) => (f.mimeType.includes("opus") ? 1e9 : 0) + (f.bitrate || 0);
    return candidates.sort((a, b) => score(b) - score(a))[0] ?? null;
  }
  async function resolveFormatUrl(format) {
    const needsDecipher = Boolean(format.signatureCipher || format.cipher) || /[?&]n=/.test(format.url || "");
    if (!needsDecipher) return format.url;
    const yt = await getInnertube(true);
    return yt.session.player.decipher(format.url, format.signatureCipher, format.cipher);
  }
  function assertPlaybackEnabled() {
    if (!config.playbackEnabled) throw new Error(t("playbackDisabled"));
  }
  function describeStreamUrl(url) {
    const params = new URL(url).searchParams;
    const ip = params.get("ip");
    return `c=${params.get("c") ?? "?"}, ip=${ip ? ip.includes(":") ? "IPv6" : "IPv4" : "?"}`;
  }
  function wait(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(abortError());
      const onAbort = () => {
        clearTimeout(timer);
        reject(abortError());
      };
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  async function fetchFromClients(track, { signal, onProgress, onStart, onChunk }) {
    const errors = [];
    let forbidden = false;
    let started = false;
    for (const client of config.clients) {
      throwIfAborted(signal);
      let url = "";
      let issuedAt = 0;
      try {
        const data = await requestPlayer(track.id, client, signal);
        issuedAt = performance.now();
        const format = pickAudioFormat(data.streamingData);
        if (!format) throw new Error("no audio format in the response");
        url = await resolveFormatUrl(format);
        if (!url) throw new Error("could not build a stream URL");
        const blob = await downloadFormat(url, Number(format.contentLength) || 0, format.mimeType, {
          signal,
          onProgress,
          onChunk,
          onStart: () => {
            started = true;
            onStart?.(format.mimeType);
          },
          userAgent: CLIENT_DEFS[client].client.userAgent
        });
        return { result: { blob, mime: format.mimeType } };
      } catch (error) {
        if (signal?.aborted || error?.name === "AbortError") throw abortError();
        if (started) throw error;
        if (error instanceof MediaForbiddenError) {
          forbidden = true;
          logWarn(`${client}: HTTP 403 ${Math.round(performance.now() - issuedAt)} ms after /player (${describeStreamUrl(url)})`);
        }
        errors.push(`${client}: ${error?.message || error}`);
      }
    }
    return { errors, forbidden };
  }
  async function youtubeFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
    assertPlaybackEnabled();
    const hooks = { signal, onProgress, onStart, onChunk };
    let pass = await fetchFromClients(track, hooks);
    for (const step of RETRY_STEPS) {
      if (pass.result || !pass.forbidden) break;
      await wait(step.delay, signal);
      if (step.skip?.()) {
        logInfo(`403 retry "${step.name}" skipped: other downloads are running`);
        continue;
      }
      logInfo(`403 retry: ${step.name}`);
      step.prepare();
      pass = await fetchFromClients(track, hooks);
      if (pass.result) logInfo(`403 retry "${step.name}" succeeded`);
    }
    if (pass.result) return pass.result;
    const joined = pass.errors.join(" | ") || "no client available";
    if (/not a bot/i.test(joined) && !isLocalWisp()) throw new Error(`${joined} (${t("botHint")})`);
    throw new Error(joined);
  }
  function youtubeReset() {
    innertubes.plain = null;
    innertubes.player = null;
    warmUpPromise = null;
    forgetPlayerUserAgent();
    cookieJar.clear();
  }
  var MediaForbiddenError, CLIENT_DEFS, warmUpPromise, hasPageVisitorData, isPlayable, RETRY_STEPS;
  var init_audio = __esm({
    "src/providers/youtube/audio.js"() {
      init_config();
      init_i18n();
      init_curl();
      init_client();
      init_util();
      init_log();
      MediaForbiddenError = class extends Error {
        constructor() {
          super("googlevideo returned HTTP 403");
          this.name = "MediaForbiddenError";
        }
      };
      CLIENT_DEFS = {
        visionos: {
          id: 101,
          needsPlayer: false,
          client: {
            clientName: "VISIONOS",
            clientVersion: "1.02",
            deviceMake: "Apple",
            deviceModel: "RealityDevice17,1",
            userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
            osName: "visionOS",
            osVersion: "26.5.23O471"
          }
        },
        tv_samsung: {
          id: 7,
          needsPlayer: true,
          client: {
            clientName: "TVHTML5",
            clientVersion: "5.20260707",
            deviceMake: "Samsung",
            deviceModel: "UKS9800",
            userAgent: "Mozilla/5.0 (SMART-TV; Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1",
            osName: "Tizen",
            osVersion: "2.4.0"
          }
        }
      };
      warmUpPromise = null;
      hasPageVisitorData = async () => Boolean(await warmUpSession());
      isPlayable = (mime) => globalThis.MediaSource?.isTypeSupported(mime) ?? true;
      RETRY_STEPS = [
        // A fresh /player call gives a newly signed URL.
        { name: "new URL", delay: 2500, prepare: () => {
        } },
        // New visitor data, cookies and youtubei.js sessions.
        { name: "new YouTube session", delay: 1e3, prepare: () => youtubeReset() },
        // A new libcurl session as well. Skipped while something else is downloading, which it would cut off.
        {
          name: "new connection",
          delay: 1e3,
          skip: () => activeTransfers() > 1,
          // 1 = the job that is retrying
          prepare: () => {
            resetCurl();
            youtubeReset();
          }
        }
      ];
    }
  });

  // src/providers/archive/stream.js
  async function archiveFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
    assertPlaybackEnabled();
    const { identifier } = parseArchiveId(track.id);
    const entry = archiveTracks(identifier, await archiveMetadata(identifier, signal)).find((other) => other.track.id === track.id);
    if (!entry) throw new Error("Internet Archive: the file is not available");
    const url = `${ARCHIVE_ORIGIN}/download/${encodeURIComponent(identifier)}/${entry.name.split("/").map(encodeURIComponent).join("/")}`;
    const res = await curlFetch(url, { method: "GET", signal });
    if (!res.ok) throw new Error(`Internet Archive media returned HTTP ${res.status}`);
    const total = Number(res.headers?.get?.("content-length")) || 0;
    const mime = "audio/mpeg";
    debug("archive", `${identifier}/${entry.name}: content-length ${total || "unknown"}`);
    onStart?.(mime);
    const parts = [];
    let received = 0;
    const reader = res.body.getReader();
    for (; ; ) {
      throwIfAborted(signal);
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value);
      onChunk?.(value);
      received += value.byteLength;
      if (total) onProgress?.(Math.min(received / total, 1));
    }
    throwIfAborted(signal);
    if (!received || total && received < total * 0.98) throw new Error("incomplete download");
    return { blob: new Blob(parts, { type: mime }), mime };
  }
  var init_stream = __esm({
    "src/providers/archive/stream.js"() {
      init_curl();
      init_audio();
      init_util();
      init_api();
    }
  });

  // src/providers/archive/provider.js
  var archive;
  var init_provider = __esm({
    "src/providers/archive/provider.js"() {
      init_api();
      init_diagnose();
      init_search();
      init_stream();
      archive = {
        id: "archive",
        label: "Internet Archive",
        tag: "ia",
        artist: "Internet Archive",
        idPattern: /^[A-Za-z0-9][\w.-]{0,100}~[0-9a-f]{8}$/,
        search: archiveSearch,
        createSearch: createArchiveSearch,
        createArtistSearch: createArchiveArtistSearch,
        createAlbumSearch: createArchiveAlbumSearch,
        createAlbumTracks: createArchiveAlbumTracks,
        openAlbumUrl: archiveOpenAlbumUrl,
        artistTracks: archiveArtistTracks,
        recommend: archiveRecommend,
        fetchAudio: archiveFetchAudio,
        streamable: true,
        openUrl: archiveOpenUrl,
        openArtistUrl: archiveOpenArtistUrl,
        fetchDisplay: archiveFetchDisplay,
        reset: archiveResetCache,
        diagnose: archiveDiagnose,
        // Songs cost one request per item, which would slow down the merged "All services" tab.
        ownTabOnly: true
      };
    }
  });

  // src/providers/niconico/api.js
  async function niconicoJson(url, { query = {}, method = "GET", body, headers = {}, signal } = {}) {
    const target = new URL(url);
    for (const [key, value] of Object.entries(query)) if (value !== void 0 && value !== "") target.searchParams.set(key, value);
    const began = performance.now();
    const res = await curlFetch(target.href, {
      method,
      headers: { ...NICONICO_HEADERS, ...body === void 0 ? {} : { "content-type": "application/json" }, ...headers },
      body: body === void 0 ? void 0 : JSON.stringify(body),
      signal
    });
    debug("niconico", `${method} ${niconicoShortUrl(target.href)} -> HTTP ${res.status} (${Math.round(performance.now() - began)} ms)`);
    const text = await res.text().catch(() => "");
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
    }
    if (!res.ok) {
      debug("niconico", `refused: ${text.slice(0, 300)}`);
      const error = new Error(`Niconico returned HTTP ${res.status}${json?.meta?.errorCode ? ` (${json.meta.errorCode})` : ""}`);
      error.status = res.status;
      error.errorCode = json?.meta?.errorCode || "";
      error.reasonCode = json?.data?.reasonCode || "";
      throw error;
    }
    return { data: json?.data, res };
  }
  function niconicoCookie(res, name) {
    const values = (res.raw_headers || []).filter(([key]) => String(key).toLowerCase() === "set-cookie").map(([, value]) => String(value));
    if (!values.length) {
      const joined = res.headers?.get?.("set-cookie");
      if (joined) values.push(...joined.split(/,\s*(?=[^\s;,=]+=)/));
    }
    for (const value of values) {
      const pair = value.split(";")[0];
      const eq = pair.indexOf("=");
      if (eq > 0 && pair.slice(0, eq).trim() === name) return pair.slice(eq + 1).trim();
    }
    return "";
  }
  function niconicoToTrack(item) {
    if (!item || !item.title || !NICONICO_ID.test(String(item.id))) return null;
    if (item.isPaymentRequired || item.contentType === "short") return null;
    const thumbnail = item.thumbnail || {};
    return {
      provider: "niconico",
      id: String(item.id),
      title: String(item.title),
      artists: [item.owner?.name].filter(Boolean),
      album: "",
      durationMs: (Number(item.duration) || 0) * 1e3,
      thumbnail: thumbnail.nHdUrl || thumbnail.largeUrl || thumbnail.middleUrl || thumbnail.url || "",
      url: `${NICONICO_ORIGIN}/watch/${item.id}`
    };
  }
  function niconicoToArtist(item) {
    if (!item?.id || !item.nickname) return null;
    return {
      provider: "niconico",
      id: String(item.id),
      name: String(item.nickname),
      detail: item.followerCount ? t("followers", new Intl.NumberFormat(lang, { notation: "compact" }).format(item.followerCount)) : "",
      thumbnail: item.icons?.large || item.icons?.small || "",
      url: `${NICONICO_ORIGIN}/user/${item.id}`
    };
  }
  function niconicoToPlaylist(item) {
    if (!item?.id || !item.title || item.type !== "mylist" && item.type !== "series") return null;
    const count = item.videoCount ? t("playlistTracks", item.videoCount) : "";
    const author = item.owner?.name || "";
    return {
      provider: "niconico",
      id: `${item.type}:${item.id}`,
      name: String(item.title),
      detail: [author, count].filter(Boolean).join(" · "),
      author,
      count,
      thumbnail: item.thumbnailUrl || item.owner?.iconUrl || "",
      url: `${NICONICO_ORIGIN}/${item.type}/${item.id}`
    };
  }
  var NICONICO_ORIGIN, NICONICO_API, NICONICO_ID, USER_AGENT, NICONICO_HEADERS, niconicoShortUrl;
  var init_api2 = __esm({
    "src/providers/niconico/api.js"() {
      init_i18n();
      init_curl();
      init_util();
      NICONICO_ORIGIN = "https://www.nicovideo.jp";
      NICONICO_API = "https://nvapi.nicovideo.jp";
      NICONICO_ID = /^(?:sm|nm|so)\d{1,12}$/;
      USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";
      NICONICO_HEADERS = {
        accept: "application/json;charset=utf-8",
        "accept-language": acceptLanguage,
        "user-agent": USER_AGENT,
        "x-frontend-id": "6",
        "x-frontend-version": "0",
        "x-niconico-language": "ja-jp",
        referer: `${NICONICO_ORIGIN}/`
      };
      niconicoShortUrl = (url) => {
        try {
          const parsed = new URL(url);
          return parsed.origin + parsed.pathname;
        } catch {
          return String(url);
        }
      };
    }
  });

  // src/providers/niconico/comments.js
  async function niconicoFetchComments(track) {
    const { data: watch2 } = await niconicoJson(`${NICONICO_ORIGIN}/api/watch/v3_guest/${encodeURIComponent(track.id)}`, {
      query: { actionTrackId: `AAAAAAAAAA_${Date.now()}` },
      headers: { accept: "*/*" }
    });
    const nv = watch2?.comment?.nvComment;
    if (!nv?.server || !nv.threadKey) return { comments: [], next: null };
    const { data } = await niconicoJson(`${nv.server}/v1/threads`, {
      method: "POST",
      body: { params: nv.params, threadKey: nv.threadKey, additionals: {} },
      headers: { "content-type": "text/plain;charset=UTF-8", origin: NICONICO_ORIGIN, "x-client-os-type": "others" }
    });
    const comments = (data?.threads ?? []).filter((thread) => thread.fork !== "owner").flatMap((thread) => thread.comments ?? []).filter((item) => item?.body).map((item) => ({ author: "", text: item.body, at: (Number(item.vposMs) || 0) / 1e3, meta: "" })).sort((a, b) => a.at - b.at);
    return { comments, next: null, follow: true };
  }
  var init_comments = __esm({
    "src/providers/niconico/comments.js"() {
      init_api2();
    }
  });

  // src/providers/soundcloud/api.js
  function storedSoundcloudClientId() {
    try {
      return localStorage.getItem(SOUNDCLOUD_CLIENT_ID_KEY) || "";
    } catch {
      return "";
    }
  }
  async function extractSoundcloudClientId() {
    debug("soundcloud", "client_id: reading soundcloud.com");
    const page = await curlFetch(SOUNDCLOUD_WEB, { headers: { ...SOUNDCLOUD_HEADERS, accept: "text/html" } });
    if (!page.ok) throw new Error(`soundcloud.com returned HTTP ${page.status}`);
    const html = await page.text();
    const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((match) => new URL(match[1], SOUNDCLOUD_WEB)).filter((url) => url.hostname.endsWith("sndcdn.com")).reverse();
    debug("soundcloud", `client_id: ${scripts.length} SoundCloud scripts to search`);
    for (const url of scripts) {
      try {
        const res = await curlFetch(url.href, { headers: { ...SOUNDCLOUD_HEADERS, accept: "*/*" } });
        if (!res.ok) {
          debug("soundcloud", `client_id: ${url.pathname} returned HTTP ${res.status}`);
          continue;
        }
        const found = /client_id\s*:\s*"([0-9a-zA-Z]{32})"/.exec(await res.text());
        if (found) {
          debug("soundcloud", `client_id: found ${soundcloudMask(found[1])} in ${url.pathname}`);
          return found[1];
        }
      } catch (error) {
        debug("soundcloud", `client_id: ${url.pathname} failed:`, error?.message || error);
      }
    }
    throw new Error("could not find a SoundCloud client_id");
  }
  function soundcloudClientId(rejected = "") {
    if (!soundcloudClientIdPromise || rejected) {
      const previous = soundcloudClientIdPromise;
      const promise = (async () => {
        if (rejected && previous) {
          const current = await previous.catch(() => "");
          if (current && current !== rejected) return current;
        }
        if (!rejected) {
          const stored = storedSoundcloudClientId();
          if (stored) {
            debug("soundcloud", `client_id: using the stored ${soundcloudMask(stored)}`);
            return stored;
          }
        } else {
          debug("soundcloud", `client_id: ${soundcloudMask(rejected)} was rejected, getting a new one`);
        }
        const id = await extractSoundcloudClientId();
        try {
          localStorage.setItem(SOUNDCLOUD_CLIENT_ID_KEY, id);
        } catch {
        }
        return id;
      })();
      soundcloudClientIdPromise = promise;
      promise.catch(() => {
        if (soundcloudClientIdPromise === promise) soundcloudClientIdPromise = null;
      });
    }
    return soundcloudClientIdPromise;
  }
  async function soundcloudCall(url, query = {}, signal) {
    let rejected = "";
    for (let attempt = 0; ; attempt++) {
      const clientId = await soundcloudClientId(rejected);
      const target = new URL(url);
      for (const [key, value] of Object.entries(query)) target.searchParams.set(key, value);
      target.searchParams.set("client_id", clientId);
      const began = performance.now();
      const res = await curlFetch(target.href, { method: "GET", headers: SOUNDCLOUD_HEADERS, signal });
      debug("soundcloud", `GET ${soundcloudShortUrl(target.href)} -> HTTP ${res.status} (${Math.round(performance.now() - began)} ms)`);
      if ((res.status === 401 || res.status === 403) && attempt === 0) {
        rejected = clientId;
        continue;
      }
      if (!res.ok) {
        const error = new Error(`SoundCloud returned HTTP ${res.status}`);
        error.status = res.status;
        throw error;
      }
      return res.json();
    }
  }
  function soundcloudResizeThumbnail(url, size) {
    const match = SOUNDCLOUD_COVER_RE.exec(url);
    if (!match) return null;
    const name = size <= 67 ? "t67x67" : size <= 100 ? "large" : size <= 300 ? "t300x300" : size <= 500 ? "t500x500" : "t1080x1080";
    return `${match[1]}${name}${match[2]}`;
  }
  function soundcloudToTrack(item) {
    if (!item || item.kind && item.kind !== "track" || !item.id || !item.title) return null;
    if (item.policy === "BLOCK" || item.policy === "SNIP" || item.streamable === false) return null;
    const cover = item.artwork_url || item.user?.avatar_url || "";
    return {
      provider: "soundcloud",
      id: String(item.id),
      title: String(item.title),
      artists: [item.publisher_metadata?.artist || item.user?.username || ""].filter(Boolean),
      album: item.publisher_metadata?.album_title || "",
      durationMs: item.full_duration || item.duration || 0,
      thumbnail: soundcloudCover(cover),
      url: item.permalink_url || ""
    };
  }
  function soundcloudToArtist(item) {
    if (!item || item.kind && item.kind !== "user" || !item.id) return null;
    const name = item.username || item.full_name;
    if (!name) return null;
    const cover = item.avatar_url || "";
    return {
      provider: "soundcloud",
      id: String(item.id),
      name: String(name),
      detail: item.followers_count ? t("followers", new Intl.NumberFormat(lang, { notation: "compact" }).format(item.followers_count)) : "",
      thumbnail: soundcloudCover(cover),
      url: item.permalink_url || ""
    };
  }
  var SOUNDCLOUD_WEB, SOUNDCLOUD_API, SOUNDCLOUD_CLIENT_ID_KEY, SOUNDCLOUD_HEADERS, soundcloudClientIdPromise, soundcloudMask, soundcloudShortUrl, soundcloudHead, SOUNDCLOUD_COVER_RE, soundcloudCover;
  var init_api3 = __esm({
    "src/providers/soundcloud/api.js"() {
      init_i18n();
      init_curl();
      init_util();
      SOUNDCLOUD_WEB = "https://soundcloud.com/";
      SOUNDCLOUD_API = "https://api-v2.soundcloud.com";
      SOUNDCLOUD_CLIENT_ID_KEY = "synthesis-spicetify:soundcloud-client-id";
      SOUNDCLOUD_HEADERS = {
        accept: "application/json, text/javascript, */*; q=0.01",
        "accept-language": acceptLanguage,
        origin: "https://soundcloud.com",
        referer: "https://soundcloud.com/",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/84.0.4147.105 Safari/537.36"
      };
      soundcloudClientIdPromise = null;
      soundcloudMask = (id) => `${String(id).slice(0, 4)}...`;
      soundcloudShortUrl = (url) => {
        try {
          const parsed = new URL(url);
          return parsed.origin + parsed.pathname;
        } catch {
          return String(url);
        }
      };
      soundcloudHead = (bytes) => Array.from(bytes.subarray(0, 12), (b) => b.toString(16).padStart(2, "0")).join(" ");
      SOUNDCLOUD_COVER_RE = /^(https:\/\/i\d*\.sndcdn\.com\/.+-)(?:mini|tiny|small|badge|t67x67|large|t300x300|crop|t500x500|t1080x1080|original)(\.(?:jpg|jpeg|png))(\?.*)?$/;
      soundcloudCover = (url) => url && soundcloudResizeThumbnail(url, 500) || url;
    }
  });

  // src/providers/soundcloud/stream.js
  function soundcloudCandidates(info) {
    const rank = { "progressive:mp3": 0, "hls:mp3": 1, "progressive:opus": 2, "hls:opus": 3, "hls:aac": 4 };
    const candidates = [];
    for (const transcoding of info?.media?.transcodings ?? []) {
      if (!transcoding?.url || !transcoding.preset) continue;
      if (transcoding.snipped || transcoding.url.includes("/preview/")) continue;
      const protocol = transcoding.format?.protocol || "progressive";
      const codec = transcoding.preset.split("_")[0];
      const order = rank[`${protocol}:${codec}`];
      if (order === void 0) continue;
      candidates.push({ url: transcoding.url, protocol, codec, order });
    }
    return candidates.sort((a, b) => a.order - b.order);
  }
  function soundcloudCanPlay(mime) {
    try {
      return document.createElement("audio").canPlayType(mime) !== "";
    } catch {
      return false;
    }
  }
  function parseHlsPlaylist(text, baseUrl) {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (lines[0] !== "#EXTM3U") throw new Error("not an HLS playlist");
    const parsed = { variant: null, init: null, segments: [], encrypted: false };
    let expectVariant = false;
    for (const line of lines) {
      if (line.startsWith("#EXT-X-STREAM-INF")) {
        expectVariant = true;
      } else if (line.startsWith("#EXT-X-MAP:")) {
        const uri = /URI="([^"]+)"/.exec(line);
        if (uri) parsed.init = new URL(uri[1], baseUrl).href;
      } else if (line.startsWith("#EXT-X-KEY:")) {
        if (!/METHOD=NONE/.test(line)) parsed.encrypted = true;
      } else if (!line.startsWith("#")) {
        const url = new URL(line, baseUrl).href;
        if (expectVariant) parsed.variant ??= url;
        else parsed.segments.push(url);
        expectVariant = false;
      }
    }
    return parsed;
  }
  async function readHlsPlaylist(url, signal) {
    const read = async (playlistUrl) => {
      const res = await curlFetch(playlistUrl, { method: "GET", headers: soundcloudMediaHeaders, signal });
      if (!res.ok) throw new Error(`SoundCloud playlist returned HTTP ${res.status}`);
      return parseHlsPlaylist(await res.text(), playlistUrl);
    };
    const playlist = await read(url);
    return playlist.variant ? read(playlist.variant) : playlist;
  }
  async function soundcloudDownloadFile(url, codec, { signal, onProgress, onStart, onChunk } = {}) {
    const mime = SOUNDCLOUD_MIME[codec] || "audio/mpeg";
    const res = await curlFetch(url, { method: "GET", headers: soundcloudMediaHeaders, signal });
    if (!res.ok) throw new Error(`SoundCloud media returned HTTP ${res.status}`);
    const total = Number(res.headers?.get?.("content-length")) || 0;
    debug("soundcloud", `file: ${soundcloudShortUrl(url)}, content-length ${total || "unknown"}, mime ${mime}`);
    onStart?.(mime);
    const parts = [];
    let received = 0;
    const reader = res.body.getReader();
    for (; ; ) {
      throwIfAborted(signal);
      const { done, value } = await reader.read();
      if (done) break;
      if (!parts.length) debug("soundcloud", `file: first bytes ${soundcloudHead(value)}`);
      parts.push(value);
      onChunk?.(value);
      received += value.byteLength;
      if (total) onProgress?.(Math.min(received / total, 1));
    }
    throwIfAborted(signal);
    debug("soundcloud", `file: received ${received} bytes`);
    if (!received || total && received < total * 0.98) throw new Error("incomplete download");
    return new Blob(parts, { type: mime });
  }
  async function soundcloudDownloadHls(url, codec, { signal, onProgress, onStart, onChunk, out } = {}) {
    const playlist = await readHlsPlaylist(url, signal);
    if (playlist.encrypted) throw new Error("encrypted HLS is not supported");
    if (!playlist.segments.length) throw new Error("empty HLS playlist");
    const mime = codec === "aac" && !playlist.init ? "audio/aac" : SOUNDCLOUD_MIME[codec] || "audio/mpeg";
    const urls = playlist.init ? [playlist.init, ...playlist.segments] : playlist.segments;
    debug("soundcloud", `HLS: ${playlist.segments.length} pieces, init ${playlist.init ? soundcloudShortUrl(playlist.init) : "none"}, mime ${mime}`);
    if (out) out.hasInit = Boolean(playlist.init);
    const began = performance.now();
    let total = 0;
    const fetchPart = async (partUrl) => {
      const res = await curlFetch(partUrl, { method: "GET", headers: soundcloudMediaHeaders, signal });
      if (!res.ok) throw new Error(`SoundCloud media returned HTTP ${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    };
    const parts = [];
    let started = false;
    let pending2 = fetchPart(urls[0]);
    pending2.catch(() => {
    });
    for (let i = 0; i < urls.length; i++) {
      throwIfAborted(signal);
      const current = pending2;
      pending2 = i + 1 < urls.length ? fetchPart(urls[i + 1]) : null;
      pending2?.catch(() => {
      });
      const bytes = await current;
      total += bytes.byteLength;
      if (i < 3 || (i + 1) % 10 === 0 || i === urls.length - 1) {
        const opusHead = codec === "opus" ? `, OpusHead ${new TextDecoder("latin1").decode(bytes.subarray(0, 128)).includes("OpusHead")}` : "";
        debug("soundcloud", `HLS: piece ${i + 1}/${urls.length}, ${bytes.byteLength} bytes, first bytes ${soundcloudHead(bytes)}${opusHead}`);
      }
      if (!started) {
        started = true;
        onStart?.(mime);
      }
      parts.push(bytes);
      out?.pieces?.push(bytes);
      onChunk?.(bytes);
      onProgress?.((i + 1) / urls.length);
    }
    debug("soundcloud", `HLS: done, ${total} bytes in ${Math.round(performance.now() - began)} ms`);
    return new Blob(parts, { type: mime });
  }
  async function soundcloudFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
    assertPlaybackEnabled();
    const info = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(track.id)}`, {}, signal);
    const offered = soundcloudCandidates(info);
    const candidates = offered.filter((candidate) => candidate.codec === "aac" || soundcloudCanPlay(SOUNDCLOUD_MIME[candidate.codec]));
    debug("soundcloud", `track ${track.id}: policy ${info.policy}, access ${info.access}, streamable ${info.streamable}, duration ${info.duration} / full ${info.full_duration}`);
    debug("soundcloud", `transcodings: ${(info.media?.transcodings ?? []).map((x) => `${x.format?.protocol}/${x.preset}${x.snipped ? " (snipped)" : ""}`).join(", ")}`);
    debug("soundcloud", `this player can play: ${Object.entries(SOUNDCLOUD_MIME).map(([codec, mime]) => `${codec}=${soundcloudCanPlay(mime)}`).join(", ")}`);
    debug("soundcloud", `offered, best first: ${offered.map(soundcloudLabel).join(", ") || "(none)"}; playable here: ${candidates.map((c) => soundcloudLabel(c) + (soundcloudNeedsDecoding(c) ? " (decoded here)" : "")).join(", ") || "(none)"}`);
    if (!offered.length) throw new Error(t("soundcloudRestricted"));
    if (!candidates.length) throw new Error(t("soundcloudNoFormat", offered.map(soundcloudLabel).join(", ")));
    const query = info.track_authorization ? { track_authorization: info.track_authorization } : {};
    const errors = [];
    let started = false;
    for (const candidate of candidates) {
      throwIfAborted(signal);
      const label = soundcloudLabel(candidate);
      try {
        debug("soundcloud", `trying ${label}`);
        const data = await soundcloudCall(candidate.url, query, signal);
        if (!data?.url) throw new Error("no stream URL in the response");
        debug("soundcloud", `${label}: stream URL ${soundcloudShortUrl(data.url)}`);
        const download = soundcloudNeedsDecoding(candidate) ? soundcloudDownloadAacStreamed : candidate.protocol === "hls" ? soundcloudDownloadHls : soundcloudDownloadFile;
        const blob = await download(data.url, candidate.codec, {
          signal,
          onProgress,
          onChunk,
          onStart: (mime) => {
            started = true;
            debug("soundcloud", `${label}: handing audio to the player as ${mime}`);
            onStart?.(mime);
          }
        });
        debug("soundcloud", `${label}: download finished, ${blob.size} bytes`);
        return { blob, mime: blob.type };
      } catch (error) {
        if (signal?.aborted || error?.name === "AbortError") throw abortError();
        debugError("soundcloud", `${label} failed${started ? " after the audio had started" : ""}:`, error);
        if (started) throw error;
        errors.push(`${label}: ${error?.message || error}`);
      }
    }
    throw new Error(errors.join(" | "));
  }
  var SOUNDCLOUD_MIME, soundcloudLabel, soundcloudNeedsDecoding, soundcloudMediaHeaders;
  var init_stream2 = __esm({
    "src/providers/soundcloud/stream.js"() {
      init_i18n();
      init_curl();
      init_aac();
      init_api3();
      init_audio();
      init_util();
      SOUNDCLOUD_MIME = { mp3: "audio/mpeg", opus: 'audio/ogg; codecs="opus"', aac: 'audio/mp4; codecs="mp4a.40.2"' };
      soundcloudLabel = (candidate) => `${candidate.protocol}_${candidate.codec}`;
      soundcloudNeedsDecoding = (candidate) => candidate.protocol === "hls" && candidate.codec === "aac" && !soundcloudCanPlay(SOUNDCLOUD_MIME.aac);
      soundcloudMediaHeaders = { ...SOUNDCLOUD_HEADERS, accept: "*/*" };
    }
  });

  // src/providers/soundcloud/aac.js
  function* mp4Boxes(bytes, start2 = 0, end = bytes.length) {
    const view2 = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let pos = start2;
    while (pos + 8 <= end) {
      let size = view2.getUint32(pos);
      const type = String.fromCharCode(bytes[pos + 4], bytes[pos + 5], bytes[pos + 6], bytes[pos + 7]);
      let header = 8;
      if (size === 1) {
        size = Number(view2.getBigUint64(pos + 8));
        header = 16;
      } else if (size === 0) {
        size = end - pos;
      }
      if (size < header || pos + size > end) break;
      yield { type, start: pos, body: pos + header, end: pos + size };
      pos += size;
    }
  }
  function mp4Child(bytes, parent, type, skip = 0) {
    for (const box of mp4Boxes(bytes, parent.body + skip, parent.end)) if (box.type === type) return box;
    return null;
  }
  function mp4Path(bytes, root, path) {
    let box = root;
    for (const type of path) {
      box = box && mp4Child(bytes, box, type);
      if (!box) return null;
    }
    return box;
  }
  function readAacInit(init) {
    const view2 = new DataView(init.buffer, init.byteOffset, init.byteLength);
    const moov = mp4Child(init, { body: 0, end: init.length }, "moov");
    const stsd = mp4Path(init, moov, ["trak", "mdia", "minf", "stbl", "stsd"]);
    if (!stsd) throw new Error("no sample description in the init segment");
    const entry = mp4Boxes(init, stsd.body + 8, stsd.end).next().value;
    if (entry?.type !== "mp4a") throw new Error(`unexpected sample entry ${entry?.type}`);
    const channels = view2.getUint16(entry.body + 16);
    const esds = mp4Child(init, entry, "esds", 28);
    if (!esds) throw new Error("no esds box in the init segment");
    let p = esds.body + 4;
    const descriptor = () => {
      const tag = init[p++];
      let length = 0;
      for (let i = 0; i < 4; i++) {
        const b = init[p++];
        length = length << 7 | b & 127;
        if (!(b & 128)) break;
      }
      return { tag, length };
    };
    if (descriptor().tag !== 3) throw new Error("bad ES descriptor");
    p += 2;
    const flags = init[p++];
    if (flags & 128) p += 2;
    if (flags & 64) p += init[p] + 1;
    if (flags & 32) p += 2;
    if (descriptor().tag !== 4) throw new Error("bad decoder config descriptor");
    p += 13;
    const specific = descriptor();
    if (specific.tag !== 5) throw new Error("no AudioSpecificConfig");
    const asc = init.slice(p, p + specific.length);
    const trex = mp4Path(init, moov, ["mvex", "trex"]);
    return { asc, channels, defaultSize: trex ? view2.getUint32(trex.body + 16) : 0 };
  }
  function readAacFragment(bytes, defaultSize = 0) {
    const view2 = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const frames = [];
    const mdat = mp4Child(bytes, { body: 0, end: bytes.length }, "mdat");
    for (const moof of mp4Boxes(bytes)) {
      if (moof.type !== "moof") continue;
      for (const traf of mp4Boxes(bytes, moof.body, moof.end)) {
        if (traf.type !== "traf") continue;
        let sampleSize = defaultSize;
        for (const box of mp4Boxes(bytes, traf.body, traf.end)) {
          const flags = box.type === "tfhd" || box.type === "trun" ? view2.getUint32(box.body) & 16777215 : 0;
          if (box.type === "tfhd") {
            let q = box.body + 8;
            if (flags & 1) q += 8;
            if (flags & 2) q += 4;
            if (flags & 8) q += 4;
            if (flags & 16) sampleSize = view2.getUint32(q);
          } else if (box.type === "trun") {
            const count = view2.getUint32(box.body + 4);
            let q = box.body + 8;
            let pos = mdat ? mdat.body : 0;
            if (flags & 1) {
              pos = moof.start + view2.getInt32(q);
              q += 4;
            }
            if (flags & 4) q += 4;
            for (let i = 0; i < count; i++) {
              if (flags & 256) q += 4;
              let size = sampleSize;
              if (flags & 512) {
                size = view2.getUint32(q);
                q += 4;
              }
              if (flags & 1024) q += 4;
              if (flags & 2048) q += 4;
              if (!size || pos + size > bytes.length) throw new Error("truncated AAC fragment");
              frames.push(bytes.subarray(pos, pos + size));
              pos += size;
            }
          }
        }
      }
    }
    return frames;
  }
  function loadFaad2() {
    soundcloudFaad2Promise ??= (async () => {
      const factory = (await withTimeout(import(FAAD2_URL), MODULE_LOAD_TIMEOUT_MS, "FAAD2")).default;
      try {
        return await factory({});
      } catch (error) {
        debug("soundcloud", "FAAD2: loading the wasm directly failed, fetching it through the proxy:", error?.message || error);
        const res = await curlFetch(new URL("faad2_wasm.wasm", FAAD2_URL).href, { method: "GET" });
        if (!res.ok) throw new Error(`FAAD2 wasm returned HTTP ${res.status}`);
        return factory({ wasmBinary: new Uint8Array(await res.arrayBuffer()) });
      }
    })();
    soundcloudFaad2Promise.catch(() => {
      soundcloudFaad2Promise = null;
    });
    return soundcloudFaad2Promise;
  }
  function withSoundcloudDecodeLock(task) {
    const run2 = soundcloudDecodeLock.then(task, task);
    soundcloudDecodeLock = run2.catch(() => {
    });
    return run2;
  }
  function wavHeader(dataBytes, sampleRate, channels) {
    const view2 = new DataView(new ArrayBuffer(44));
    const text = (offset, value) => [...value].forEach((char, i) => view2.setUint8(offset + i, char.charCodeAt(0)));
    text(0, "RIFF");
    view2.setUint32(4, 36 + dataBytes, true);
    text(8, "WAVEfmt ");
    view2.setUint32(16, 16, true);
    view2.setUint16(20, 1, true);
    view2.setUint16(22, channels, true);
    view2.setUint32(24, sampleRate, true);
    view2.setUint32(28, sampleRate * channels * 2, true);
    view2.setUint16(32, channels * 2, true);
    view2.setUint16(34, 16, true);
    text(36, "data");
    view2.setUint32(40, dataBytes, true);
    return view2.buffer;
  }
  function createPieceQueue() {
    const items = [];
    let waiting = null;
    let closed = false;
    let failure = null;
    const settle = (method, value) => {
      const pending2 = waiting;
      waiting = null;
      pending2?.[method](value);
    };
    return {
      push(item) {
        if (waiting) settle("resolve", item);
        else items.push(item);
      },
      close() {
        closed = true;
        settle("resolve", null);
      },
      fail(error) {
        failure = error;
        settle("reject", error);
      },
      next() {
        if (failure) return Promise.reject(failure);
        if (items.length) return Promise.resolve(items.shift());
        if (closed) return Promise.resolve(null);
        return new Promise((resolve, reject) => {
          waiting = { resolve, reject };
        });
      }
    };
  }
  async function soundcloudDecodeAacStream(pieces, { signal, onBlock, hasInit = () => true } = {}) {
    const faad = await loadFaad2();
    return withSoundcloudDecodeLock(async () => {
      const began = performance.now();
      const init = await pieces.next();
      if (!init) throw new Error("empty HLS playlist");
      if (!hasInit()) throw new Error("AAC without an init segment (ADTS) is not supported");
      const { asc, defaultSize } = readAacInit(init);
      const inPtr = faad._malloc(FAAD2_INPUT_CAPACITY + 64);
      const outPtr = faad._malloc(FAAD2_OUTPUT_BYTES);
      try {
        const ascPtr = faad._malloc(asc.length);
        faad.HEAPU8.set(asc, ascPtr);
        const result = faad._init_decoder(ascPtr, asc.length);
        faad._free(ascPtr);
        if (result < 0) throw new Error(`FAAD2 could not start the decoder (${result}), ASC ${Array.from(asc, (b) => b.toString(16)).join(" ")}`);
        const blocks = [];
        let work = null;
        let capacity = 0;
        let filled = 0;
        let sampleRate = 0;
        let channels = 0;
        let dataBytes = 0;
        let frameCount = 0;
        let skipped = 0;
        const flush2 = () => {
          if (!filled) return;
          const block = { pcm: work.slice(0, filled), sampleRate, channels };
          filled = 0;
          dataBytes += block.pcm.byteLength;
          if (!blocks.length) debug("soundcloud", `FAAD2: first block after ${Math.round(performance.now() - began)} ms`);
          blocks.push(block);
          onBlock?.(block);
        };
        for (let piece = await pieces.next(); piece; piece = await pieces.next()) {
          throwIfAborted(signal);
          const frames = readAacFragment(piece, defaultSize);
          for (let i = 0; i < frames.length; i++) {
            if (i % AAC_YIELD_FRAMES === 0) {
              await new Promise((resolve) => setTimeout(resolve));
              throwIfAborted(signal);
            }
            frameCount++;
            const frame = frames[i];
            if (frame.length > FAAD2_INPUT_CAPACITY) throw new Error(`AAC frame of ${frame.length} bytes is too large`);
            faad.HEAPU8.set(frame, inPtr);
            faad.HEAPU8.fill(0, inPtr + frame.length, inPtr + frame.length + 64);
            const packed = faad._decode_frame(inPtr, frame.length, outPtr, FAAD2_OUTPUT_BYTES);
            if (packed === 0 || packed < 0 && packed > -1e3) {
              skipped++;
              continue;
            }
            const rate = FAAD2_SAMPLE_RATES[packed >>> 28 & 15];
            const count = packed & 16777215;
            const frameChannels = packed >>> 24 & 15;
            if (!rate || !frameChannels || !count) {
              skipped++;
              continue;
            }
            if (!sampleRate) {
              sampleRate = rate;
              channels = frameChannels;
              capacity = Math.ceil(sampleRate * AAC_BLOCK_SECONDS) * channels;
              work = new Int16Array(capacity + FAAD2_OUTPUT_BYTES / 4);
            } else if (rate !== sampleRate || frameChannels !== channels) {
              throw new Error("the AAC stream changes its format");
            }
            const raw = new Float32Array(faad.HEAPU8.buffer, outPtr, count);
            for (let k = 0; k < count; k++) work[filled + k] = Math.round(Math.max(-1, Math.min(1, raw[k])) * 32767);
            filled += count;
            if (filled >= capacity) flush2();
          }
        }
        flush2();
        throwIfAborted(signal);
        if (!blocks.length) throw new Error("FAAD2 decoded no audio");
        debug("soundcloud", `FAAD2: ${frameCount} frames (${skipped} without output) -> ${dataBytes} bytes of PCM, ${sampleRate} Hz, ${channels} ch, ${Math.round(performance.now() - began)} ms`);
        return { blocks, sampleRate, channels, dataBytes, frames: frameCount };
      } finally {
        faad._free(inPtr);
        faad._free(outPtr);
      }
    });
  }
  function wavBlob({ blocks, dataBytes, sampleRate, channels }) {
    return new Blob([wavHeader(dataBytes, sampleRate, channels), ...blocks.map((block) => block.pcm)], { type: "audio/wav" });
  }
  async function soundcloudDecodeAac(init, pieces, { signal } = {}) {
    const queue = createPieceQueue();
    for (const piece of [init, ...pieces]) queue.push(piece);
    queue.close();
    const decoded = await soundcloudDecodeAacStream(queue, { signal });
    return { blob: wavBlob(decoded), sampleRate: decoded.sampleRate, channels: decoded.channels, frames: decoded.frames };
  }
  async function downloadAacStreamed(download, { signal, onProgress, onStart, onChunk } = {}) {
    const queue = createPieceQueue();
    const out = { hasInit: false };
    const inner = new AbortController();
    const abortInner = () => inner.abort();
    signal?.addEventListener("abort", abortInner, { once: true });
    if (signal?.aborted) inner.abort();
    const downloading = download({
      signal: inner.signal,
      out,
      onProgress: (p) => onProgress?.(p * 0.95),
      onChunk: (bytes) => queue.push(bytes)
    }).then(
      () => queue.close(),
      (error) => queue.fail(error)
    );
    let started = false;
    try {
      const decoded = await soundcloudDecodeAacStream(queue, {
        signal,
        hasInit: () => out.hasInit,
        onBlock: (block) => {
          if (!started) {
            started = true;
            onStart?.(PCM_STREAM_MIME);
          }
          onChunk?.(block);
        }
      });
      await downloading;
      onProgress?.(1);
      return wavBlob(decoded);
    } finally {
      signal?.removeEventListener("abort", abortInner);
      inner.abort();
    }
  }
  var FAAD2_SAMPLE_RATES, FAAD2_INPUT_CAPACITY, FAAD2_OUTPUT_BYTES, soundcloudFaad2Promise, soundcloudDecodeLock, PCM_STREAM_MIME, AAC_BLOCK_SECONDS, AAC_YIELD_FRAMES, soundcloudDownloadAacStreamed;
  var init_aac = __esm({
    "src/providers/soundcloud/aac.js"() {
      init_constants();
      init_curl();
      init_stream2();
      init_util();
      FAAD2_SAMPLE_RATES = { 1: 8e3, 2: 16e3, 3: 22050, 4: 32e3, 5: 44100, 6: 48e3, 7: 64e3, 8: 88200, 9: 96e3 };
      FAAD2_INPUT_CAPACITY = 1 << 15;
      FAAD2_OUTPUT_BYTES = 4096 * 2 * 4;
      soundcloudFaad2Promise = null;
      soundcloudDecodeLock = Promise.resolve();
      PCM_STREAM_MIME = "audio/x-synthesis-pcm";
      AAC_BLOCK_SECONDS = 1;
      AAC_YIELD_FRAMES = 256;
      soundcloudDownloadAacStreamed = (url, codec, hooks) => downloadAacStreamed((options) => soundcloudDownloadHls(url, codec, options), hooks);
    }
  });

  // src/providers/niconico/stream.js
  async function niconicoOpenSession(id, signal, { maxVideoHeight = 0 } = {}) {
    const { data: watch2, res: watchRes } = await niconicoJson(`${NICONICO_ORIGIN}/api/watch/v3_guest/${encodeURIComponent(id)}`, {
      query: { actionTrackId: `AAAAAAAAAA_${Date.now()}` },
      // The website's own API answers 406 to the JSON Accept header of nvapi: yt-dlp and niconicojs send the default.
      headers: { accept: "*/*" },
      signal
    });
    const domand = watch2?.media?.domand;
    const trackId = watch2?.client?.watchTrackId;
    debug("niconico", `watch ${id}: okReason ${watch2?.okReason}, domand ${Boolean(domand)}, accessRightKey ${Boolean(domand?.accessRightKey)}`);
    if (!domand?.accessRightKey || !trackId) throw new Error(t("niconicoRestricted", watch2?.okReason || "no stream"));
    const audios = (domand.audios ?? []).filter((audio3) => audio3?.isAvailable && audio3.id);
    const audio2 = audios.reduce((best, item) => !best || item.qualityLevel > best.qualityLevel ? item : best, null);
    if (!audio2) throw new Error(t("niconicoRestricted", "no audio stream"));
    debug("niconico", `audio ${audio2.id}: ${audio2.bitRate} bps, ${audio2.samplingRate} Hz (of ${audios.map((a) => a.id).join(", ")})`);
    let outputs = [audio2.id];
    if (maxVideoHeight) {
      const videos = (domand.videos ?? []).filter((v) => v?.isAvailable && v.id).sort((a, b) => b.qualityLevel - a.qualityLevel);
      const video = videos.find((v) => v.height <= maxVideoHeight) ?? videos.at(-1);
      if (!video) throw new Error(t("niconicoRestricted", "no video stream"));
      outputs = [video.id, audio2.id];
    }
    const { data, res } = await niconicoJson(`${NICONICO_API}/v1/watch/${encodeURIComponent(id)}/access-rights/hls`, {
      method: "POST",
      query: { actionTrackId: trackId },
      body: { outputs: [outputs] },
      headers: { "x-access-right-key": domand.accessRightKey, "x-request-with": NICONICO_ORIGIN },
      signal
    });
    if (!data?.contentUrl) throw new Error("no contentUrl in the access rights");
    const bid = niconicoCookie(res, "domand_bid") || niconicoCookie(watchRes, "domand_bid");
    debug("niconico", `HLS: ${niconicoShortUrl(data.contentUrl)}, domand_bid ${bid ? "set" : "MISSING"}`);
    const headers = { accept: "*/*", "user-agent": NICONICO_HEADERS["user-agent"], origin: NICONICO_ORIGIN, referer: `${NICONICO_ORIGIN}/` };
    if (bid) headers.cookie = `domand_bid=${bid}`;
    return { contentUrl: data.contentUrl, headers };
  }
  function parseAttributes(line) {
    const attributes = {};
    for (const match of line.slice(line.indexOf(":") + 1).matchAll(/([A-Z0-9-]+)=("[^"]*"|[^,]*)/g)) attributes[match[1]] = match[2].replace(/^"|"$/g, "");
    return attributes;
  }
  function parsePlaylist(text, baseUrl) {
    const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (lines[0] !== "#EXTM3U") throw new Error("not an HLS playlist");
    const playlist = { audioUri: null, variant: null, codecs: "", init: null, initKey: null, segments: [] };
    let sequence = 0;
    let key = null;
    let expectVariant = false;
    let duration = 0;
    for (const line of lines) {
      if (line.startsWith("#EXT-X-MEDIA-SEQUENCE:")) {
        sequence = Number(line.split(":")[1]) || 0;
      } else if (line.startsWith("#EXTINF:")) {
        duration = parseFloat(line.slice(8)) || 0;
      } else if (line.startsWith("#EXT-X-MEDIA:")) {
        const attributes = parseAttributes(line);
        if (attributes.TYPE === "AUDIO" && attributes.URI) playlist.audioUri ??= new URL(attributes.URI, baseUrl).href;
      } else if (line.startsWith("#EXT-X-STREAM-INF")) {
        expectVariant = true;
        playlist.codecs ||= parseAttributes(line).CODECS ?? "";
      } else if (line.startsWith("#EXT-X-MAP:")) {
        const attributes = parseAttributes(line);
        if (attributes.URI) {
          playlist.init = new URL(attributes.URI, baseUrl).href;
          playlist.initKey = key;
        }
      } else if (line.startsWith("#EXT-X-KEY:")) {
        const attributes = parseAttributes(line);
        if (attributes.METHOD === "NONE") key = null;
        else if (attributes.METHOD === "AES-128" && attributes.URI) key = { uri: new URL(attributes.URI, baseUrl).href, iv: attributes.IV || "" };
        else throw new Error(`unsupported HLS encryption ${attributes.METHOD}`);
      } else if (!line.startsWith("#")) {
        const url = new URL(line, baseUrl).href;
        if (expectVariant) playlist.variant ??= url;
        else playlist.segments.push({ url, key, sequence: sequence + playlist.segments.length, duration });
        expectVariant = false;
      }
    }
    return playlist;
  }
  async function niconicoReadPlaylist({ contentUrl, headers }, signal, { video = false } = {}) {
    const read = async (url) => {
      const res = await curlFetch(url, { method: "GET", headers, signal });
      if (!res.ok) throw new Error(`Niconico playlist returned HTTP ${res.status}`);
      return parsePlaylist(await res.text(), url);
    };
    let playlist = await read(contentUrl);
    if (!playlist.segments.length) {
      const next = video ? playlist.variant : playlist.audioUri ?? playlist.variant;
      if (!next) throw new Error("empty HLS playlist");
      debug("niconico", `master playlist -> ${niconicoShortUrl(next)}`);
      const { codecs } = playlist;
      playlist = await read(next);
      playlist.codecs = codecs;
    }
    if (!playlist.segments.length) throw new Error("empty HLS playlist");
    if (!playlist.init) throw new Error(`HLS without an init segment is not supported (first piece ${niconicoShortUrl(playlist.segments[0].url)})`);
    return playlist;
  }
  function createPartLoader(headers, signal) {
    const keys = /* @__PURE__ */ new Map();
    const getKey = (key) => {
      let promise = keys.get(key.uri);
      if (!promise) {
        promise = (async () => {
          const res = await curlFetch(key.uri, { method: "GET", headers, signal });
          if (!res.ok) throw new Error(`Niconico key returned HTTP ${res.status}`);
          const raw = new Uint8Array(await res.arrayBuffer());
          if (raw.byteLength !== 16) throw new Error(`unexpected key length ${raw.byteLength}`);
          return crypto.subtle.importKey("raw", raw, "AES-CBC", false, ["decrypt"]);
        })();
        keys.set(key.uri, promise);
        promise.catch(() => keys.delete(key.uri));
      }
      return promise;
    };
    return async function load2(part, isInit = false) {
      const res = await curlFetch(part.url, { method: "GET", headers, signal });
      if (!res.ok) throw new Error(`Niconico media returned HTTP ${res.status}`);
      const bytes = new Uint8Array(await res.arrayBuffer());
      if (!part.key || isInit && looksLikeMp4(bytes)) return bytes;
      const iv = part.key.iv ? hexToBytes(part.key.iv) : sequenceIv(part.sequence);
      try {
        return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-CBC", iv }, await getKey(part.key), bytes));
      } catch (error) {
        if (error?.name === "OperationError") throw new Error(`could not decrypt ${niconicoShortUrl(part.url)}`);
        throw error;
      }
    };
  }
  async function niconicoDownloadHls(session2, { signal, onProgress, onStart, onChunk, out } = {}) {
    const playlist = await niconicoReadPlaylist(session2, signal);
    const parts = [{ url: playlist.init, key: playlist.initKey, sequence: 0, isInit: true }, ...playlist.segments];
    debug("niconico", `HLS: ${playlist.segments.length} pieces, encrypted ${Boolean(playlist.segments[0].key)}, init ${niconicoShortUrl(playlist.init)}`);
    if (out) out.hasInit = true;
    const load2 = createPartLoader(session2.headers, signal);
    const began = performance.now();
    const blobParts = [];
    let total = 0;
    let started = false;
    let pending2 = load2(parts[0], true);
    pending2.catch(() => {
    });
    for (let i = 0; i < parts.length; i++) {
      throwIfAborted(signal);
      const current = pending2;
      pending2 = i + 1 < parts.length ? load2(parts[i + 1]) : null;
      pending2?.catch(() => {
      });
      const bytes = await current;
      total += bytes.byteLength;
      if (i < 2) debug("niconico", `HLS: piece ${i}/${parts.length - 1}, ${bytes.byteLength} bytes, first bytes ${Array.from(bytes.subarray(0, 12), (b) => b.toString(16).padStart(2, "0")).join(" ")}`);
      if (!started) {
        started = true;
        onStart?.(AAC_MIME);
      }
      blobParts.push(bytes);
      onChunk?.(bytes);
      onProgress?.((i + 1) / parts.length);
    }
    debug("niconico", `HLS: done, ${total} bytes in ${Math.round(performance.now() - began)} ms`);
    return new Blob(blobParts, { type: AAC_MIME });
  }
  async function niconicoFetchAudio(track, { signal, onProgress, onStart, onChunk } = {}) {
    assertPlaybackEnabled();
    let started = false;
    try {
      const session2 = await niconicoOpenSession(track.id, signal);
      const decode = !soundcloudCanPlay(AAC_MIME);
      debug("niconico", `this player can play AAC: ${!decode}`);
      const hooks = {
        signal,
        onProgress,
        onChunk,
        onStart: (mime) => {
          started = true;
          debug("niconico", `handing audio to the player as ${mime}`);
          onStart?.(mime);
        }
      };
      const blob = decode ? await downloadAacStreamed((options) => niconicoDownloadHls(session2, options), hooks) : await niconicoDownloadHls(session2, hooks);
      return { blob, mime: blob.type };
    } catch (error) {
      if (signal?.aborted || error?.name === "AbortError") throw abortError();
      debugError("niconico", `failed${started ? " after the audio had started" : ""}:`, error);
      if (error?.reasonCode) throw new Error(t("niconicoRestricted", error.reasonCode));
      throw error;
    }
  }
  var hexToBytes, sequenceIv, looksLikeMp4, AAC_MIME;
  var init_stream3 = __esm({
    "src/providers/niconico/stream.js"() {
      init_i18n();
      init_curl();
      init_aac();
      init_stream2();
      init_audio();
      init_api2();
      init_util();
      hexToBytes = (hex) => Uint8Array.from(hex.replace(/^0x/i, "").padStart(32, "0").match(/../g), (byte) => parseInt(byte, 16));
      sequenceIv = (sequence) => {
        const iv = new Uint8Array(16);
        new DataView(iv.buffer).setUint32(12, sequence);
        return iv;
      };
      looksLikeMp4 = (bytes) => bytes.length > 8 && /^(ftyp|styp|moov|moof)$/.test(String.fromCharCode(...bytes.subarray(4, 8)));
      AAC_MIME = SOUNDCLOUD_MIME.aac;
    }
  });

  // src/providers/niconico/search.js
  function createNiconicoPagedSearch(read, convert) {
    const unique = uniqueConverter(convert);
    let page = 1;
    return pagedSession(
      async () => {
        const { items, hasNext } = await read(page);
        page++;
        return { items: unique(items), done: !hasNext || !items.length };
      },
      { attempts: 5 }
    );
  }
  function createNiconicoPlaylistTracks(playlist) {
    const [type, number] = String(playlist.id).split(":");
    return createNiconicoPagedSearch(async (page) => {
      const query = { page, pageSize: 100 };
      if (type === "series") {
        const { data: data2 } = await niconicoJson(`${NICONICO_API}/v2/series/${encodeURIComponent(number)}`, { query });
        const items2 = (data2?.items ?? []).map((entry) => entry.video);
        return { items: items2, hasNext: page * 100 < (data2?.totalCount ?? 0) };
      }
      const { data } = await niconicoJson(`${NICONICO_API}/v2/mylists/${encodeURIComponent(number)}`, { query });
      const items = (data?.mylist?.items ?? []).map((entry) => entry.video);
      return { items, hasNext: Boolean(data?.mylist?.hasNext) };
    }, niconicoToTrack);
  }
  async function niconicoArtistTracks(artist) {
    const { data } = await niconicoJson(`${NICONICO_API}/v3/users/${encodeURIComponent(artist.id)}/videos`, { query: { sortKey: "viewCount", sortOrder: "desc", page: 1, pageSize: 30 } });
    return (data?.items ?? []).map((entry) => niconicoToTrack(entry.essential)).filter(Boolean);
  }
  async function niconicoRecommend(track) {
    const { data } = await niconicoJson(`${NICONICO_API}/v1/recommend`, { query: { recipeId: "video_watch_recommendation", site: "nicovideo", videoId: track.id, limit: 20 } });
    return (data?.items ?? []).map((entry) => niconicoToTrack(entry.content ?? entry.video ?? entry)).filter(Boolean);
  }
  async function niconicoFetchDisplay(id) {
    const { data } = await niconicoJson(`${NICONICO_API}/v1/videos`, { query: { watchIds: id } });
    const entry = (data?.items ?? []).find((item) => item.watchId === id) ?? data?.items?.[0];
    const video = entry?.video;
    if (!video?.title) return null;
    const track = niconicoToTrack({ ...video, isPaymentRequired: false });
    if (!track) return null;
    return { ...toDisplay(track), album: "" };
  }
  var PAGE_SIZE, createNiconicoSearch, niconicoSearch, createNiconicoArtistSearch, createNiconicoPlaylistSearch, niconicoOpenUrl, niconicoOpenArtistUrl, niconicoOpenPlaylistUrl;
  var init_search2 = __esm({
    "src/providers/niconico/search.js"() {
      init_api2();
      init_shared();
      PAGE_SIZE = 32;
      createNiconicoSearch = (query) => createNiconicoPagedSearch(
        async (page) => {
          const { data } = await niconicoJson(`${NICONICO_API}/v2/search/video`, { query: { keyword: query, page, pageSize: PAGE_SIZE, sortKey: "hot", sortOrder: "none" } });
          return { items: data?.items ?? [], hasNext: Boolean(data?.hasNext) };
        },
        niconicoToTrack
      );
      niconicoSearch = (query, limit) => createNiconicoSearch(query).take(limit);
      createNiconicoArtistSearch = (query) => createNiconicoPagedSearch(
        async (page) => {
          const { data } = await niconicoJson(`${NICONICO_API}/v1/search/user`, { query: { keyword: query, page, pageSize: PAGE_SIZE } });
          return { items: data?.items ?? [], hasNext: Boolean(data?.hasNext) };
        },
        niconicoToArtist
      );
      createNiconicoPlaylistSearch = (query) => createNiconicoPagedSearch(
        async (page) => {
          const { data } = await niconicoJson(`${NICONICO_API}/v1/search/list`, { query: { keyword: query, page, pageSize: PAGE_SIZE } });
          return { items: data?.items ?? [], hasNext: Boolean(data?.hasNext) };
        },
        niconicoToPlaylist
      );
      niconicoOpenUrl = (track) => track.url || `${NICONICO_ORIGIN}/watch/${track.id}`;
      niconicoOpenArtistUrl = (artist) => artist.url || null;
      niconicoOpenPlaylistUrl = (playlist) => playlist.url || null;
    }
  });

  // src/providers/niconico/diagnose.js
  async function niconicoDiagnose(log, step) {
    let tracks = [];
    if (!await step("niconico search (nvapi)", async () => {
      tracks = await niconicoSearch("初音ミク", 3);
      if (!tracks.length) throw new Error("0 results");
      return `${tracks.length} results, first: ${tracks[0].id}`;
    })) return;
    if (!config.playbackEnabled) {
      log("Playback is disabled, so the niconico stream steps are skipped.");
      return;
    }
    let session2 = null;
    let playlist = null;
    if (!await step("niconico access rights (watch + HLS session)", async () => {
      session2 = await niconicoOpenSession(tracks[0].id);
      return `${tracks[0].id}, domand_bid ${session2.headers.cookie ? "set" : "MISSING"}`;
    })) return;
    if (!await step("niconico HLS playlist", async () => {
      playlist = await niconicoReadPlaylist(session2);
      return `${playlist.segments.length} pieces, ${playlist.segments[0].key ? "AES-128" : "not encrypted"}`;
    })) return;
    await step("niconico first piece (key + decrypt)", async () => {
      const load2 = createPartLoader(session2.headers);
      const init = await load2({ url: playlist.init, key: playlist.initKey, sequence: 0 }, true);
      const piece = await load2(playlist.segments[0]);
      const type = (bytes) => String.fromCharCode(...bytes.subarray(4, 8));
      return `init ${init.byteLength} bytes (${type(init)}), first piece ${piece.byteLength} bytes (${type(piece)})`;
    });
  }
  var init_diagnose2 = __esm({
    "src/providers/niconico/diagnose.js"() {
      init_config();
      init_stream3();
      init_search2();
    }
  });

  // src/video/transcode.js
  function closeTranscoder(reason = "transcoder closed") {
    if (!shared) return;
    const { worker, url, pending: pending2 } = shared;
    shared = null;
    worker.terminate();
    URL.revokeObjectURL(url);
    for (const job2 of pending2.values()) job2.reject(new Error(reason));
  }
  function startWorker(base) {
    const url = URL.createObjectURL(new Blob([workerSource(base)], { type: "text/javascript" }));
    const worker = new Worker(url, { type: "module" });
    const pending2 = /* @__PURE__ */ new Map();
    worker.onmessage = ({ data }) => {
      if (data.error) return closeTranscoder(data.error);
      pending2.get(data.id)?.resolve(data.out);
      pending2.delete(data.id);
    };
    worker.onerror = (event) => closeTranscoder(event.message || "transcoder worker failed");
    shared = { worker, url, pending: pending2, lastId: 0 };
  }
  function createTranscoder(signal, base = FFMPEG_BASE) {
    const send = (bytes) => new Promise((resolve, reject) => {
      if (signal.aborted) return reject(new Error("aborted"));
      if (!shared) startWorker(base);
      const { worker, pending: pending2 } = shared;
      const id = ++shared.lastId;
      const abort = () => {
        pending2.delete(id);
        reject(new Error("aborted"));
      };
      signal.addEventListener("abort", abort, { once: true });
      const settle = (callback) => (value) => {
        signal.removeEventListener("abort", abort);
        callback(value);
      };
      pending2.set(id, { resolve: settle(resolve), reject: settle(reject) });
      worker.postMessage({ id, bytes }, bytes ? [bytes.buffer] : []);
    });
    return { ready: () => send(), run: send };
  }
  function nextSegment(segments, done, position) {
    let end = 0;
    for (let i = 0; i < segments.length; i++) {
      end += segments[i].duration;
      if (end > position && !done.has(i)) return i;
    }
    return -1;
  }
  var FFMPEG_BASE, TRANSCODE_MIME, workerSource, shared;
  var init_transcode = __esm({
    "src/video/transcode.js"() {
      FFMPEG_BASE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";
      TRANSCODE_MIME = 'video/webm; codecs="vp8"';
      workerSource = (base) => `
let core = null;
const ready = (async () => {
	const { default: createFFmpegCore } = await import("${base}/ffmpeg-core.js");
	const res = await fetch("${base}/ffmpeg-core.wasm");
	if (!res.ok) throw new Error("ffmpeg-core.wasm returned HTTP " + res.status);
	core = await createFFmpegCore({ wasmBinary: await res.arrayBuffer() });
})();
ready.catch(() => {});
onmessage = async ({ data: { id, bytes } }) => {
	try {
		await ready;
		// A message without bytes only asks whether the core has loaded.
		if (!bytes) return postMessage({ id });
		core.FS.writeFile("in.mp4", bytes);
		core.exec("-copyts", "-i", "in.mp4", "-an", "-vf", "scale=-2:'min(360,ih)'", "-fpsmax", "30",
			"-c:v", "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "800k", "out.webm");
		const code = core.ret;
		core.reset();
		if (code !== 0) throw new Error("ffmpeg exited with " + code);
		const out = core.FS.readFile("out.webm");
		core.FS.unlink("in.mp4");
		core.FS.unlink("out.webm");
		postMessage({ id, out }, [out.buffer]);
	} catch (error) {
		postMessage({ id, error: String(error?.message || error) });
	}
};`;
      shared = null;
    }
  });

  // src/video/source.js
  function pickVideoFormat(formats, supported2 = canDecode) {
    const score = (f) => f.height * 1e10 + (f.mimeType.includes("vp9") ? 1e9 : 0) + (f.bitrate || 0);
    return (formats ?? []).filter((f) => f.mimeType?.startsWith("video/") && f.height <= MAX_HEIGHT && (f.url || f.signatureCipher || f.cipher) && supported2(f.mimeType)).sort((a, b) => score(b) - score(a))[0] ?? null;
  }
  async function youtubeOpenVideo(track, signal) {
    assertPlaybackEnabled();
    let lastError = null;
    for (const client of config.clients) {
      throwIfAborted(signal);
      try {
        const data = await requestPlayer(track.id, client, signal);
        if (data.videoDetails?.musicVideoType === "MUSIC_VIDEO_TYPE_ATV") return null;
        const format = pickVideoFormat(data.streamingData?.adaptiveFormats);
        if (!format) return { mime: null };
        const url = await resolveFormatUrl(format);
        if (!url) throw new Error("could not build a stream URL");
        return {
          mime: format.mimeType,
          download: (onChunk) => trackTransfer(() => downloadFormat(url, Number(format.contentLength) || 0, format.mimeType, { signal, onChunk, userAgent: CLIENT_DEFS[client].client.userAgent }))
        };
      } catch (error) {
        if (signal?.aborted) throw error;
        lastError = error;
      }
    }
    throw lastError ?? new Error("no client available");
  }
  async function downloadTranscoded(playlist, load2, signal, onChunk, position) {
    const transcoder = createTranscoder(signal);
    const began = performance.now();
    const [init] = await Promise.all([load2({ url: playlist.init, key: playlist.initKey, sequence: 0 }, true), transcoder.ready()]);
    debug("video", `transcoder ready in ${Math.round(performance.now() - began)} ms`);
    const done = /* @__PURE__ */ new Set();
    for (let i; (i = nextSegment(playlist.segments, done, position())) >= 0; done.add(i)) {
      throwIfAborted(signal);
      const segment = await load2(playlist.segments[i]);
      const input = new Uint8Array(init.length + segment.length);
      input.set(init);
      input.set(segment, init.length);
      const started = performance.now();
      const out = await transcoder.run(input);
      debug("video", `segment ${i} (${playlist.segments[i].duration}s) converted in ${Math.round(performance.now() - started)} ms`);
      onChunk(out);
    }
  }
  async function niconicoOpenVideo(track, signal) {
    assertPlaybackEnabled();
    const session2 = await niconicoOpenSession(track.id, signal, { maxVideoHeight: MAX_HEIGHT });
    const playlist = await niconicoReadPlaylist(session2, signal, { video: true });
    const codec = playlist.codecs?.split(",").map((c) => c.trim()).find((c) => /^(avc1|av01|hvc1|vp09)/.test(c)) ?? "avc1.64001f";
    const mime = `video/mp4; codecs="${codec}"`;
    const transcode = !canDecode(mime);
    if (transcode && !(config.videoTranscode && canDecode(TRANSCODE_MIME))) return { mime: null };
    return {
      mime: transcode ? TRANSCODE_MIME : mime,
      async download(onChunk, position = () => 0) {
        const load2 = createPartLoader(session2.headers, signal);
        if (transcode) return downloadTranscoded(playlist, load2, signal, onChunk, position);
        onChunk(await load2({ url: playlist.init, key: playlist.initKey, sequence: 0 }, true));
        for (const segment of playlist.segments) {
          throwIfAborted(signal);
          onChunk(await load2(segment));
        }
      }
    };
  }
  var MAX_HEIGHT, canDecode;
  var init_source = __esm({
    "src/video/source.js"() {
      init_config();
      init_curl();
      init_stream3();
      init_audio();
      init_util();
      init_transcode();
      MAX_HEIGHT = 480;
      canDecode = (mime) => Boolean(globalThis.MediaSource?.isTypeSupported(mime));
    }
  });

  // src/providers/niconico/provider.js
  var niconico;
  var init_provider2 = __esm({
    "src/providers/niconico/provider.js"() {
      init_comments();
      init_diagnose2();
      init_search2();
      init_stream3();
      init_source();
      niconico = {
        id: "niconico",
        label: "niconico",
        tag: "nico",
        artist: "niconico",
        idPattern: /^(?:sm|nm|so)\d{1,12}$/,
        search: niconicoSearch,
        createSearch: createNiconicoSearch,
        createArtistSearch: createNiconicoArtistSearch,
        createPlaylistSearch: createNiconicoPlaylistSearch,
        createPlaylistTracks: createNiconicoPlaylistTracks,
        openPlaylistUrl: niconicoOpenPlaylistUrl,
        artistTracks: niconicoArtistTracks,
        recommend: niconicoRecommend,
        fetchComments: niconicoFetchComments,
        fetchAudio: niconicoFetchAudio,
        openVideo: niconicoOpenVideo,
        // Reports bytes, or decoded PCM blocks for AAC (see PCM_STREAM_MIME).
        streamable: true,
        openUrl: niconicoOpenUrl,
        openArtistUrl: niconicoOpenArtistUrl,
        fetchDisplay: niconicoFetchDisplay,
        diagnose: niconicoDiagnose
      };
    }
  });

  // src/providers/soundcloud/comments.js
  async function soundcloudFetchComments(track, cursor) {
    const data = cursor ? await soundcloudCall(cursor) : await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(track.id)}/comments`, { threaded: 0, filter_replies: 1, limit: 50 });
    const comments = (data?.collection ?? []).filter((item) => item?.body).map((item) => ({
      author: item.user?.username || "",
      text: item.body,
      at: Number.isFinite(item.timestamp) ? item.timestamp / 1e3 : null,
      meta: "",
      avatar: item.user?.avatar_url || ""
    }));
    return { comments, next: data?.next_href || null };
  }
  var init_comments2 = __esm({
    "src/providers/soundcloud/comments.js"() {
      init_api3();
    }
  });

  // src/providers/soundcloud/search.js
  function createSoundcloudPagedSearch(path, convert, query) {
    const unique = uniqueConverter(convert);
    let next;
    return pagedSession(
      async () => {
        const page = next ? await soundcloudCall(next) : await soundcloudCall(`${SOUNDCLOUD_API}/${path}`, { q: query, limit: 20, linked_partitioning: 1 });
        next = page?.next_href || null;
        const items = page?.collection ?? [];
        return { items: unique(items), done: !next || !items.length };
      },
      { attempts: 5 }
    );
  }
  function soundcloudToPlaylist(item) {
    if (!item || item.kind && item.kind !== "playlist" || !item.id || !item.title) return null;
    const cover = item.artwork_url || item.user?.avatar_url || "";
    const count = item.track_count ? t("playlistTracks", item.track_count) : "";
    return {
      provider: "soundcloud",
      id: String(item.id),
      name: String(item.title),
      detail: [item.user?.username, count].filter(Boolean).join(" · "),
      author: item.user?.username || "",
      count,
      thumbnail: soundcloudCover(cover),
      url: item.permalink_url || ""
    };
  }
  function soundcloudToAlbum(item) {
    const playlist = soundcloudToPlaylist(item);
    if (!playlist) return null;
    const year = String(item.release_date || item.published_at || "").slice(0, 4);
    return { ...playlist, isAlbum: true, year: /^[12]\d{3}$/.test(year) ? year : "" };
  }
  function createSoundcloudPlaylistTracks(playlist) {
    const BATCH = 30;
    const known2 = /* @__PURE__ */ new Map();
    let ids = null;
    let position = 0;
    return pagedSession(async () => {
      if (!ids) {
        const data = await soundcloudCall(`${SOUNDCLOUD_API}/playlists/${encodeURIComponent(playlist.id)}`, {});
        ids = [];
        for (const item of data?.tracks ?? []) {
          if (!item?.id) continue;
          ids.push(String(item.id));
          if (item.title) known2.set(String(item.id), item);
        }
      }
      const batch = ids.slice(position, position + BATCH);
      const missing = batch.filter((id) => !known2.has(id));
      if (missing.length) {
        const list = await soundcloudCall(`${SOUNDCLOUD_API}/tracks`, { ids: missing.join(",") });
        for (const item of Array.isArray(list) ? list : []) if (item?.id) known2.set(String(item.id), item);
      }
      position += batch.length;
      return { items: batch.map((id) => soundcloudToTrack(known2.get(id))).filter(Boolean), done: position >= ids.length };
    });
  }
  async function soundcloudRecommend(track) {
    const page = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(track.id)}/related`, { limit: 20, linked_partitioning: 1 });
    return (page?.collection ?? []).map(soundcloudToTrack).filter(Boolean);
  }
  async function soundcloudArtistTracks(artist) {
    const query = { limit: 30, linked_partitioning: 1 };
    const base = `${SOUNDCLOUD_API}/users/${encodeURIComponent(artist.id)}`;
    let tracks = [];
    try {
      tracks = ((await soundcloudCall(`${base}/toptracks`, query))?.collection ?? []).map(soundcloudToTrack).filter(Boolean);
    } catch (error) {
      if (error?.status !== 404) throw error;
      debug("artist", `soundcloud: no popular tracks for ${artist.id}, using all tracks`);
    }
    if (!tracks.length) tracks = ((await soundcloudCall(`${base}/tracks`, query))?.collection ?? []).map(soundcloudToTrack).filter(Boolean);
    return tracks;
  }
  async function soundcloudFetchDisplay(id) {
    const item = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${encodeURIComponent(id)}`);
    if (!item?.title) return null;
    const track = soundcloudToTrack({ ...item, policy: "ALLOW", streamable: true });
    return toDisplay(track);
  }
  var createSoundcloudSearch, createSoundcloudArtistSearch, soundcloudSearch, createSoundcloudPlaylistSearch, createSoundcloudAlbumSearch, soundcloudOpenUrl, soundcloudOpenArtistUrl, soundcloudOpenPlaylistUrl;
  var init_search3 = __esm({
    "src/providers/soundcloud/search.js"() {
      init_i18n();
      init_api3();
      init_util();
      init_shared();
      createSoundcloudSearch = (query) => createSoundcloudPagedSearch("search/tracks", soundcloudToTrack, query);
      createSoundcloudArtistSearch = (query) => createSoundcloudPagedSearch("search/users", soundcloudToArtist, query);
      soundcloudSearch = (query, limit) => createSoundcloudSearch(query).take(limit);
      createSoundcloudPlaylistSearch = (query) => createSoundcloudPagedSearch("search/playlists", soundcloudToPlaylist, query);
      createSoundcloudAlbumSearch = (query) => createSoundcloudPagedSearch("search/albums", soundcloudToAlbum, query);
      soundcloudOpenUrl = (track) => track.url || null;
      soundcloudOpenArtistUrl = (artist) => artist.url || null;
      soundcloudOpenPlaylistUrl = (playlist) => playlist.url || null;
    }
  });

  // src/providers/soundcloud/diagnose.js
  async function soundcloudDiagnose(log, step) {
    let tracks = [];
    if (!await step("SoundCloud client_id + search", async () => {
      tracks = await soundcloudSearch("daft punk one more time", 3);
      if (!tracks.length) throw new Error("0 results");
      return `${tracks.length} results`;
    })) return;
    if (!config.playbackEnabled) {
      log("Playback is disabled, so the SoundCloud stream steps are skipped.");
      return;
    }
    let sample = null;
    const streamOk = await step("SoundCloud stream (first bytes)", async () => {
      const info = await soundcloudCall(`${SOUNDCLOUD_API}/tracks/${tracks[0].id}`);
      const offered = soundcloudCandidates(info);
      if (!offered.length) throw new Error("no full-length transcoding");
      const candidate = offered.find((c) => c.codec === "aac" || soundcloudCanPlay(SOUNDCLOUD_MIME[c.codec]));
      if (!candidate) throw new Error(`no format this player can play (offered: ${offered.map(soundcloudLabel).join(", ")})`);
      const query = info.track_authorization ? { track_authorization: info.track_authorization } : {};
      const data = await soundcloudCall(candidate.url, query);
      if (!data?.url) throw new Error("no stream URL in the response");
      if (candidate.protocol === "hls") {
        const playlist = await readHlsPlaylist(data.url);
        const first2 = playlist.init || playlist.segments[0];
        const res2 = await curlFetch(first2, { headers: soundcloudMediaHeaders });
        if (!res2.ok) throw new Error(`HTTP ${res2.status}`);
        const firstBytes = new Uint8Array(await res2.arrayBuffer());
        if (playlist.init && soundcloudNeedsDecoding(candidate)) {
          const piece = await curlFetch(playlist.segments[0], { headers: soundcloudMediaHeaders });
          if (!piece.ok) throw new Error(`HTTP ${piece.status}`);
          sample = { init: firstBytes, piece: new Uint8Array(await piece.arrayBuffer()) };
        }
        return `hls_${candidate.codec}, ${playlist.segments.length} pieces${playlist.init ? ", fMP4" : ""}, first piece ${firstBytes.byteLength} bytes`;
      }
      const res = await curlFetch(data.url, { headers: { ...soundcloudMediaHeaders, range: "bytes=0-65535" } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return `${candidate.protocol}_${candidate.codec}, ${(await res.arrayBuffer()).byteLength} bytes`;
    });
    if (streamOk && sample) {
      await step("SoundCloud AAC decoder (FAAD2, WebAssembly)", async () => {
        const decoded = await soundcloudDecodeAac(sample.init, [sample.piece]);
        return `${decoded.frames} frames, ${decoded.sampleRate} Hz, ${decoded.channels} ch, ${decoded.blob.size} bytes of WAV`;
      });
    }
  }
  var init_diagnose3 = __esm({
    "src/providers/soundcloud/diagnose.js"() {
      init_config();
      init_curl();
      init_aac();
      init_api3();
      init_search3();
      init_stream2();
    }
  });

  // src/providers/soundcloud/provider.js
  var soundcloud;
  var init_provider3 = __esm({
    "src/providers/soundcloud/provider.js"() {
      init_api3();
      init_comments2();
      init_diagnose3();
      init_search3();
      init_stream2();
      soundcloud = {
        id: "soundcloud",
        label: "SoundCloud",
        tag: "sc",
        artist: "SoundCloud",
        idPattern: /^\d{1,20}$/,
        search: soundcloudSearch,
        createSearch: createSoundcloudSearch,
        createArtistSearch: createSoundcloudArtistSearch,
        createPlaylistSearch: createSoundcloudPlaylistSearch,
        createPlaylistTracks: createSoundcloudPlaylistTracks,
        openPlaylistUrl: soundcloudOpenPlaylistUrl,
        createAlbumSearch: createSoundcloudAlbumSearch,
        createAlbumTracks: createSoundcloudPlaylistTracks,
        // SoundCloud serves an album like a playlist
        openAlbumUrl: soundcloudOpenPlaylistUrl,
        artistTracks: soundcloudArtistTracks,
        recommend: soundcloudRecommend,
        fetchComments: soundcloudFetchComments,
        fetchAudio: soundcloudFetchAudio,
        // Reports bytes, or decoded PCM blocks for AAC (see PCM_STREAM_MIME).
        streamable: true,
        openUrl: soundcloudOpenUrl,
        openArtistUrl: soundcloudOpenArtistUrl,
        fetchDisplay: soundcloudFetchDisplay,
        resizeThumbnail: soundcloudResizeThumbnail,
        diagnose: soundcloudDiagnose
      };
    }
  });

  // src/providers/youtube/comments.js
  async function youtubeFetchComments(track, cursor) {
    let page;
    try {
      page = cursor ? await cursor.getContinuation() : await (await getInnertube()).getComments(track.id);
    } catch (error) {
      if (/did not have any content/i.test(error?.message)) return { comments: [], next: null };
      throw error;
    }
    const comments = [...page.contents].map(({ comment }) => ({
      author: comment?.author?.name || "",
      text: comment?.content?.toString() || "",
      at: null,
      avatar: comment?.author?.thumbnails?.[0]?.url || "",
      meta: [comment?.published_time, comment?.like_count && comment.like_count !== "0" ? `👍 ${comment.like_count}` : ""].filter(Boolean).join("  ")
    }));
    return { comments: comments.filter((comment) => comment.text), next: page.has_continuation ? page : null };
  }
  var init_comments3 = __esm({
    "src/providers/youtube/comments.js"() {
      init_client();
    }
  });

  // src/providers/youtube/search.js
  function toTrack(item) {
    if (!item?.id || !item.title) return null;
    const people = item.artists ?? item.authors ?? [];
    return {
      provider: "youtube",
      id: item.id,
      title: item.title,
      artists: people.map((person) => person.name).filter(Boolean),
      album: item.album?.name || "",
      durationMs: (item.duration?.seconds ?? 0) * 1e3,
      thumbnail: thumbnailOf(item.thumbnail?.contents ?? [])
    };
  }
  function createPagedSearch(yt, query, type, convert = toTrack) {
    let page = null;
    let done = false;
    return {
      get done() {
        return done;
      },
      async next() {
        if (done) return [];
        let nextPage;
        let nodes;
        if (!page) {
          nextPage = await yt.music.search(query, { type });
          nodes = nextPage.contents?.find((node) => node.type === "MusicShelf")?.contents ?? [];
        } else {
          nextPage = await page.getContinuation();
          nodes = nextPage.contents?.contents ?? [];
        }
        page = nextPage;
        done = !page.has_continuation;
        return Array.from(nodes).map(convert).filter(Boolean);
      }
    };
  }
  function createYoutubeSearch(query) {
    const words = normalizeText(query).split(" ").filter(Boolean);
    const seen = /* @__PURE__ */ new Set();
    let streams = null;
    const matches = (track) => {
      const haystack = normalizeText([track.title, ...track.artists, track.album].join(" "));
      return words.every((word) => haystack.includes(word));
    };
    async function read() {
      const yt = await getInnertube();
      streams ??= ["song", "video"].map((type) => createPagedSearch(yt, query, type));
      const active = streams.filter((stream) => !stream.done);
      const settled = await Promise.allSettled(active.map((stream) => stream.next()));
      if (settled.every((r) => r.status === "rejected")) throw settled[0].reason;
      const lists = settled.map((r) => r.status === "fulfilled" ? r.value : []);
      const merged = [];
      for (let i = 0; i < Math.max(0, ...lists.map((list) => list.length)); i++) {
        for (const track of lists.map((list) => list[i])) {
          if (!track) continue;
          const artist = normalizeText(track.artists?.[0]);
          const key = artist ? `${normalizeText(track.title)}|${artist}` : null;
          if (seen.has(track.id) || key && seen.has(key)) continue;
          seen.add(track.id);
          if (key) seen.add(key);
          merged.push(track);
        }
      }
      const hit = [];
      const rest = [];
      for (const track of merged) (words.length && matches(track) ? hit : rest).push(track);
      return { items: [...hit, ...rest], done: streams.every((stream) => stream.done) };
    }
    return pagedSession(read, {
      attempts: 5,
      onPartial: (error) => debug("search", `youtube: returning a partial batch: ${error?.message || error}`)
    });
  }
  async function youtubeSearch(query, limit) {
    return createYoutubeSearch(query).take(limit);
  }
  function toArtist(item) {
    const name = item?.name || item?.title?.toString?.();
    if (item?.item_type !== "artist" || !item.id || !name) return null;
    const thumbs = Array.isArray(item.thumbnail) ? item.thumbnail : item.thumbnail?.contents ?? [];
    return {
      provider: "youtube",
      id: item.id,
      name,
      detail: item.subscribers || "",
      thumbnail: thumbnailOf(thumbs)
    };
  }
  function toPlaylist(item) {
    if (item?.item_type !== "playlist" || !item.id || !item.title) return null;
    return {
      provider: "youtube",
      id: String(item.id).replace(/^VL/, ""),
      // a search result carries the browse ID: "VL" + the playlist ID
      name: item.title,
      detail: [item.author?.name, item.item_count].filter(Boolean).join(" · "),
      author: item.author?.name || "",
      count: item.item_count || "",
      thumbnail: thumbnailOf(item.thumbnail?.contents ?? [])
    };
  }
  function toAlbum(item) {
    if (item?.item_type !== "album" || !item.id || !item.title) return null;
    return {
      provider: "youtube",
      id: item.id,
      // the browse ID ("MPREb_...")
      name: item.title,
      isAlbum: true,
      author: item.author?.name || "",
      year: item.year || "",
      count: "",
      thumbnail: thumbnailOf(item.thumbnail?.contents ?? [])
    };
  }
  function createPagedItemSearch(query, type, convert) {
    const unique = uniqueConverter((item) => item);
    let stream = null;
    return pagedSession(
      async () => {
        stream ??= createPagedSearch(await getInnertube(), query, type, convert);
        const items = unique(await stream.next());
        return { items, done: stream.done };
      },
      { attempts: 5 }
    );
  }
  function createYoutubePlaylistTracks(playlist) {
    let page = null;
    return pagedSession(async () => {
      const yt = await getInnertube();
      page = page ? await page.getContinuation() : await yt.music.getPlaylist(playlist.id);
      return { items: Array.from(page.items ?? []).map(toTrack).filter(Boolean), done: !page.has_continuation };
    });
  }
  function createYoutubeAlbumTracks(album) {
    return pagedSession(async () => {
      const yt = await getInnertube();
      const page = await yt.music.getAlbum(album.id);
      const items = Array.from(page.contents ?? []).map(toTrack).filter(Boolean).map((track) => ({
        ...track,
        artists: track.artists.length ? track.artists : [album.author].filter(Boolean),
        album: album.name,
        thumbnail: track.thumbnail || album.thumbnail
      }));
      return { items, done: true };
    });
  }
  async function youtubeRelatedArtists(artist) {
    const yt = await getInnertube();
    const page = await yt.music.getArtist(artist.id);
    for (const section of Array.from(page.sections ?? [])) {
      if (section.type !== "MusicCarouselShelf") continue;
      const nodes = Array.from(section.contents ?? []);
      const artists = nodes.map(toArtist).filter(Boolean);
      if (artists.length && artists.length === nodes.length) return artists.filter((related) => related.id !== artist.id);
    }
    return [];
  }
  async function youtubeArtistTracks(artist) {
    const yt = await getInnertube();
    const page = await yt.music.getArtist(artist.id);
    const isTrack = (node) => node?.item_type === "song" || node?.item_type === "video";
    let nodes = [];
    try {
      nodes = Array.from((await page.getAllSongs())?.contents ?? []);
    } catch (error) {
      debug("artist", `no full song list for ${artist.id}: ${error?.message || error}`);
    }
    if (!nodes.some(isTrack)) {
      const shelf = Array.from(page.sections ?? []).find((section) => section.type === "MusicShelf" && Array.from(section.contents ?? []).some(isTrack));
      nodes = Array.from(shelf?.contents ?? []);
    }
    const seen = /* @__PURE__ */ new Set();
    const tracks = [];
    for (const node of nodes) {
      const track = isTrack(node) ? toTrack(node) : null;
      if (!track) continue;
      if (!track.artists.length) track.artists = [artist.name];
      const key = `${normalizeText(track.title)}|${normalizeText(track.artists[0])}`;
      if (seen.has(track.id) || seen.has(key)) continue;
      seen.add(track.id);
      seen.add(key);
      tracks.push(track);
    }
    const measured = tracks.filter((track) => track.durationMs > 0);
    return measured.length ? measured : tracks;
  }
  async function youtubeRecommend(track) {
    const yt = await getInnertube();
    const panel = await yt.music.getUpNext(track.id);
    const tracks = [];
    for (const node of Array.from(panel?.contents ?? [])) {
      const video = node?.primary ?? node;
      const title = video?.title?.toString?.() ?? "";
      if (!video?.video_id || !title) continue;
      const people = video.artists?.length ? video.artists.map((person) => person.name) : [video.author];
      tracks.push({
        provider: "youtube",
        id: video.video_id,
        title,
        artists: people.filter(Boolean),
        album: video.album?.name || "",
        durationMs: (video.duration?.seconds ?? 0) * 1e3,
        thumbnail: thumbnailOf(Array.from(video.thumbnail ?? []))
      });
    }
    return tracks;
  }
  async function youtubeFetchDisplay(id) {
    const watch2 = `https://www.youtube.com/watch?v=${id}`;
    const res = await curlFetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watch2)}`, {
      method: "GET",
      headers: { accept: "application/json" }
    });
    if (!res.ok) throw new Error(`oEmbed returned HTTP ${res.status}`);
    const data = await res.json();
    if (!data?.title) return null;
    const artist = String(data.author_name || "").replace(/\s+-\s+Topic$/i, "");
    return { title: data.title, artist, album: "", thumbnail: data.thumbnail_url || youtubeThumbnail(id), letterbox: true };
  }
  var thumbnailOf, createYoutubeArtistSearch, createYoutubePlaylistSearch, createYoutubeAlbumSearch, youtubeOpenUrl, youtubeOpenArtistUrl, youtubeOpenPlaylistUrl, youtubeOpenAlbumUrl, youtubeThumbnail;
  var init_search4 = __esm({
    "src/providers/youtube/search.js"() {
      init_curl();
      init_client();
      init_util();
      init_shared();
      thumbnailOf = (thumbs) => resizeThumbnail(thumbs[thumbs.length - 1]?.url || thumbs[0]?.url);
      createYoutubeArtistSearch = (query) => createPagedItemSearch(query, "artist", toArtist);
      createYoutubePlaylistSearch = (query) => createPagedItemSearch(query, "playlist", toPlaylist);
      createYoutubeAlbumSearch = (query) => createPagedItemSearch(query, "album", toAlbum);
      youtubeOpenUrl = (track) => `https://music.youtube.com/watch?v=${encodeURIComponent(track.id)}`;
      youtubeOpenArtistUrl = (artist) => `https://music.youtube.com/channel/${encodeURIComponent(artist.id)}`;
      youtubeOpenPlaylistUrl = (playlist) => `https://music.youtube.com/playlist?list=${encodeURIComponent(playlist.id)}`;
      youtubeOpenAlbumUrl = (album) => `https://music.youtube.com/browse/${encodeURIComponent(album.id)}`;
      youtubeThumbnail = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    }
  });

  // src/providers/youtube/diagnose.js
  async function youtubeDiagnose(log, step) {
    let tracks = [];
    if (!await step("youtubei.js session + YouTube Music search", async () => {
      tracks = await youtubeSearch("daft punk one more time", 3);
      if (!tracks.length) throw new Error("0 results");
      return `${tracks.length} results`;
    })) {
      try {
        const client = (await getInnertube()).session.context.client;
        log(`Session context: gl=${client.gl}, hl=${client.hl}, timeZone=${client.timeZone}, navigator.language=${navigator.language}`);
      } catch (error) {
        log(`Session context unavailable: ${error?.message || error}`);
      }
      return;
    }
    if (!config.playbackEnabled) {
      log("Playback is disabled, so the player steps are skipped.");
      return;
    }
    const working = [];
    for (const client of config.clients) {
      await step(`player response with ${client}`, async () => {
        const data = await requestPlayer(tracks[0].id, client);
        const fmt = pickAudioFormat(data.streamingData);
        if (!fmt) throw new Error("no audio format in the response");
        const ciphered = Boolean(fmt.signatureCipher || fmt.cipher || /[?&]n=/.test(fmt.url || ""));
        const url = await resolveFormatUrl(fmt);
        working.push({ url, client, fmt });
        return `${fmt.mimeType}, ${Math.round((Number(fmt.contentLength) || 0) / 1024)} KiB${ciphered ? ", deciphered with JS player" : ""}`;
      });
    }
    log(`Visitor data: ${await hasPageVisitorData() ? "from the YouTube page" : "from youtubei.js (none found in the page)"}`);
    log(`Session cookies: ${[...cookieJar.keys()].join(", ") || "(none)"}`);
    if (!working.length) {
      log("Hint: every client failed. Check the messages above (eval/CSP errors, HTTP status, or LOGIN_REQUIRED).");
      if (!isLocalWisp()) log(`Hint: ${t("botHint")}`);
      return;
    }
    const info = working[0];
    log(`Using ${info.client} for the download test.`);
    await step("audio fetch via libcurl (first 64 KiB)", async () => {
      const res = await curlFetch(`${info.url}&range=0-65535`, {
        headers: {
          origin: "https://www.youtube.com",
          referer: "https://www.youtube.com",
          "user-agent": CLIENT_DEFS[info.client].client.userAgent
        }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await res.arrayBuffer();
      return `${buf.byteLength} bytes`;
    });
  }
  var init_diagnose4 = __esm({
    "src/providers/youtube/diagnose.js"() {
      init_config();
      init_i18n();
      init_curl();
      init_audio();
      init_client();
      init_search4();
    }
  });

  // src/providers/youtube/provider.js
  var youtube;
  var init_provider4 = __esm({
    "src/providers/youtube/provider.js"() {
      init_source();
      init_audio();
      init_client();
      init_comments3();
      init_diagnose4();
      init_search4();
      youtube = {
        id: "youtube",
        label: "YouTube Music",
        tag: "",
        artist: "YouTube",
        idPattern: /^[\w-]{11}$/,
        search: youtubeSearch,
        createSearch: createYoutubeSearch,
        createArtistSearch: createYoutubeArtistSearch,
        createPlaylistSearch: createYoutubePlaylistSearch,
        createPlaylistTracks: createYoutubePlaylistTracks,
        openPlaylistUrl: youtubeOpenPlaylistUrl,
        createAlbumSearch: createYoutubeAlbumSearch,
        createAlbumTracks: createYoutubeAlbumTracks,
        openAlbumUrl: youtubeOpenAlbumUrl,
        artistTracks: youtubeArtistTracks,
        recommend: youtubeRecommend,
        relatedArtists: youtubeRelatedArtists,
        fetchComments: youtubeFetchComments,
        fetchAudio: youtubeFetchAudio,
        openVideo: youtubeOpenVideo,
        // fetchAudio reports onStart(mime) and onChunk(bytes) while downloading.
        streamable: true,
        openUrl: youtubeOpenUrl,
        openArtistUrl: youtubeOpenArtistUrl,
        fetchDisplay: youtubeFetchDisplay,
        fallbackThumbnail: (id) => ({ url: youtubeThumbnail(id), letterbox: true }),
        resizeThumbnail: (url, size) => /=w\d+-h\d+/.test(url) ? resizeThumbnail(url, size) : null,
        reset: youtubeReset,
        warmUp: () => getInnertube(),
        diagnose: youtubeDiagnose
      };
    }
  });

  // src/providers/index.js
  function createTracksOf(playlist) {
    const provider = providers[playlist.provider];
    return (playlist.isAlbum ? provider?.createAlbumTracks : provider?.createPlaylistTracks)?.(playlist);
  }
  function resetNetwork() {
    resetCurl();
    for (const provider of Object.values(providers)) provider.reset?.();
  }
  var DEFAULT_PROVIDER, providers, openInBrowser, openArtistInBrowser, openPlaylistInBrowser;
  var init_providers = __esm({
    "src/providers/index.js"() {
      init_native();
      init_curl();
      init_util();
      init_provider();
      init_provider2();
      init_provider3();
      init_provider4();
      DEFAULT_PROVIDER = "youtube";
      providers = { youtube, soundcloud, niconico, archive };
      openInBrowser = (track) => isSpotify(track) ? openSpotifyPage(track.uri) : openExternal(providers[track.provider]?.openUrl(track));
      openArtistInBrowser = (artist) => isSpotify(artist) ? openSpotifyPage(artist.uri) : openExternal(providers[artist.provider]?.openArtistUrl(artist));
      openPlaylistInBrowser = (playlist) => {
        if (isSpotify(playlist)) return openSpotifyPage(playlist.uri);
        const provider = providers[playlist.provider];
        openExternal((playlist.isAlbum ? provider?.openAlbumUrl : provider?.openPlaylistUrl)?.(playlist));
      };
    }
  });

  // src/placeholders/tags.js
  function placeholderTitle(track) {
    const { tag } = providers[track.provider];
    return tag ? `${tag}.${track.id}` : track.id;
  }
  function parsePlaceholderTitle(text) {
    const value = String(text ?? "").trim();
    if (!value || value.length > 128) return null;
    const dot = value.indexOf(".");
    const tagged = dot > 0 ? Object.values(providers).find((p) => p.tag && p.tag === value.slice(0, dot)) : null;
    const provider = tagged ?? providers[DEFAULT_PROVIDER];
    const id = tagged ? value.slice(dot + 1) : value;
    return provider.idPattern.test(id) ? { provider, id } : null;
  }
  function parsePlaceholderAlbum(text) {
    const value = String(text ?? "").trim();
    if (!value.startsWith(`${PLACEHOLDER_ALBUM} `)) return null;
    return parsePlaceholderTitle(value.slice(PLACEHOLDER_ALBUM.length + 1));
  }
  function keyOfAlbum(name) {
    return parsePlaceholderAlbum(name) ? String(name).trim().slice(PLACEHOLDER_ALBUM.length + 1) : null;
  }
  var PLACEHOLDER_ALBUM, CONTROL_CHARS, cleanTag, placeholderArtist, placeholderName, placeholderAlbum, isPlaceholderAlbum, parsePlaceholderItem, keyOfItem;
  var init_tags = __esm({
    "src/placeholders/tags.js"() {
      init_providers();
      PLACEHOLDER_ALBUM = "Synthesis";
      CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;
      cleanTag = (value) => String(value ?? "").replace(CONTROL_CHARS, " ").trim();
      placeholderArtist = (track) => cleanTag((track.artists || []).join(", ")) || providers[track.provider].artist;
      placeholderName = (track) => cleanTag(track.title) || placeholderTitle(track);
      placeholderAlbum = (track) => `${PLACEHOLDER_ALBUM} ${placeholderTitle(track)}`;
      isPlaceholderAlbum = (name) => Boolean(parsePlaceholderAlbum(name));
      parsePlaceholderItem = (item) => parsePlaceholderAlbum(item?.album?.name);
      keyOfItem = (item) => keyOfAlbum(item?.album?.name);
    }
  });

  // src/playback/saved.js
  function loadSaved() {
    try {
      return JSON.parse(localStorage.getItem(SAVED_KEY) || "{}");
    } catch {
      return {};
    }
  }
  function rememberSaved(uri, track) {
    savedTracks[uri] = track;
    runtime.savedTitleIndex = null;
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedTracks));
    } catch (error) {
      logWarn("failed to store saved tracks", error);
    }
  }
  function loadLastPlayed() {
    try {
      const last = JSON.parse(localStorage.getItem(LAST_KEY) || "null");
      if (!last?.track?.provider || !last.track.id || typeof last.uri !== "string") return null;
      return last;
    } catch {
      return null;
    }
  }
  function saveLastPlayed(track, uri, seconds) {
    try {
      localStorage.setItem(LAST_KEY, JSON.stringify({ track: snapshotTrack(track), uri, position: Math.max(0, Math.floor(seconds || 0)), savedAt: Date.now() }));
    } catch (error) {
      logWarn("failed to store the last track", error);
    }
  }
  function clearLastPlayed() {
    try {
      localStorage.removeItem(LAST_KEY);
    } catch {
    }
  }
  function displayInfoOf(track) {
    const fallback = track.thumbnail ? null : providers[track.provider]?.fallbackThumbnail?.(track.id);
    return {
      title: track.title,
      artist: (track.artists || []).join(", "),
      album: track.album || "",
      thumbnail: track.thumbnail || fallback?.url || "",
      letterbox: Boolean(fallback?.letterbox)
    };
  }
  function snapshotTrack(track) {
    return {
      provider: track.provider,
      id: track.id,
      title: track.title,
      artists: track.artists,
      album: track.album,
      durationMs: track.durationMs,
      thumbnail: track.thumbnail,
      url: track.url
      // for the services whose track page cannot be derived from the ID alone
    };
  }
  var SAVED_KEY, savedTracks, placeholderTracks, LAST_KEY, displayInfo;
  var init_saved = __esm({
    "src/playback/saved.js"() {
      init_state();
      init_providers();
      init_log();
      SAVED_KEY = "synthesis-spicetify:saved";
      savedTracks = loadSaved();
      placeholderTracks = /* @__PURE__ */ new Map();
      LAST_KEY = "synthesis-spicetify:last";
      displayInfo = /* @__PURE__ */ new Map();
    }
  });

  // src/display/lookup.js
  function savedByTitle(title) {
    if (!runtime.savedTitleIndex) {
      runtime.savedTitleIndex = /* @__PURE__ */ new Map();
      for (const track of Object.values(savedTracks)) {
        if (!providers[track.provider]) continue;
        const tag = placeholderTitle(track);
        if (!runtime.savedTitleIndex.has(tag)) runtime.savedTitleIndex.set(tag, track);
      }
    }
    return runtime.savedTitleIndex.get(title) ?? null;
  }
  function lookupDisplay(title) {
    const known2 = displayInfo.get(title);
    if (known2) return known2;
    const saved = savedByTitle(title);
    if (saved?.title) {
      const info = displayInfoOf(saved);
      displayInfo.set(title, info);
      return info;
    }
    fetchDisplay(title);
    return null;
  }
  async function fetchDisplay(title) {
    const parsed = parsePlaceholderTitle(title);
    if (!parsed?.provider.fetchDisplay) return;
    if (Date.now() - (displayFetchedAt.get(title) || 0) < 6e4) return;
    displayFetchedAt.set(title, Date.now());
    try {
      const info = await parsed.provider.fetchDisplay(parsed.id);
      if (!info?.title) return;
      displayInfo.set(title, info);
      scheduleDisplayRewrite(true);
    } catch (error) {
      logWarn("display lookup failed", title, error);
    }
  }
  var displayFetchedAt;
  var init_lookup = __esm({
    "src/display/lookup.js"() {
      init_rewrite();
      init_tags();
      init_saved();
      init_state();
      init_providers();
      init_log();
      displayFetchedAt = /* @__PURE__ */ new Map();
    }
  });

  // src/display/nodes.js
  function isOwnUi(el) {
    for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
      for (const name of el.classList) if (name.startsWith("ss-")) return true;
    }
    return false;
  }
  var init_nodes = __esm({
    "src/display/nodes.js"() {
    }
  });

  // src/display/rewrite.js
  function rewriteAlbumNode(node, text) {
    const key = keyOfAlbum(text);
    if (!key) return;
    const owner = node.parentElement;
    if (!owner || isOwnUi(owner)) return;
    if (!owner.closest('[data-testid="tracklist-row"], [role="row"]')) return;
    const info = lookupDisplay(key);
    if (!info) return;
    node.nodeValue = info.album || PLACEHOLDER_ALBUM;
  }
  function rewriteTextNode(node) {
    const text = node.nodeValue?.trim();
    if (text) rewriteAlbumNode(node, text);
  }
  function rewriteWithin(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      rewriteTextNode(root);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) found.push(node);
    for (const node of found) rewriteTextNode(node);
  }
  function scheduleDisplayRewrite(everything = false) {
    if (everything) rewriteAll = true;
    if (rewriteScheduled) return;
    rewriteScheduled = true;
    requestAnimationFrame(() => {
      rewriteScheduled = false;
      const nodes = [...rewriteQueue];
      rewriteQueue.clear();
      if (rewriteAll) {
        rewriteAll = false;
        rewriteWithin(document.body);
        return;
      }
      for (const node of nodes) if (node.isConnected) rewriteWithin(node);
    });
  }
  function initRewrite() {
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") rewriteQueue.add(mutation.target);
        else for (const node of mutation.addedNodes) rewriteQueue.add(node);
      }
      if (rewriteQueue.size) scheduleDisplayRewrite();
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    scheduleDisplayRewrite(true);
  }
  var rewriteQueue, rewriteScheduled, rewriteAll;
  var init_rewrite = __esm({
    "src/display/rewrite.js"() {
      init_lookup();
      init_nodes();
      init_tags();
      rewriteQueue = /* @__PURE__ */ new Set();
      rewriteScheduled = false;
      rewriteAll = false;
    }
  });

  // src/handoff/owned.js
  async function removeQueued(uris) {
    const api = Spicetify.Platform?.PlayerAPI;
    const upcoming = Spicetify.Queue?.nextTracks;
    if (typeof api?.removeFromQueue !== "function" || !Array.isArray(upcoming)) return;
    const wanted = [...uris];
    const items = [];
    for (const entry of upcoming) {
      if (entry?.provider !== "queue") continue;
      const uri = entry.contextTrack?.uri ?? entry.uri;
      const index = wanted.indexOf(uri);
      if (index < 0) continue;
      wanted.splice(index, 1);
      items.push({ uri, uid: entry.contextTrack?.uid ?? entry.uid });
    }
    if (!items.length) return;
    try {
      await api.removeFromQueue(items);
    } catch (error) {
      logWarn("could not remove stale songs from the queue", error);
    }
  }
  function rememberFill(uri) {
    fill.push(uri);
  }
  function forgetFill(uri) {
    const index = fill.indexOf(uri);
    if (index >= 0) fill.splice(index, 1);
  }
  function dropFill() {
    const uris = fill;
    fill = [];
    return removeQueued(uris);
  }
  function dropPendingRecommendation(activeUri) {
    const uri = runtime.pendingAuto;
    if (!uri || uri === activeUri) return Promise.resolve();
    runtime.pendingAuto = null;
    return removeQueued([uri]);
  }
  var fill;
  var init_owned = __esm({
    "src/handoff/owned.js"() {
      init_state();
      init_log();
      fill = [];
    }
  });

  // src/handoff/wait.js
  function watchSongChange(check, timeoutMs, immediate) {
    return new Promise((resolve) => {
      const finish = (holds) => {
        clearTimeout(timer);
        Spicetify.Player.removeEventListener("songchange", onChange);
        resolve(holds);
      };
      const onChange = () => {
        if (check()) finish(true);
      };
      const timer = setTimeout(() => finish(immediate && Boolean(check())), timeoutMs);
      Spicetify.Player.addEventListener("songchange", onChange);
      if (immediate && check()) finish(true);
    });
  }
  function waitForQueue(predicate, timeoutMs) {
    return new Promise((resolve) => {
      const events = Spicetify.Player.origin?._events ?? Spicetify.Platform?.PlayerAPI?._events;
      const finish = (holds2) => {
        clearTimeout(timer);
        events?.removeListener?.("queue_update", check);
        resolve(holds2);
      };
      function holds() {
        try {
          return Boolean(predicate());
        } catch {
          return false;
        }
      }
      function check() {
        if (holds()) finish(true);
      }
      const timer = setTimeout(() => finish(holds()), timeoutMs);
      events?.addListener?.("queue_update", check);
      check();
    });
  }
  var waitForSongChange, waitForPlayer;
  var init_wait = __esm({
    "src/handoff/wait.js"() {
      waitForSongChange = (timeoutMs) => watchSongChange(() => true, timeoutMs, false);
      waitForPlayer = (predicate, timeoutMs) => watchSongChange(predicate, timeoutMs, true);
    }
  });

  // src/playback/audio-cache.js
  function evictCache() {
    const keep = new Set([state.current && trackKey(state.current), runtime.prefetchKey, runtime.outgoing?.key].filter(Boolean));
    for (const key of [...audioCache.keys()]) {
      if (audioCache.size <= MAX_CACHED_TRACKS) break;
      if (keep.has(key)) continue;
      URL.revokeObjectURL(audioCache.get(key).url);
      audioCache.delete(key);
    }
  }
  function clearAudioCache() {
    const current = state.current && trackKey(state.current);
    for (const [key, entry] of [...audioCache]) {
      if (key === current && state.status !== "idle") continue;
      URL.revokeObjectURL(entry.url);
      audioCache.delete(key);
    }
  }
  function peekAudioUrl(track) {
    const key = trackKey(track);
    const cached = audioCache.get(key);
    if (!cached) return null;
    audioCache.delete(key);
    audioCache.set(key, cached);
    return cached.url;
  }
  function getAudioJob(track) {
    const key = trackKey(track);
    let job2 = inflight.get(key);
    if (job2 && !job2.controller.signal.aborted) return job2;
    const controller = new AbortController();
    const created = { controller, listeners: /* @__PURE__ */ new Set(), sinks: /* @__PURE__ */ new Set(), mime: "", parts: [], finished: false, promise: null };
    created.promise = trackTransfer(
      () => providers[track.provider].fetchAudio(track, {
        signal: controller.signal,
        onProgress: (p) => created.listeners.forEach((fn) => fn(p)),
        onStart: (mime) => {
          created.mime = mime;
          created.sinks.forEach((sink) => sink.start(mime));
        },
        onChunk: (chunk) => {
          created.parts.push(chunk);
          created.sinks.forEach((sink) => sink.append(chunk));
        }
      })
    ).then(({ blob }) => {
      created.finished = true;
      created.parts = [];
      created.sinks.forEach((sink) => sink.end());
      const url = URL.createObjectURL(blob);
      audioCache.set(key, { url });
      evictCache();
      return url;
    }).finally(() => {
      if (inflight.get(key) === created) inflight.delete(key);
    });
    inflight.set(key, created);
    return created;
  }
  function getAudioUrl(track, onProgress) {
    const cachedUrl = peekAudioUrl(track);
    if (cachedUrl) return Promise.resolve(cachedUrl);
    const job2 = getAudioJob(track);
    if (onProgress) job2.listeners.add(onProgress);
    return job2.promise;
  }
  function abortLoad(track) {
    if (!track) return;
    const key = trackKey(track);
    if (key === runtime.prefetchKey) return;
    inflight.get(key)?.controller.abort();
  }
  var audioCache, inflight, trackKey;
  var init_audio_cache = __esm({
    "src/playback/audio-cache.js"() {
      init_curl();
      init_constants();
      init_state();
      init_providers();
      audioCache = /* @__PURE__ */ new Map();
      inflight = /* @__PURE__ */ new Map();
      trackKey = (track) => `${track.provider}:${track.id}`;
    }
  });

  // src/playback/align.js
  function once(el, name, ms) {
    return new Promise((resolve) => {
      const finish = (ok) => {
        clearTimeout(timer);
        el.removeEventListener(name, onEvent);
        resolve(ok);
      };
      const onEvent = () => finish(true);
      const timer = setTimeout(() => finish(false), ms);
      el.addEventListener(name, onEvent, { once: true });
    });
  }
  async function alignSecondElement(main, el, { isStale, latency }) {
    const budgetMs = Math.min(BUDGET_MS, (el.duration - main.currentTime - END_MARGIN_S) * 1e3);
    const deadline = performance.now() + budgetMs;
    let lead = FIRST_LEAD_S;
    for (let attempt = 1; attempt <= MAX_TRIES && performance.now() < deadline; attempt++) {
      const target = main.currentTime + lead;
      if (!(target < el.duration - END_MARGIN_S)) return null;
      el.currentTime = target;
      if (!await once(el, "seeked", SEEK_TIMEOUT_MS) || isStale()) return null;
      const startAt = target - latency.s;
      if (main.currentTime > startAt) {
        debug("crossfade", `align #${attempt}: seek too slow for a ${lead.toFixed(2)}s lead`);
        lead += LEAD_STEP_S;
        continue;
      }
      while (main.currentTime < startAt && performance.now() < deadline) await sleep2(4);
      if (isStale() || main.paused || main.ended) return null;
      try {
        await el.play();
      } catch {
        return null;
      }
      await sleep2(SETTLE_MS);
      if (isStale() || el.paused || main.paused || main.ended) return null;
      const offset = el.currentTime - main.currentTime;
      const before = latency.s;
      latency.s = Math.min(0.5, Math.max(0, before - offset));
      debug("crossfade", `align #${attempt}: offset ${(offset * 1e3).toFixed(0)} ms, start latency ${(before * 1e3).toFixed(0)} -> ${(latency.s * 1e3).toFixed(0)} ms`);
      if (Math.abs(offset) <= TOLERANCE_S) return offset;
      el.pause();
    }
    return null;
  }
  var TOLERANCE_S, MAX_TRIES, BUDGET_MS, SETTLE_MS, FIRST_LEAD_S, LEAD_STEP_S, END_MARGIN_S, SEEK_TIMEOUT_MS, sleep2;
  var init_align = __esm({
    "src/playback/align.js"() {
      init_log();
      TOLERANCE_S = 0.015;
      MAX_TRIES = 3;
      BUDGET_MS = 3e3;
      SETTLE_MS = 120;
      FIRST_LEAD_S = 0.35;
      LEAD_STEP_S = 0.3;
      END_MARGIN_S = 0.8;
      SEEK_TIMEOUT_MS = 1500;
      sleep2 = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    }
  });

  // src/playback/equalizer.js
  function getApi() {
    const api = globalThis.Spicetify?.Platform?.EqualizerAPI;
    return api && typeof api === "object" ? api : null;
  }
  function featureAvailable() {
    return supported && bands.length > 0 && Boolean(config.equalizerEnabled);
  }
  function equalizerActive() {
    return featureAvailable() && spotifyEnabled;
  }
  function bandShape() {
    return bands.map((band) => `${band.key}:${band.frequency}:${band.type}`).join("|");
  }
  function disconnect(node) {
    try {
      node.disconnect();
    } catch {
    }
  }
  function setDirect(chain) {
    if (chain.mode === "direct") return;
    for (const filter of chain.filters) disconnect(filter);
    chain.filters = [];
    chain.shape = "";
    chain.mode = "direct";
    for (const source of chain.inputs) {
      disconnect(source);
      source.connect(chain.context.destination);
    }
  }
  function connectSource(chain, source) {
    disconnect(source);
    if (chain.mode === "filters" && chain.filters.length) source.connect(chain.filters[0]);
    else source.connect(chain.context.destination);
  }
  function syncChain(chain) {
    if (chain.context.state === "closed") {
      chains.delete(chain);
      chainByContext.delete(chain.context);
      chain.inputs.clear();
      return;
    }
    if (!equalizerActive()) {
      setDirect(chain);
      return;
    }
    const shape = bandShape();
    if (chain.mode === "filters" && chain.shape === shape) {
      for (let i = 0; i < chain.filters.length; i++) chain.filters[i].gain.value = bands[i].gain;
      return;
    }
    let nodes;
    try {
      nodes = bands.map((band) => {
        const node = chain.context.createBiquadFilter();
        node.type = band.type;
        node.frequency.value = band.frequency;
        if (band.type === "peaking" && node.Q) node.Q.value = BAND_Q;
        node.gain.value = band.gain;
        return node;
      });
    } catch (error) {
      debug("equalizer", "could not create filters:", error?.name, error?.message);
      setDirect(chain);
      return;
    }
    for (let i = 0; i < nodes.length; i++) {
      if (i + 1 < nodes.length) nodes[i].connect(nodes[i + 1]);
      else nodes[i].connect(chain.context.destination);
    }
    for (const source of chain.inputs) {
      disconnect(source);
      source.connect(nodes[0]);
    }
    for (const filter of chain.filters) disconnect(filter);
    chain.filters = nodes;
    chain.mode = "filters";
    chain.shape = shape;
  }
  function updateChains() {
    for (const chain of [...chains]) syncChain(chain);
  }
  function getChain(context) {
    let chain = chainByContext.get(context);
    if (chain && chain.context.state === "closed") {
      chains.delete(chain);
      chain = null;
    }
    if (chain) return chain;
    chain = { context, inputs: /* @__PURE__ */ new Set(), filters: [], mode: "none", shape: "" };
    chainByContext.set(context, chain);
    chains.add(chain);
    return chain;
  }
  function connectEqualizer(context, source) {
    const chain = getChain(context);
    syncChain(chain);
    if (chain.inputs.has(source)) return;
    chain.inputs.add(source);
    connectSource(chain, source);
  }
  function disconnectEqualizer(context, source) {
    const chain = chainByContext.get(context);
    if (chain) {
      chain.inputs.delete(source);
      if (!chain.inputs.size) {
        for (const filter of chain.filters) disconnect(filter);
        chain.filters = [];
        chain.shape = "";
        chain.mode = "none";
        chainByContext.delete(chain.context);
        chains.delete(chain);
      }
    }
    disconnect(source);
  }
  function getElementContext() {
    if (elementContext && elementContext.state !== "closed") return elementContext;
    if (typeof AudioContext === "undefined") return null;
    try {
      elementContext = new AudioContext({ latencyHint: "playback" });
    } catch (error) {
      debug("equalizer", "could not create an audio context:", error?.name, error?.message);
      elementContext = null;
    }
    return elementContext;
  }
  async function resumeContext(context, timeoutMs) {
    if (context.state === "running") return true;
    let timer = 0;
    try {
      await Promise.race([
        Promise.resolve().then(() => context.resume()),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("audio context did not start")), timeoutMs);
        })
      ]);
    } catch (error) {
      debug("equalizer", "audio context did not start:", error?.message || error);
      return false;
    } finally {
      clearTimeout(timer);
    }
    return context.state === "running";
  }
  function resumeElementContext() {
    const context = getElementContext();
    if (!context) return Promise.resolve(false);
    if (context.state === "running") return Promise.resolve(true);
    if (!elementResumePromise) {
      elementResumePromise = resumeContext(context, RESUME_TIMEOUT_MS).finally(() => {
        elementResumePromise = null;
      });
    }
    return elementResumePromise;
  }
  function routeElement(context, element) {
    if (routedElements.has(element)) return true;
    if (typeof context.createMediaElementSource !== "function") return false;
    let source;
    try {
      source = context.createMediaElementSource(element);
    } catch (error) {
      debug("equalizer", "could not route an audio element:", error?.name, error?.message);
      return false;
    }
    routedElements.add(element);
    elementSources.set(element, { context, source });
    try {
      connectEqualizer(context, source);
    } catch (error) {
      debug("equalizer", "could not connect a routed audio element:", error?.name, error?.message);
      disconnectEqualizer(context, source);
      try {
        source.connect(context.destination);
      } catch {
      }
    }
    debug("equalizer", "routed an audio element through Web Audio");
    return true;
  }
  function routeAudioElement(element) {
    const context = elementContext;
    if (!context || context.state !== "running") return false;
    return routeElement(context, element);
  }
  function releaseAudioElement(element) {
    const entry = elementSources.get(element);
    if (!entry) return;
    elementSources.delete(element);
    disconnectEqualizer(entry.context, entry.source);
  }
  function hasAudioSource(element) {
    return Boolean(element.getAttribute?.("src") || element.currentSrc || element.src);
  }
  function routeMainElement() {
    if (routedElements.has(audio)) {
      return resumeElementContext().then((running2) => {
        if (!running2) debug("equalizer", "the audio context did not resume");
        return true;
      });
    }
    if (mainRoutePromise) return mainRoutePromise;
    mainRoutePromise = (async () => {
      const running2 = await resumeElementContext();
      if (!running2) return false;
      const context = elementContext;
      return context ? routeElement(context, audio) : false;
    })().finally(() => {
      mainRoutePromise = null;
    });
    return mainRoutePromise;
  }
  function afterEqualizerChange() {
    updateChains();
    if (featureAvailable() && !routedElements.has(audio) && hasAudioSource(audio)) {
      routeMainElement().catch((error) => debug("equalizer", "could not route the active audio:", error?.message || error));
    }
  }
  function setSpotifyEnabled(enabled2) {
    if (spotifyEnabled === enabled2) return;
    spotifyEnabled = enabled2;
    debug("equalizer", `Spotify equalizer ${enabled2 ? "on" : "off"}`);
    afterEqualizerChange();
  }
  async function readEnabled(api) {
    const prefs = api.prefs;
    if (!prefs || typeof prefs.get !== "function") return;
    try {
      const result = await prefs.get({ key: ENABLED_PREF });
      const value = result?.entries?.[ENABLED_PREF]?.bool;
      if (typeof value === "boolean") setSpotifyEnabled(value);
    } catch (error) {
      debug("equalizer", "could not read the enabled state:", error?.message || error);
    }
  }
  async function refreshBands(api = getApi()) {
    if (!api || typeof api.getFilters !== "function") return;
    const list = await api.getFilters();
    if (!Array.isArray(list)) return;
    const next = [];
    for (const item of list) {
      if (!item || typeof item.key !== "string" || !FILTER_TYPES.has(item.type)) continue;
      const frequency = Number(item.frequency);
      if (!Number.isFinite(frequency) || frequency <= 0) continue;
      const gain = Number(item.gain);
      next.push({ key: item.key, frequency, type: item.type, gain: Number.isFinite(gain) ? gain : 0 });
    }
    bands = next;
    afterEqualizerChange();
  }
  function scheduleRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    Promise.resolve().then(async () => {
      refreshQueued = false;
      try {
        await refreshBands();
      } catch (error) {
        logWarn("equalizer: could not reload the bands", error);
      }
    });
  }
  function subscribeGainChanges(api) {
    const prefs = api.prefs;
    if (!prefs || typeof prefs.sub !== "function") return;
    for (const band of bands) {
      try {
        prefs.sub({ key: band.key }, scheduleRefresh);
      } catch (error) {
        debug("equalizer", "could not watch a band:", error?.message || error);
      }
    }
  }
  async function setupEqualizer() {
    const api = getApi();
    if (!api) {
      debug("equalizer", "EqualizerAPI is not available on this Spotify build");
      return;
    }
    if (typeof api.isSupported === "function") {
      let ok = false;
      try {
        ok = api.isSupported();
      } catch (error) {
        debug("equalizer", "isSupported failed:", error?.message || error);
      }
      if (!ok) {
        debug("equalizer", "the built-in equalizer is not supported on this Spotify build");
        return;
      }
    }
    if (typeof api.subscribeToEnabledState === "function") {
      try {
        api.subscribeToEnabledState((enabled2) => setSpotifyEnabled(Boolean(enabled2)));
      } catch (error) {
        logWarn("equalizer: could not watch the enabled state", error);
      }
    }
    const enabledRead = readEnabled(api);
    supported = true;
    await refreshBands(api);
    subscribeGainChanges(api);
    await enabledRead;
    debug("equalizer", `ready: Spotify equalizer ${spotifyEnabled ? "on" : "off"}, ${bands.length} bands`);
  }
  function onAudioPlay() {
    if (!featureAvailable()) return;
    if (!routedElements.has(audio)) {
      routeMainElement().catch((error) => debug("equalizer", "could not route the playing audio:", error?.message || error));
      return;
    }
    resumeElementContext().catch(() => {
    });
  }
  function waitUntilReady() {
    if (ready) return Promise.resolve();
    return new Promise((resolve) => {
      let done = false;
      let timer = 0;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve();
      };
      timer = setTimeout(finish, READY_TIMEOUT_MS);
      readyPromise.then(finish);
    });
  }
  function initEqualizer() {
    if (initialized) return readyPromise;
    initialized = true;
    readyPromise = new Promise((resolve) => {
      resolveReady = resolve;
    });
    audio.addEventListener?.("play", onAudioPlay);
    setupEqualizer().catch((error) => logWarn("equalizer setup failed", error)).finally(() => {
      ready = true;
      resolveReady?.();
    });
    return readyPromise;
  }
  function equalizerConfigChanged() {
    afterEqualizerChange();
  }
  async function prepareMainEqualizer() {
    if (!config.equalizerEnabled) return false;
    if (!initialized) initEqualizer();
    await waitUntilReady();
    if (!featureAvailable()) return false;
    return routeMainElement();
  }
  var ENABLED_PREF, READY_TIMEOUT_MS, RESUME_TIMEOUT_MS, BAND_Q, FILTER_TYPES, initialized, readyPromise, resolveReady, ready, supported, spotifyEnabled, bands, elementContext, elementResumePromise, mainRoutePromise, chains, chainByContext, routedElements, elementSources, refreshQueued;
  var init_equalizer = __esm({
    "src/playback/equalizer.js"() {
      init_config();
      init_log();
      init_state();
      ENABLED_PREF = "audio.equalizer_v2";
      READY_TIMEOUT_MS = 1e3;
      RESUME_TIMEOUT_MS = 1500;
      BAND_Q = 1;
      FILTER_TYPES = /* @__PURE__ */ new Set(["lowshelf", "peaking", "highshelf"]);
      initialized = false;
      readyPromise = null;
      resolveReady = null;
      ready = false;
      supported = false;
      spotifyEnabled = false;
      bands = [];
      elementContext = null;
      elementResumePromise = null;
      mainRoutePromise = null;
      chains = /* @__PURE__ */ new Set();
      chainByContext = /* @__PURE__ */ new WeakMap();
      routedElements = /* @__PURE__ */ new WeakSet();
      elementSources = /* @__PURE__ */ new WeakMap();
      refreshQueued = false;
    }
  });

  // src/playback/mse.js
  function createMseSink({ expectedSec, onAttached, onError, onBlocked }) {
    const MAX_APPEND_BYTES = 512 * 1024;
    let mediaSource = null;
    let buffer = null;
    let objectUrl = "";
    let pending2 = [];
    let stalled = null;
    let blocked = false;
    let ended = false;
    let dead = false;
    let appended = 0;
    let updates = 0;
    function fail(error) {
      (error?.streamUnsupported ? debug : debugError)("mse", "failed:", error?.name, error?.message, "|", audioStateText(audio), "| audio.error:", audio.error?.code, audio.error?.message);
      dead = true;
      pending2 = [];
      stalled = null;
      onError(error);
    }
    function applyDuration() {
      if (!expectedSec || mediaSource.readyState !== "open") return;
      if (Number.isFinite(mediaSource.duration) && mediaSource.duration >= expectedSec) return;
      try {
        mediaSource.duration = expectedSec;
      } catch {
      }
    }
    function pump() {
      if (dead || !buffer || buffer.updating || mediaSource.readyState !== "open") return;
      if (!stalled && !pending2.length) {
        if (ended) {
          try {
            debug("mse", `endOfStream (${appended} appends), ${audioStateText(audio)}`);
            mediaSource.endOfStream();
          } catch (error) {
            logWarn("endOfStream failed", error);
          }
        }
        return;
      }
      let chunk = stalled;
      if (!chunk) {
        let count = 0;
        let size = 0;
        while (count < pending2.length && size < MAX_APPEND_BYTES) size += pending2[count++].byteLength;
        chunk = new Uint8Array(size);
        let offset = 0;
        for (const part of pending2.splice(0, count)) {
          chunk.set(part, offset);
          offset += part.byteLength;
        }
      }
      try {
        buffer.appendBuffer(chunk);
        if (appended++ < 3) debug("mse", `append #${appended}: ${chunk.byteLength} bytes`);
        stalled = null;
        blocked = false;
      } catch (error) {
        if (error?.name !== "QuotaExceededError") {
          debugError("mse", `appendBuffer #${appended + 1} (${chunk.byteLength} bytes) threw`, error);
          fail(error);
          return;
        }
        debug("mse", "buffer full, waiting for playback to advance");
        stalled = chunk;
        if (!blocked) {
          blocked = true;
          onBlocked?.();
        }
      }
    }
    return {
      start(mime) {
        if (dead || mediaSource) return;
        debug("mse", `start: ${mime}, supported: ${typeof MediaSource !== "undefined" && MediaSource.isTypeSupported(mime)}`);
        if (typeof MediaSource === "undefined" || !MediaSource.isTypeSupported(mime)) {
          const error = new Error(`MediaSource does not support ${mime}`);
          error.streamUnsupported = true;
          fail(error);
          return;
        }
        mediaSource = new MediaSource();
        objectUrl = URL.createObjectURL(mediaSource);
        mediaSource.addEventListener("sourceopen", () => {
          if (dead || buffer) return;
          try {
            buffer = mediaSource.addSourceBuffer(mime);
          } catch (error) {
            debugError("mse", "addSourceBuffer threw", error);
            fail(error);
            return;
          }
          debug("mse", `sourceopen: SourceBuffer created, mode ${buffer.mode}`);
          buffer.addEventListener("updateend", () => {
            if (updates++ < 3) debug("mse", `updateend #${updates}: ${audioStateText(audio)}`);
            applyDuration();
            pump();
          });
          buffer.addEventListener("error", () => fail(new Error("SourceBuffer error")));
          pump();
        });
        audio.src = objectUrl;
        onAttached();
      },
      append(chunk) {
        if (dead) return;
        pending2.push(chunk);
        pump();
      },
      end() {
        ended = true;
        pump();
      },
      // Retries a refused chunk. Called while playback advances.
      poke() {
        if (blocked) pump();
      },
      isBlocked: () => blocked,
      // True once everything has been handed to the browser, so that nothing is left to wait for.
      isComplete: () => ended && !stalled && !pending2.length && Boolean(buffer) && !buffer.updating,
      dispose() {
        dead = true;
        pending2 = [];
        stalled = null;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }
    };
  }
  var init_mse = __esm({
    "src/playback/mse.js"() {
      init_state();
      init_util();
      init_log();
    }
  });

  // src/playback/pcm.js
  function getPcmContext(sampleRate) {
    if (pcmContext && pcmContext.state !== "closed" && pcmContext.sampleRate === sampleRate) return pcmContext;
    pcmContext?.close().catch(() => {
    });
    pcmContext = new AudioContext({ sampleRate, latencyHint: "playback" });
    return pcmContext;
  }
  function createPcmEngine({ onEnded, onTick } = {}) {
    const blocks = [];
    const sources = /* @__PURE__ */ new Set();
    const waiters = [];
    let totalFrames = 0;
    let sampleRate = 0;
    let channels = 0;
    let context = null;
    let gain = null;
    let timer = 0;
    let complete = false;
    let wantPlay = false;
    let running2 = false;
    let stalled = false;
    let finished = false;
    let disposed = false;
    let anchor = 0;
    let basePosition = 0;
    let nextBlock = 0;
    let volume = 1;
    let muted = false;
    const decodedEnd = () => sampleRate ? totalFrames / sampleRate : 0;
    const applyGain = () => {
      if (gain) gain.gain.value = muted ? 0 : volume;
    };
    function position() {
      if (!running2) return basePosition;
      return Math.max(basePosition, Math.min(context.currentTime - anchor, decodedEnd()));
    }
    function stopSources() {
      for (const source of sources) {
        source.onended = null;
        try {
          source.stop();
        } catch {
        }
        source.disconnect();
      }
      sources.clear();
    }
    function blockIndexAt(frame) {
      let low = 0;
      let high = blocks.length - 1;
      while (low < high) {
        const middle = low + high + 1 >> 1;
        if (blocks[middle].start <= frame) low = middle;
        else high = middle - 1;
      }
      return low;
    }
    function toAudioBuffer(block) {
      const frames = block.pcm.length / block.channels;
      const buffer = context.createBuffer(block.channels, frames, sampleRate);
      for (let c = 0; c < block.channels; c++) {
        const data = buffer.getChannelData(c);
        for (let i = 0, j = c; i < frames; i++, j += block.channels) data[i] = block.pcm[j] / 32768;
      }
      return buffer;
    }
    function schedule(index, when, offset) {
      const source = context.createBufferSource();
      source.buffer = toAudioBuffer(blocks[index]);
      source.connect(gain);
      source.onended = () => {
        sources.delete(source);
        source.disconnect();
        pump();
      };
      sources.add(source);
      source.start(when, offset);
    }
    function pump() {
      if (!running2 || disposed) return;
      const now = context.currentTime;
      while (nextBlock < blocks.length) {
        const when = anchor + blocks[nextBlock].start / sampleRate;
        if (when > now + PCM_LOOKAHEAD_SEC) break;
        if (when < now - 0.05) {
          startAt(Math.min(now - anchor, decodedEnd()));
          return;
        }
        schedule(nextBlock, Math.max(when, now), 0);
        nextBlock++;
      }
    }
    function done() {
      stopSources();
      running2 = false;
      stalled = false;
      wantPlay = false;
      finished = true;
      basePosition = decodedEnd();
      onEnded?.();
    }
    function startAt(seconds) {
      stopSources();
      running2 = false;
      stalled = false;
      finished = false;
      const end2 = decodedEnd();
      basePosition = Math.min(Math.max(seconds, 0), end2);
      if (!blocks.length) return;
      if (basePosition >= end2 - 5e-3) {
        if (complete) done();
        else stalled = true;
        return;
      }
      const index = blockIndexAt(Math.floor(basePosition * sampleRate));
      const when = context.currentTime + PCM_START_DELAY_SEC;
      anchor = when - basePosition;
      schedule(index, when, basePosition - blocks[index].start / sampleRate);
      nextBlock = index + 1;
      running2 = true;
      pump();
    }
    function tick4() {
      if (disposed) return;
      if (running2) {
        if (context.currentTime - anchor >= decodedEnd() - 5e-3 && nextBlock >= blocks.length) {
          if (complete) {
            done();
          } else {
            stopSources();
            running2 = false;
            stalled = true;
            basePosition = decodedEnd();
          }
        } else {
          pump();
        }
      }
      onTick?.();
    }
    function init(block) {
      try {
        context = getPcmContext(block.sampleRate);
        gain = context.createGain();
        connectEqualizer(context, gain);
      } catch (error) {
        error.streamUnsupported = true;
        throw error;
      }
      sampleRate = block.sampleRate;
      channels = block.channels;
      applyGain();
      timer = setInterval(tick4, PCM_TICK_MS);
      for (const waiter of waiters.splice(0)) waiter.resolve();
    }
    async function resumeContext2() {
      if (context.state === "running") return;
      const unsupported = () => {
        const error = new Error("the audio context did not start");
        error.streamUnsupported = true;
        return error;
      };
      let timeout = 0;
      try {
        await Promise.race([
          context.resume(),
          new Promise((resolve, reject) => {
            timeout = setTimeout(() => reject(unsupported()), PCM_RESUME_TIMEOUT_MS);
          })
        ]);
      } finally {
        clearTimeout(timeout);
      }
      if (context.state !== "running") throw unsupported();
    }
    async function play() {
      if (disposed) throw abortError();
      wantPlay = true;
      if (finished) {
        finished = false;
        basePosition = 0;
      }
      if (!context) await new Promise((resolve, reject) => waiters.push({ resolve, reject }));
      await resumeContext2();
      if (disposed) throw abortError();
      if (wantPlay && !running2) startAt(basePosition);
    }
    function pause() {
      wantPlay = false;
      if (running2) {
        basePosition = position();
        stopSources();
        running2 = false;
      }
      stalled = false;
    }
    function seek(seconds) {
      finished = false;
      const target = Number.isFinite(seconds) ? seconds : 0;
      if (wantPlay) startAt(target);
      else basePosition = Math.min(Math.max(target, 0), decodedEnd());
    }
    function addBlock(block) {
      if (disposed) return;
      if (!context) init(block);
      else if (block.sampleRate !== sampleRate || block.channels !== channels) throw new Error("the decoded stream changes its format");
      blocks.push({ start: totalFrames, pcm: block.pcm, channels });
      totalFrames += block.pcm.length / channels;
      if (wantPlay && !running2) startAt(basePosition);
      else pump();
    }
    function end() {
      complete = true;
      if (stalled && wantPlay && basePosition >= decodedEnd() - 5e-3) done();
    }
    function dispose() {
      if (disposed) return;
      disposed = true;
      clearInterval(timer);
      stopSources();
      try {
        if (context && gain) disconnectEqualizer(context, gain);
        else gain?.disconnect();
      } catch {
      }
      running2 = false;
      wantPlay = false;
      for (const waiter of waiters.splice(0)) waiter.reject(abortError());
    }
    return {
      get currentTime() {
        return position();
      },
      set currentTime(seconds) {
        seek(seconds);
      },
      get paused() {
        return !wantPlay;
      },
      get ended() {
        return finished;
      },
      // Only known once everything has been decoded (the callers then use the length of the track).
      get duration() {
        return complete ? decodedEnd() : NaN;
      },
      // One range: everything that has been decoded so far.
      get buffered() {
        const decoded = decodedEnd();
        return { length: decoded > 0 ? 1 : 0, start: () => 0, end: () => decoded };
      },
      get volume() {
        return volume;
      },
      set volume(value) {
        volume = value;
        applyGain();
      },
      get muted() {
        return muted;
      },
      set muted(value) {
        muted = Boolean(value);
        applyGain();
      },
      play,
      pause,
      addBlock,
      end,
      dispose,
      isComplete: () => complete
    };
  }
  function createPcmSink({ onAttached, onError }) {
    let engine = null;
    let dead = false;
    function fail(error) {
      (error?.streamUnsupported ? debug : debugError)("pcm", "failed:", error?.name, error?.message);
      dead = true;
      onError(error);
    }
    return {
      start() {
        if (dead || engine) return;
        if (typeof AudioContext === "undefined") {
          const error = new Error("Web Audio is not available");
          error.streamUnsupported = true;
          fail(error);
          return;
        }
        engine = createPcmEngine({ onEnded: handlePlayerEnded, onTick: () => updatePositionState(false) });
        runtime.player = engine;
        debug("pcm", "start: decoded audio is played through Web Audio");
        onAttached();
      },
      append(block) {
        if (dead || !engine) return;
        try {
          engine.addBlock(block);
        } catch (error) {
          fail(error);
        }
      },
      end() {
        if (!dead) engine?.end();
      },
      poke() {
      },
      isBlocked: () => false,
      isComplete: () => Boolean(engine?.isComplete()),
      dispose() {
        dead = true;
        engine?.dispose();
      }
    };
  }
  var PCM_LOOKAHEAD_SEC, PCM_TICK_MS, PCM_START_DELAY_SEC, PCM_RESUME_TIMEOUT_MS, pcmContext;
  var init_pcm = __esm({
    "src/playback/pcm.js"() {
      init_equalizer();
      init_events();
      init_media_session();
      init_state();
      init_util();
      PCM_LOOKAHEAD_SEC = 8;
      PCM_TICK_MS = 200;
      PCM_START_DELAY_SEC = 0.03;
      PCM_RESUME_TIMEOUT_MS = 2500;
      pcmContext = null;
    }
  });

  // src/playback/stream.js
  function createStreamSink(options) {
    let impl = null;
    return {
      start(mime) {
        if (impl) return;
        impl = mime === PCM_STREAM_MIME ? createPcmSink(options) : createMseSink(options);
        impl.start(mime);
      },
      append: (chunk) => impl?.append(chunk),
      end: () => impl?.end(),
      poke: () => impl?.poke(),
      isBlocked: () => Boolean(impl?.isBlocked()),
      isComplete: () => Boolean(impl?.isComplete()),
      dispose: () => impl?.dispose()
    };
  }
  function streamTrack(track, token, onProgress) {
    return new Promise((resolve, reject) => {
      const job2 = getAudioJob(track);
      if (onProgress) job2.listeners.add(onProgress);
      let settled = false;
      const watchdog = setTimeout(() => {
        if (!settled) debugError("stream", `no playback 10 s after the start: ${audioStateText(audio)}, paused ${audio.paused}`);
      }, 1e4);
      const settle = (fn, value) => {
        if (settled) return;
        settled = true;
        clearTimeout(watchdog);
        fn(value);
      };
      const sink = createStreamSink({
        expectedSec: (track.durationMs ?? 0) / 1e3,
        onAttached: async () => {
          if (runtime.player === audio) await prepareMainEqualizer().catch(() => false);
          if (token !== runtime.playToken) return;
          syncVolume();
          debug("stream", "play() called");
          runtime.player.play().then(
            () => {
              debug("stream", `play() resolved: ${audioStateText(runtime.player)}`);
              settle(resolve);
            },
            (error) => {
              (error?.streamUnsupported ? debug : debugError)("stream", "play() rejected:", error?.name, error?.message);
              settle(reject, error);
            }
          );
        },
        onError: (error) => {
          if (!settled) settle(reject, error);
          else logError("stream error", error);
        },
        onBlocked: () => switchIfBlocked()
      });
      runtime.activeStream = { job: job2, sink, track, token, cancel: () => settle(reject, abortError()) };
      function switchIfBlocked() {
        if (settled && job2.finished && sink.isBlocked() && runtime.activeStream?.sink === sink) switchToBlob(track, token);
      }
      job2.sinks.add(sink);
      if (job2.mime) sink.start(job2.mime);
      for (const chunk of job2.parts) sink.append(chunk);
      if (job2.finished) sink.end();
      job2.promise.then(
        () => switchIfBlocked(),
        (error) => {
          if (!settled) {
            settle(reject, error);
            return;
          }
          if (token !== runtime.playToken || error?.name === "AbortError") return;
          notify(t("playFailed", error?.message || error), true);
          stopTrackAfterError();
        }
      );
    });
  }
  function detachStream() {
    if (!runtime.activeStream) return;
    const { job: job2, sink, cancel } = runtime.activeStream;
    runtime.activeStream = null;
    job2.sinks.delete(sink);
    sink.dispose();
    runtime.player = audio;
    cancel();
  }
  function switchToBlob(track, token, position = runtime.player.currentTime) {
    const url = peekAudioUrl(track);
    if (!url || token !== runtime.playToken) return false;
    const wasPlaying = !runtime.player.paused;
    const switchedAt = performance.now();
    detachStream();
    const equalizerReady = wasPlaying ? prepareMainEqualizer().catch(() => false) : Promise.resolve(false);
    audio.src = url;
    audio.addEventListener(
      "loadedmetadata",
      async () => {
        if (token !== runtime.playToken) return;
        audio.currentTime = wasPlaying ? position + (performance.now() - switchedAt) / 1e3 : position;
        if (!wasPlaying) return;
        await equalizerReady;
        if (token !== runtime.playToken) return;
        audio.play().catch(() => {
        });
      },
      { once: true }
    );
    return true;
  }
  function seekAudio(seconds) {
    if (runtime.activeStream && !runtime.activeStream.sink.isComplete()) {
      const ranges = runtime.player.buffered;
      let inside = false;
      for (let i = 0; i < ranges.length; i++) {
        if (seconds >= ranges.start(i) && seconds <= ranges.end(i)) inside = true;
      }
      if (!inside) {
        if (runtime.activeStream.job.finished && switchToBlob(runtime.activeStream.track, runtime.activeStream.token, seconds)) return;
        if (ranges.length) {
          const first2 = ranges.start(0);
          seconds = Math.min(Math.max(seconds, first2), Math.max(first2, ranges.end(ranges.length - 1) - 1));
        }
      }
    }
    runtime.player.currentTime = seconds;
  }
  function trackDurationSec() {
    return Number.isFinite(runtime.player.duration) ? runtime.player.duration : (state.current?.durationMs ?? 0) / 1e3;
  }
  var init_stream4 = __esm({
    "src/playback/stream.js"() {
      init_i18n();
      init_audio_cache();
      init_control();
      init_equalizer();
      init_events();
      init_mse();
      init_pcm();
      init_state();
      init_aac();
      init_util();
      init_log();
    }
  });

  // src/playback/media-session.js
  function setupMediaSessionHandlers() {
    if (!("mediaSession" in navigator)) return;
    const handlers = {
      play: () => {
        if (state.status === "paused") Spicetify.Player.play();
      },
      pause: () => {
        if (state.status === "playing") Spicetify.Player.pause();
      },
      nexttrack: () => skipNext(),
      previoustrack: () => {
        runtime.userSkipAt = Date.now();
        Spicetify.Player.back();
      },
      seekto: (details) => {
        if ((state.status === "playing" || state.status === "paused") && Number.isFinite(details?.seekTime)) seekSpotify(details.seekTime);
      }
    };
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
      }
    }
  }
  function updatePositionState(force) {
    if (!("mediaSession" in navigator) || !state.current) return;
    const now = Date.now();
    if (!force && now - positionStateAt < 1e3) return;
    const duration = trackDurationSec();
    if (!(duration > 0) || !Number.isFinite(duration)) return;
    positionStateAt = now;
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: 1,
        position: Math.min(Math.max(spotifyPosition(), 0), duration)
      });
    } catch {
    }
  }
  function syncMediaSession() {
    if (!("mediaSession" in navigator)) return;
    const track = state.current;
    try {
      if (!track || state.status === "idle") {
        if (mediaSessionKey !== null) {
          navigator.mediaSession.metadata = null;
          mediaSessionKey = null;
        }
        navigator.mediaSession.playbackState = "none";
        return;
      }
      const key = trackKey(track);
      if (key !== mediaSessionKey) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artists.join(", "),
          album: track.album || providers[track.provider].label,
          artwork: track.thumbnail ? [{ src: track.thumbnail, sizes: "226x226" }] : []
        });
        mediaSessionKey = key;
      }
      navigator.mediaSession.playbackState = state.status === "playing" ? "playing" : "paused";
      updatePositionState(true);
    } catch {
    }
  }
  function initMediaSession() {
    setupMediaSessionHandlers();
  }
  var mediaSessionKey, positionStateAt;
  var init_media_session = __esm({
    "src/playback/media-session.js"() {
      init_audio_cache();
      init_control();
      init_state();
      init_stream4();
      init_providers();
      mediaSessionKey = null;
      positionStateAt = 0;
    }
  });

  // src/images.js
  function loadImage(img, url) {
    img.dataset.wanted = url || "";
    if (!url) {
      img.removeAttribute("src");
      return;
    }
    if (imageCache.has(url)) {
      img.src = imageCache.get(url);
      return;
    }
    img.onerror = async () => {
      if (img.dataset.fallback === url) return;
      img.dataset.fallback = url;
      try {
        const res = await curlFetch(url);
        const blobUrl = URL.createObjectURL(await res.blob());
        imageCache.set(url, blobUrl);
        if (img.dataset.wanted === url) img.src = blobUrl;
      } catch {
      }
    };
    img.src = url;
  }
  function setCover(ui, url) {
    if (ui.lastCoverUrl === url) return;
    ui.lastCoverUrl = url;
    ui.cover.removeAttribute("data-fallback");
    loadImage(ui.cover, url);
  }
  var imageCache;
  var init_images = __esm({
    "src/images.js"() {
      init_curl();
      imageCache = /* @__PURE__ */ new Map();
    }
  });

  // src/placeholders/accent.js
  function rgbToHsv(r, g, b) {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h2 = 0;
    if (d) {
      if (max === r) h2 = ((g - b) / d + 6) % 6;
      else if (max === g) h2 = (b - r) / d + 2;
      else h2 = (r - g) / d + 4;
    }
    return { h: h2 * 60, s: max ? d / max : 0, v: max / 255 };
  }
  function accentOf(data) {
    const BUCKETS = 24;
    const buckets = Array.from({ length: BUCKETS }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
    const plain = { w: 0, r: 0, g: 0, b: 0 };
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      if (a < 128) continue;
      const { h: h2, s, v } = rgbToHsv(r, g, b);
      if (v < 0.15) continue;
      plain.w++;
      plain.r += r;
      plain.g += g;
      plain.b += b;
      if (s < 0.2) continue;
      const bucket = buckets[Math.floor(h2 / 360 * BUCKETS) % BUCKETS];
      const w = s * s * v;
      bucket.w += w;
      bucket.r += r * w;
      bucket.g += g * w;
      bucket.b += b * w;
    }
    const best = buckets.reduce((a, b) => b.w > a.w ? b : a);
    const pick = best.w > 0.5 ? best : plain;
    if (!pick.w) return null;
    let rgb = [pick.r / pick.w, pick.g / pick.w, pick.b / pick.w];
    const top = Math.max(...rgb);
    if (top < 90) rgb = rgb.map((c) => c * 90 / (top || 1));
    return rgb.map((c) => Math.max(0, Math.min(255, Math.round(c))));
  }
  async function decodeCover(url) {
    let source = imageCache.get(url);
    if (!source) {
      source = URL.createObjectURL(await (await curlFetch(url)).blob());
      imageCache.set(url, source);
    }
    const img = new Image();
    img.src = source;
    await img.decode();
    return img;
  }
  async function readAccent(url, letterbox) {
    const img = await decodeCover(url);
    const SIZE = 48;
    const ctx = Object.assign(document.createElement("canvas"), { width: SIZE, height: SIZE }).getContext("2d", { willReadFrequently: true });
    const cropY = letterbox ? img.naturalHeight * 0.125 : 0;
    ctx.drawImage(img, 0, cropY, img.naturalWidth, img.naturalHeight - cropY * 2, 0, 0, SIZE, SIZE);
    return accentOf(ctx.getImageData(0, 0, SIZE, SIZE).data);
  }
  async function accentColor(url, letterbox = false) {
    if (!url) return null;
    if (accentCache.has(url)) return accentCache.get(url);
    let rgb = null;
    try {
      rgb = await Promise.race([readAccent(url, letterbox), new Promise((resolve) => setTimeout(resolve, ACCENT_TIMEOUT_MS, null))]);
    } catch (error) {
      logWarn("could not read the cover colour", error);
    }
    if (rgb) accentCache.set(url, rgb);
    return rgb;
  }
  async function solidPng([r, g, b]) {
    try {
      const canvas = Object.assign(document.createElement("canvas"), { width: 64, height: 64 });
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(0, 0, 64, 64);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
  async function fetchCoverImage(url) {
    const res = await curlFetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const objectUrl = URL.createObjectURL(await res.blob());
    try {
      const img = new Image();
      img.src = objectUrl;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }
  async function renderCover({ url, letterbox }) {
    const img = await fetchCoverImage(url);
    const cropY = letterbox ? img.naturalHeight * 0.125 : 0;
    const srcH = img.naturalHeight - cropY * 2;
    const side = Math.min(img.naturalWidth, srcH);
    const sx = (img.naturalWidth - side) / 2;
    const sy = cropY + (srcH - side) / 2;
    const size = Math.min(Math.floor(side), COVER_SIZE);
    const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", COVER_QUALITY));
    return blob ? new Uint8Array(await blob.arrayBuffer()) : null;
  }
  async function coverJpeg(candidates) {
    for (const candidate of candidates) {
      try {
        const jpeg = await Promise.race([renderCover(candidate), new Promise((resolve) => setTimeout(resolve, COVER_TIMEOUT_MS, null))]);
        if (jpeg) return jpeg;
      } catch (error) {
        debug("cover", `candidate failed: ${error?.message || error}`);
      }
    }
    return null;
  }
  var ACCENT_TIMEOUT_MS, accentCache, COVER_SIZE, COVER_QUALITY, COVER_TIMEOUT_MS;
  var init_accent = __esm({
    "src/placeholders/accent.js"() {
      init_images();
      init_curl();
      init_log();
      ACCENT_TIMEOUT_MS = 4e3;
      accentCache = /* @__PURE__ */ new Map();
      COVER_SIZE = 1200;
      COVER_QUALITY = 0.95;
      COVER_TIMEOUT_MS = 4e3;
    }
  });

  // src/placeholders/marker.js
  function parseMarker(text, dirName) {
    let marker;
    try {
      marker = JSON.parse(text);
    } catch {
      return null;
    }
    const path = marker?.path;
    if (marker?.version !== 1 || typeof path !== "string" || !ABSOLUTE_PATH.test(path)) return null;
    return lastSegment(path).toLowerCase() === String(dirName).toLowerCase() ? path : null;
  }
  var MARKER_FILE, ABSOLUTE_PATH, lastSegment;
  var init_marker = __esm({
    "src/placeholders/marker.js"() {
      MARKER_FILE = ".synthesis-placeholders";
      ABSOLUTE_PATH = /^(?:\/|[A-Za-z]:[\\/]|\\\\)/;
      lastSegment = (path) => path.replace(/\\/g, "/").replace(/\/+$/, "").split("/").pop();
    }
  });

  // src/placeholders/folder.js
  function encodeLocalField(value) {
    return Array.from(new TextEncoder().encode(value), (byte) => {
      if (byte === 32) return "+";
      const char = String.fromCharCode(byte);
      return /[A-Za-z0-9\-._~]/.test(char) ? char : "%" + byte.toString(16).toUpperCase().padStart(2, "0");
    }).join("");
  }
  function openHandleDb() {
    return new Promise((resolve, reject) => {
      const request2 = indexedDB.open(HANDLE_DB, 1);
      request2.onupgradeneeded = () => request2.result.createObjectStore("handles");
      request2.onsuccess = () => resolve(request2.result);
      request2.onerror = () => reject(request2.error);
    });
  }
  function deleteHandleDb() {
    return new Promise((resolve) => {
      const request2 = indexedDB.deleteDatabase(HANDLE_DB);
      request2.onsuccess = () => resolve(true);
      request2.onerror = () => {
        logWarn("failed to delete the folder database", request2.error);
        resolve(false);
      };
      request2.onblocked = () => {
        logWarn("deleting the folder database is blocked by an open connection");
        resolve(false);
      };
    });
  }
  async function handleStore(mode, run2) {
    const db = await openHandleDb();
    try {
      return await new Promise((resolve, reject) => {
        const request2 = run2(db.transaction("handles", mode).objectStore("handles"));
        request2.onsuccess = () => resolve(request2.result);
        request2.onerror = () => reject(request2.error);
      });
    } finally {
      db.close();
    }
  }
  async function getPlaceholderDir({ setup = false } = {}) {
    let dir = null;
    try {
      dir = await handleStore("readonly", (store) => store.get("dir"));
      if (dir) {
        let permission = await dir.queryPermission({ mode: "readwrite" });
        if (permission !== "granted") permission = await dir.requestPermission({ mode: "readwrite" });
        if (permission === "granted") return dir;
      }
    } catch (error) {
      logWarn("stored folder is not usable", error);
    }
    notify(config.placeholderFolder ? t("pickFolderAt", config.placeholderFolder) : t(setup ? "pickFolderFirst" : "pickFolder"));
    dir = await window.showDirectoryPicker({ id: "synthesis-saved", mode: "readwrite", startIn: "music" });
    warnIfFolderDiffers(dir);
    try {
      await handleStore("readwrite", (store) => store.put(dir, "dir"));
    } catch (error) {
      logWarn("failed to remember the folder", error);
    }
    return dir;
  }
  function warnIfFolderDiffers(dir) {
    const registeredName = normalizeFolder(config.placeholderFolder).split("/").pop();
    if (registeredName && dir.name !== registeredName) notify(t("folderMismatch", config.placeholderFolder), true);
  }
  async function readFolderMarker(dir) {
    let text;
    try {
      text = await (await (await dir.getFileHandle(MARKER_FILE)).getFile()).text();
    } catch (error) {
      if (error?.name !== "NotFoundError") logWarn("could not read the folder marker", error);
      return { found: false, path: null };
    }
    return { found: true, path: parseMarker(text, dir.name) };
  }
  function localFilesApi() {
    const api = Spicetify.Platform?.LocalFilesAPI;
    const required = ["getIsEnabled", "setIsEnabled", "getSources", "addFolder", "browseForFolder"];
    return api && required.every((name) => typeof api[name] === "function") ? api : null;
  }
  async function setupLocalFiles(knownPath = "") {
    const api = localFilesApi();
    if (!api) return "unsupported";
    const hasFolder = async (path) => {
      const wanted = normalizeFolder(path);
      const sources = await api.getSources();
      return (sources?.folders ?? []).some((folder) => normalizeFolder(folder.path) === wanted);
    };
    const waitForFolder = async (path) => {
      for (let i = 0; i < 10; i++) {
        if (await hasFolder(path)) return true;
        await sleep(500);
      }
      return false;
    };
    try {
      if (!api.getIsEnabled()) {
        api.setIsEnabled(true);
        for (let i = 0; i < 20 && api._hasPendingEnabledChange; i++) await sleep(250);
      }
      const wanted = knownPath || config.placeholderFolder;
      if (wanted && await hasFolder(wanted)) {
        if (wanted !== config.placeholderFolder) saveConfig({ placeholderFolder: wanted });
        return "ready";
      }
      if (knownPath) {
        try {
          await api.addFolder({ path: knownPath });
        } catch (error) {
          logWarn("could not add the folder from the marker", error);
        }
        if (await waitForFolder(knownPath)) {
          saveConfig({ placeholderFolder: knownPath });
          return "added";
        }
        logWarn("the folder from the marker is not listed as a source; asking Spotify for the folder instead");
      }
      notify(t("localFilesPick"));
      const picked = await api.browseForFolder();
      if (!picked?.path) return "cancelled";
      if (!await hasFolder(picked.path)) {
        await api.addFolder({ path: picked.path });
        if (!await waitForFolder(picked.path)) return "failed";
      }
      saveConfig({ placeholderFolder: picked.path });
      return "added";
    } catch (error) {
      logWarn("could not set up local files", error);
      return "failed";
    }
  }
  async function setupPlaceholderFolder() {
    if (!localFilesApi()) return "unsupported";
    let dir;
    try {
      dir = await getPlaceholderDir({ setup: true });
    } catch (error) {
      if (error?.name === "AbortError") return "cancelled";
      if (error?.name === "SecurityError" || error?.name === "NotAllowedError") return "needsClick";
      logWarn("could not get the placeholder folder", error);
      return "failed";
    }
    const marker = await readFolderMarker(dir);
    if (marker.path) return setupLocalFiles(marker.path);
    logWarn(marker.found ? "the folder marker does not fit this folder" : "the chosen folder has no marker");
    const result = await setupLocalFiles();
    if (result === "added") warnIfFolderDiffers(dir);
    return result;
  }
  function pickLocalUri(track, seconds) {
    for (let i = 0; i < 30; i++, seconds++) {
      const uri = localUri(placeholderArtist(track), placeholderAlbum(track), placeholderName(track), seconds);
      const owner = savedTracks[uri];
      if (!owner || trackKey(owner) === trackKey(track)) return { uri, seconds };
    }
    throw new Error("too many saved tracks share this title and length");
  }
  async function findIndexedUri(expected, { album, seconds }) {
    const api = Spicetify.Platform?.LocalFilesAPI;
    if (typeof api?.getTracks !== "function") return null;
    try {
      const tracks = await api.getTracks() ?? [];
      const loose = (track) => track.album?.name === album && Math.round((track.duration?.milliseconds ?? 0) / 1e3) === seconds;
      return (tracks.find((track) => track.uri === expected) ?? tracks.find(loose))?.uri ?? null;
    } catch (error) {
      logWarn("local files index not readable", error);
      return null;
    }
  }
  async function waitForLocalUri(expected, tags) {
    if (typeof Spicetify.Platform?.LocalFilesAPI?.getTracks !== "function") return expected;
    for (const deadline = Date.now() + 15e3; Date.now() < deadline; await sleep(500)) {
      const uri = await findIndexedUri(expected, tags);
      if (uri) return uri;
    }
    return null;
  }
  function knownSeconds(track) {
    const wanted = trackKey(track);
    let uri = null;
    for (const [key, other] of placeholderTracks) if (trackKey(other) === wanted) uri = key;
    uri ??= Object.keys(savedTracks).find((key) => trackKey(savedTracks[key]) === wanted) ?? null;
    const seconds = uri ? Number(uri.split(":").pop()) : NaN;
    return seconds > 0 ? seconds : null;
  }
  var HANDLE_DB, localUri, normalizeFolder;
  var init_folder = __esm({
    "src/placeholders/folder.js"() {
      init_config();
      init_i18n();
      init_marker();
      init_tags();
      init_audio_cache();
      init_saved();
      init_util();
      init_log();
      HANDLE_DB = "synthesis-spicetify";
      localUri = (artist, album, title, seconds) => `spotify:local:${encodeLocalField(artist)}:${encodeLocalField(album)}:${encodeLocalField(title)}:${seconds}`;
      normalizeFolder = (path) => {
        const normalized = String(path || "").replace(/\\/g, "/").replace(/\/+$/, "");
        return /^[a-z]:/i.test(normalized) ? normalized.toLowerCase() : normalized;
      };
    }
  });

  // src/dom.js
  function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key === "class") el.className = value;
      else if (key === "html") el.innerHTML = value;
      else if (key.startsWith("on") && typeof value === "function") el.addEventListener(key.slice(2).toLowerCase(), value);
      else el.setAttribute(key, value === true ? "" : value);
    }
    for (const child of children.flat()) {
      if (child == null || child === false) continue;
      el.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
    return el;
  }
  var svg, setText;
  var init_dom = __esm({
    "src/dom.js"() {
      svg = (path) => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;
      setText = (el, text) => {
        if (el.textContent !== text) el.textContent = text;
      };
    }
  });

  // src/icons.js
  var ICONS;
  var init_icons = __esm({
    "src/icons.js"() {
      init_dom();
      ICONS = {
        play: svg("M3 1.7v12.6a.7.7 0 0 0 1.05.6l10.5-6.3a.7.7 0 0 0 0-1.2L4.05 1.1A.7.7 0 0 0 3 1.7z"),
        plus: svg("M15 7H9V1H7v6H1v2h6v6h2V9h6z"),
        addCircle: svg("M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm11.75 0a.75.75 0 0 1-.75.75H8.75V11a.75.75 0 0 1-1.5 0V8.75H5a.75.75 0 0 1 0-1.5h2.25V5a.75.75 0 0 1 1.5 0v2.25H11a.75.75 0 0 1 .75.75z"),
        back: svg("M11.03.47a.75.75 0 0 1 0 1.06L4.56 8l6.47 6.47a.75.75 0 1 1-1.06 1.06L2.44 8 9.97.47a.75.75 0 0 1 1.06 0z"),
        chevronRight: svg("M4.97.47a.75.75 0 0 0 0 1.06L11.44 8l-6.47 6.47a.75.75 0 1 0 1.06 1.06L13.56 8 6.03.47a.75.75 0 0 0-1.06 0z"),
        savePlaylist: svg("M1 2h9v1.5H1zM1 6.25h9v1.5H1zM1 10.5h5v1.5H1zM12 8v2.5h2.5V12H12v2.5h-1.5V12H8v-1.5h2.5V8z"),
        playNext: svg("M1 2h9v1.5H1zM1 6.25h9v1.5H1zM1 10.5h5v1.5H1zM10 9.5v5l4.5-2.5z"),
        more: svg("M3 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm6.5 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"),
        clock: svg("M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-4.75a.75.75 0 0 1 .75.75v3.54l1.7 1.05a.75.75 0 0 1-.8 1.27l-2.05-1.26a.75.75 0 0 1-.35-.64V4A.75.75 0 0 1 8 3.25z"),
        close: svg("M2.47 2.47a.75.75 0 0 1 1.06 0L8 6.94l4.47-4.47a.75.75 0 1 1 1.06 1.06L9.06 8l4.47 4.47a.75.75 0 1 1-1.06 1.06L8 9.06l-4.47 4.47a.75.75 0 0 1-1.06-1.06L6.94 8 2.47 3.53a.75.75 0 0 1 0-1.06z"),
        expand: svg("M6.53 9.47a.75.75 0 0 1 0 1.06l-2.72 2.72h1.018a.75.75 0 0 1 0 1.5H1.25v-3.579a.75.75 0 0 1 1.5 0v1.518l2.72-2.72a.75.75 0 0 1 1.06 0zm2.94-2.94a.75.75 0 0 1 0-1.06l2.72-2.72h-1.018a.75.75 0 1 1 0-1.5h3.578v3.579a.75.75 0 0 1-1.5 0V3.81l-2.72 2.72a.75.75 0 0 1-1.06 0z"),
        external: svg("M7 2v1.5H3.5v9h9V9H14v5.5H2V2zM9 1h6v6h-1.5V3.56L8.53 8.53 7.47 7.47l4.97-4.97H9z")
      };
    }
  });

  // src/placeholders/picker.js
  function closePicker() {
    picker?.remove();
    picker = null;
    if (pickerAnchor) {
      pickerAnchor.setAttribute("aria-expanded", "false");
      pickerAnchor.closest(".ss-actions")?.classList.remove("ss-menu-open");
      pickerAnchor = null;
    }
    document.removeEventListener("mousedown", onPickerOutside, true);
    document.removeEventListener("keydown", onPickerKey, true);
    document.removeEventListener("scroll", onPickerScroll, true);
  }
  function attachPicker(popup, anchor) {
    picker = popup;
    pickerAnchor = anchor;
    anchor.setAttribute("aria-expanded", "true");
    anchor.closest(".ss-actions")?.classList.add("ss-menu-open");
    document.body.append(popup);
    document.addEventListener("mousedown", onPickerOutside, true);
    document.addEventListener("keydown", onPickerKey, true);
    document.addEventListener("scroll", onPickerScroll, true);
  }
  function onPickerOutside(event) {
    if (picker && !picker.contains(event.target) && !pickerAnchor?.contains(event.target)) closePicker();
  }
  function onPickerScroll(event) {
    if (picker && !picker.contains(event.target)) closePicker();
  }
  function onPickerKey(event) {
    if (!picker) return;
    if (event.key === "Escape") {
      const anchor = pickerAnchor;
      closePicker();
      anchor?.focus();
    } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && picker.classList.contains("ss-menu")) {
      const items = [...picker.querySelectorAll(".ss-menu-item")];
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(items.indexOf(document.activeElement) + step + items.length) % items.length]?.focus();
      event.preventDefault();
    }
  }
  function toggleActionMenu(track, anchor) {
    if (picker && pickerAnchor === anchor) {
      closePicker();
      return;
    }
    openActionMenu(track, anchor);
  }
  function openActionMenu(track, anchor) {
    closePicker();
    const entries2 = isSpotify(track) || config.playbackEnabled ? [
      { icon: ICONS.playNext, label: t("playNext"), run: () => addToQueue(track, { next: true }) },
      { icon: ICONS.plus, label: t("addQueue"), run: () => addToQueue(track) },
      { icon: ICONS.savePlaylist, label: t("saveToPlaylist"), run: () => openPlaylistPicker(track, anchor) }
    ] : [];
    entries2.push({ icon: ICONS.external, label: t(isSpotify(track) ? "openInSpotify" : "openBrowser"), run: () => openInBrowser(track) });
    const popup = h(
      "div",
      { class: "ss-picker ss-menu", role: "menu" },
      ...entries2.map(
        (entry) => h(
          "button",
          {
            class: "ss-menu-item",
            role: "menuitem",
            title: entry.label,
            onClick: () => {
              closePicker();
              entry.run();
            }
          },
          h("span", { class: "ss-menu-icon", html: entry.icon }),
          h("span", { class: "ss-menu-label" }, entry.label)
        )
      )
    );
    attachPicker(popup, anchor);
    const rect = anchor.getBoundingClientRect();
    const width = popup.offsetWidth;
    const height = popup.offsetHeight;
    const below = rect.bottom + 4;
    const top = below + height > window.innerHeight - 8 ? rect.top - 4 - height : below;
    popup.style.left = `${Math.max(8, Math.min(window.innerWidth - width - 8, rect.right - width))}px`;
    popup.style.top = `${Math.max(8, top)}px`;
    popup.querySelector(".ss-menu-item")?.focus();
  }
  function currentPlaylist() {
    const match = (Spicetify.Platform.History.location?.pathname || "").match(/^\/playlist\/([A-Za-z0-9]+)/);
    return match ? { uri: `spotify:playlist:${match[1]}`, name: t("currentPlaylist") } : null;
  }
  async function listPlaylists() {
    const api = Spicetify.Platform?.RootlistAPI;
    if (typeof api?.getContents !== "function") return [];
    const root = await api.getContents();
    const found = [];
    const walk = (items) => {
      for (const item of items ?? []) {
        if (item.type === "folder") walk(item.items);
        else if (item.type === "playlist" && item.uri) found.push({ uri: item.uri, name: item.name || item.uri });
      }
    };
    walk(root?.items);
    return found;
  }
  async function openPlaylistPicker(track, anchor) {
    closePicker();
    const list = h("div", { class: "ss-picker-list" }, h("div", { class: "ss-picker-note" }, t("loadingPlaylists")));
    const popup = h("div", { class: "ss-picker", role: "menu" }, h("div", { class: "ss-picker-head" }, t("pickPlaylist")), list);
    attachPicker(popup, anchor);
    const rect = anchor.getBoundingClientRect();
    popup.style.left = `${Math.max(8, Math.min(window.innerWidth - 288, rect.right - 280))}px`;
    if (rect.bottom + 4 + 320 > window.innerHeight - 8) {
      popup.style.bottom = `${Math.max(8, window.innerHeight - rect.top + 4)}px`;
    } else {
      popup.style.top = `${Math.max(8, rect.bottom + 4)}px`;
    }
    const choose = (playlist) => {
      closePicker();
      saveTrackToPlaylist(track, playlist).catch((error) => {
        if (error?.name === "AbortError") return;
        logError("saving failed", error);
        notify(t("saveFailed", error?.message || error), true);
      });
    };
    let playlists = [];
    try {
      playlists = await listPlaylists();
    } catch (error) {
      logWarn("failed to list playlists", error);
    }
    if (picker !== popup) return;
    const open = currentPlaylist();
    const entries2 = open ? [open, ...playlists.filter((playlist) => playlist.uri !== open.uri)] : playlists;
    list.replaceChildren(
      ...entries2.length ? entries2.map((playlist) => h("button", { class: "ss-picker-item", title: playlist.name, onClick: () => choose(playlist) }, playlist.name)) : [h("div", { class: "ss-picker-note" }, t("noPlaylists"))]
    );
  }
  var picker, pickerAnchor;
  var init_picker = __esm({
    "src/placeholders/picker.js"() {
      init_config();
      init_dom();
      init_native();
      init_actions();
      init_i18n();
      init_icons();
      init_registry();
      init_providers();
      init_util();
      init_log();
      picker = null;
      pickerAnchor = null;
    }
  });

  // src/placeholders/cleanup.js
  function keyOfLocalUri(uri) {
    const parts = String(uri ?? "").split(":");
    if (parts[0] !== "spotify" || parts[1] !== "local" || parts.length < 6) return null;
    try {
      return keyOfAlbum(decodeURIComponent(parts[3].replace(/\+/g, " ")));
    } catch {
      return null;
    }
  }
  async function collectProtectedTitles() {
    const used = /* @__PURE__ */ new Set();
    const add = (title) => {
      if (title && parsePlaceholderTitle(title)) used.add(String(title).trim());
    };
    const addItem = (item) => {
      const uri = item?.uri;
      if (typeof uri !== "string" || !uri.startsWith("spotify:local:")) return;
      add(keyOfLocalUri(uri));
      add(keyOfItem(item));
    };
    for (const track of [...placeholderTracks.values(), ...Object.values(savedTracks)]) {
      if (providers[track?.provider]) add(placeholderTitle(track));
    }
    const last = loadLastPlayed();
    if (last && providers[last.track.provider]) add(placeholderTitle(last.track));
    addItem(Spicetify.Player.data?.item);
    addItem({ uri: state.placeholderUri });
    for (const entry of Spicetify.Queue?.nextTracks ?? []) addItem(entry?.contextTrack);
    const rootlist = Spicetify.Platform?.RootlistAPI;
    const playlistApi = Spicetify.Platform?.PlaylistAPI;
    if (typeof rootlist?.getContents !== "function" || typeof playlistApi?.getContents !== "function") {
      throw new Error("playlist APIs are not available");
    }
    for (const playlist of await listPlaylists()) {
      const contents = await playlistApi.getContents(playlist.uri);
      const items = contents?.items;
      if (!Array.isArray(items)) throw new Error(`unreadable playlist ${playlist.uri}`);
      const total = contents.totalLength ?? contents.total;
      if (typeof total === "number" && items.length < total) throw new Error(`truncated playlist ${playlist.uri}`);
      items.forEach(addItem);
    }
    return used;
  }
  async function getCleanupDir(interactive) {
    const dir = await handleStore("readonly", (store) => store.get("dir"));
    if (!dir) return { status: "nofolder" };
    let permission = await dir.queryPermission({ mode: "readwrite" });
    if (permission !== "granted" && interactive) permission = await dir.requestPermission({ mode: "readwrite" });
    return permission === "granted" ? { dir } : { status: "permission" };
  }
  async function runCleanup(interactive) {
    if (placeholderJobs.size) return { status: "busy" };
    const folder = await getCleanupDir(interactive);
    if (!folder.dir) return { status: folder.status };
    const { dir } = folder;
    let used;
    try {
      used = await collectProtectedTitles();
    } catch (error) {
      logWarn("placeholder cleanup cancelled: could not tell which files are in use", error);
      return { status: "unsafe" };
    }
    const stale = [];
    for await (const [name, handle] of dir.entries()) {
      if (handle.kind !== "file") continue;
      const match = /^(.+)-(\d+)\.mp3$/.exec(name);
      const parsed = match && parsePlaceholderTitle(match[1]);
      if (!parsed || used.has(match[1])) continue;
      const file = await handle.getFile();
      if (!interactive && Date.now() - file.lastModified < CLEANUP_MIN_AGE_MS) continue;
      stale.push({ name, title: match[1], size: file.size });
    }
    let removed = 0;
    let bytes = 0;
    for (const { name, title, size } of stale) {
      if (placeholderJobs.size) break;
      try {
        await dir.removeEntry(name);
        recentlyDeleted.add(title);
        removed++;
        bytes += size;
      } catch (error) {
        logWarn(`could not delete ${name}`, error);
      }
    }
    return { status: "done", removed, bytes };
  }
  function cleanupPlaceholders({ interactive = false } = {}) {
    cleanupJob ??= runCleanup(interactive).catch((error) => {
      logWarn("placeholder cleanup failed", error);
      return { status: "failed" };
    }).finally(() => {
      cleanupJob = null;
    });
    return cleanupJob;
  }
  function reportCleanup(result, interactive) {
    if (result.status === "done") {
      if (result.removed) notify(t("cleanupDone", result.removed, (result.bytes / 1048576).toFixed(1)));
      else if (interactive) notify(t("cleanupNothing"));
      return;
    }
    if (!interactive) return;
    const keys = { nofolder: "cleanupNoFolder", permission: "cleanupPermission", unsafe: "cleanupUnsafe", busy: "cleanupBusy" };
    notify(t(keys[result.status] ?? "cleanupFailed"), result.status !== "nofolder" && result.status !== "busy");
  }
  var CLEANUP_MIN_AGE_MS, recentlyDeleted, cleanupJob;
  var init_cleanup = __esm({
    "src/placeholders/cleanup.js"() {
      init_i18n();
      init_folder();
      init_picker();
      init_registry();
      init_tags();
      init_saved();
      init_state();
      init_providers();
      init_util();
      init_log();
      CLEANUP_MIN_AGE_MS = 24 * 60 * 60 * 1e3;
      recentlyDeleted = /* @__PURE__ */ new Set();
      cleanupJob = null;
    }
  });

  // src/placeholders/covers.js
  function coverCandidates(track, info) {
    const url = info.thumbnail;
    if (!url) return [];
    const list = [];
    const add = (candidate, letterbox) => {
      if (candidate && !list.some((c) => c.url === candidate)) list.push({ url: candidate, letterbox });
    };
    const video = YOUTUBE_VIDEO_THUMB_RE.exec(url);
    if (video) {
      add(`${video[1]}maxresdefault.jpg`, false);
      add(`${video[1]}sddefault.jpg`, true);
    } else {
      add(providers[track.provider]?.resizeThumbnail?.(url, COVER_SIZE), info.letterbox);
    }
    add(url, info.letterbox);
    return list;
  }
  var YOUTUBE_VIDEO_THUMB_RE;
  var init_covers = __esm({
    "src/placeholders/covers.js"() {
      init_providers();
      init_accent();
      YOUTUBE_VIDEO_THUMB_RE = /^(https:\/\/i\d*\.ytimg\.com\/vi\/[\w-]{11}\/)(?:default|mqdefault|hqdefault|sddefault|hq720|maxresdefault)\.jpg(?:\?.*)?$/;
    }
  });

  // src/placeholders/mp3.js
  function makeSilentMp3({ artist, album, title, seconds, art = PLACEHOLDER_ART_PNG, artMime = "image/png" }) {
    const FRAME = 48;
    const CHUNK_FRAMES = 2e4;
    const frames = Math.ceil(seconds * 1e3 / 24);
    const frame = (id, body) => {
      const out = new Uint8Array(10 + body.length);
      for (let i = 0; i < 4; i++) out[i] = id.charCodeAt(i);
      new DataView(out.buffer).setUint32(4, body.length);
      out.set(body, 10);
      return out;
    };
    const text = (id, value) => {
      const body = new Uint8Array(3 + value.length * 2);
      body.set([1, 255, 254]);
      for (let i = 0; i < value.length; i++) {
        const c = value.charCodeAt(i);
        body[3 + i * 2] = c & 255;
        body[4 + i * 2] = c >> 8;
      }
      return frame(id, body);
    };
    const numeric = (id, value) => {
      const s = String(value);
      const body = new Uint8Array(1 + s.length);
      for (let i = 0; i < s.length; i++) body[1 + i] = s.charCodeAt(i);
      return frame(id, body);
    };
    const picture = (mime, data) => {
      const head = [0, ...Array.from(mime, (c) => c.charCodeAt(0)), 0, 3, 0];
      const body = new Uint8Array(head.length + data.length);
      body.set(head);
      body.set(data, head.length);
      return frame("APIC", body);
    };
    const parts = [
      text("TIT2", title),
      text("TPE1", artist),
      text("TALB", album),
      numeric("TLEN", seconds * 1e3),
      picture(artMime, art)
    ];
    const tagSize = parts.reduce((n, p) => n + p.length, 0);
    const header = new Uint8Array([73, 68, 51, 3, 0, 0, tagSize >> 21 & 127, tagSize >> 14 & 127, tagSize >> 7 & 127, tagSize & 127]);
    const silent = (count) => {
      const bytes = new Uint8Array(FRAME * count);
      for (let f = 0; f < count; f++) bytes.set([255, 243, 36, 192], f * FRAME);
      return bytes;
    };
    const blobParts = [header, ...parts];
    let left = frames;
    if (left >= CHUNK_FRAMES) {
      const chunk = silent(CHUNK_FRAMES);
      while (left >= CHUNK_FRAMES) {
        blobParts.push(chunk);
        left -= CHUNK_FRAMES;
      }
    }
    if (left > 0) blobParts.push(silent(left));
    return new Blob(blobParts, { type: "audio/mpeg" });
  }
  var PLACEHOLDER_ART_PNG;
  var init_mp3 = __esm({
    "src/placeholders/mp3.js"() {
      PLACEHOLDER_ART_PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAIAAAAlC+aJAAAATElEQVR42u3PMQ0AAAwDoMqpf4WVsHsJOCB9LgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIClwHK5oBq36IsSQAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
    }
  });

  // src/placeholders/registry.js
  async function makePlaceholder(track) {
    const key = placeholderTitle(track);
    const artist = placeholderArtist(track);
    const album = placeholderAlbum(track);
    const name = placeholderName(track);
    const base = Math.max(1, Math.round((track.durationMs || 18e4) / 1e3));
    const { uri: expected, seconds } = pickLocalUri(track, knownSeconds(track) ?? base);
    let uri = recentlyDeleted.has(key) ? null : await findIndexedUri(expected, { album, seconds });
    if (!uri) {
      if (!config.placeholderFolder) {
        const result = await setupPlaceholderFolder();
        if (result === "cancelled" || result === "needsClick" || result === "failed") throw new Error(t("folderSetupIncomplete"));
      }
      const dir = await getPlaceholderDir();
      const info = displayInfoOf(track);
      const jpeg = await coverJpeg(coverCandidates(track, info));
      let art = jpeg ?? void 0;
      let artMime = jpeg ? "image/jpeg" : void 0;
      if (!art) {
        const accent = await accentColor(info.thumbnail, info.letterbox);
        art = accent && await solidPng(accent) || void 0;
      }
      const handle = await dir.getFileHandle(`${key}-${seconds}.mp3`, { create: true });
      const writable = await handle.createWritable();
      await writable.write(makeSilentMp3({ artist, album, title: name, seconds, art, artMime }));
      await writable.close();
      recentlyDeleted.delete(key);
      uri = await waitForLocalUri(expected, { album, seconds });
      if (!uri) throw new Error(t("saveNotIndexed"));
    }
    placeholderTracks.set(uri, snapshotTrack(track));
    displayInfo.set(key, displayInfoOf(track));
    return uri;
  }
  function ensurePlaceholder(track) {
    if (!providers[track.provider]?.idPattern.test(track.id)) return Promise.reject(new Error(t("badTrackId")));
    const key = trackKey(track);
    let job2 = placeholderJobs.get(key);
    if (!job2) {
      job2 = makePlaceholder(track).finally(() => placeholderJobs.delete(key));
      placeholderJobs.set(key, job2);
    }
    return job2;
  }
  async function saveTrackToPlaylist(track, playlist) {
    const uri = isSpotify(track) ? track.uri : await ensurePlaceholder(track);
    await Spicetify.Platform.PlaylistAPI.add(playlist.uri, [uri], { after: "end" });
    if (!isSpotify(track)) rememberSaved(uri, snapshotTrack(track));
  }
  var placeholderJobs;
  var init_registry = __esm({
    "src/placeholders/registry.js"() {
      init_native();
      init_i18n();
      init_accent();
      init_cleanup();
      init_covers();
      init_folder();
      init_config();
      init_mp3();
      init_tags();
      init_audio_cache();
      init_saved();
      init_providers();
      placeholderJobs = /* @__PURE__ */ new Map();
    }
  });

  // src/playback/recommend.js
  function recentKeysOf(track) {
    const artist = normalizeText(track.artists?.[0]);
    return [trackKey(track), artist ? `${normalizeText(track.title)}|${artist}` : null].filter(Boolean);
  }
  function rememberRecent(track) {
    for (const key of recentKeysOf(track)) if (!recentKeys.includes(key)) recentKeys.push(key);
    while (recentKeys.length > RECENT_LIMIT) recentKeys.shift();
  }
  function lookUpRecommendation(track) {
    const provider = providers[track.provider];
    if (!config.autoRecommend || !provider?.recommend) return;
    const promise = (async () => {
      const candidates = await provider.recommend(track);
      const next = candidates.find((candidate) => !recentKeysOf(candidate).some((key) => recentKeys.includes(key)));
      if (!next) throw new Error("no recommendation that was not played lately");
      return { track: next, uri: await ensurePlaceholder(next) };
    })();
    promise.catch((error) => logWarn("recommendation failed", error));
    recommendation = { key: trackKey(track), promise };
  }
  function prepareRecommendation(track) {
    recommendation = null;
    queueJob = null;
    rememberRecent(track);
    lookUpRecommendation(track);
  }
  function recommendationOfActive() {
    if (!state.current) return null;
    if (recommendation?.key !== trackKey(state.current)) lookUpRecommendation(state.current);
    return recommendation?.key === trackKey(state.current) ? recommendation : null;
  }
  function playerContextUri() {
    const data = Spicetify.Player.data;
    return data?.context?.uri ?? data?.context_uri ?? data?.contextUri ?? "";
  }
  function inLocalFilesContext() {
    return /local-files/i.test(playerContextUri());
  }
  function recommendationNeeded() {
    return state.autoChain || inLocalFilesContext() || !COLLECTION_CONTEXT.test(playerContextUri());
  }
  function userQueueUris() {
    const upcoming = Spicetify.Queue?.nextTracks;
    if (!Array.isArray(upcoming)) return [];
    return upcoming.filter((entry) => entry?.provider === "queue").map((entry) => entry.contextTrack?.uri ?? entry.uri).filter((uri) => uri && uri !== runtime.pendingAuto);
  }
  function userQueueHasItems() {
    return userQueueUris().length > 0;
  }
  function repeatsTrack() {
    return Spicetify.Player.getRepeat?.() === 2;
  }
  function recommendationIsQueued() {
    if (!runtime.pendingAuto) return false;
    const upcoming = Spicetify.Queue?.nextTracks;
    if (!Array.isArray(upcoming)) return true;
    return upcoming.some((entry) => entry?.provider === "queue" && (entry.contextTrack?.uri ?? entry.uri) === runtime.pendingAuto);
  }
  function wouldFallIntoLocalFiles() {
    return config.autoRecommend && recommendationNeeded() && !repeatsTrack() && !userQueueHasItems() && !recommendationIsQueued();
  }
  async function runQueueRecommendation(key) {
    if (!config.autoRecommend) return "skip";
    if (!recommendationNeeded()) {
      debug("recommend", `skip: ${playerContextUri()} decides what follows`);
      return "skip";
    }
    if (repeatsTrack()) return "skip";
    if (recommendationIsQueued()) return "queued";
    if (userQueueHasItems()) return "skip";
    const job2 = recommendationOfActive();
    if (job2?.key !== key) return "failed";
    try {
      const result = await Promise.race([job2.promise, sleep(RECOMMEND_WAIT_MS).then(() => null)]);
      if (!result) throw new Error("the recommendation was not ready in time");
      if (!state.current || trackKey(state.current) !== key) return "skip";
      await queuePlaceholder(result.uri, true);
      if (state.current && trackKey(state.current) !== key) {
        await removeQueued([result.uri]);
        return "skip";
      }
      runtime.pendingAuto = result.uri;
      rememberRecent(result.track);
      debug("recommend", `queued ${trackKey(result.track)} "${result.track.title}" after ${key}`);
      return "queued";
    } catch (error) {
      logWarn("could not queue the recommendation", error);
      return "failed";
    }
  }
  function queueRecommendation({ final = false } = {}) {
    const key = state.current && trackKey(state.current);
    if (!key) return Promise.resolve("skip");
    if (final && queueJob?.key === key && queueJob.outcome && queueJob.outcome !== "queued") queueJob = null;
    if (queueJob?.key !== key) {
      const job2 = { key, outcome: null, promise: null };
      job2.promise = runQueueRecommendation(key).then((outcome) => {
        job2.outcome = outcome;
        return outcome;
      });
      queueJob = job2;
    }
    return queueJob.promise;
  }
  function initRecommend() {
    setInterval(() => {
      userQueueSnapshot = new Set(userQueueUris());
    }, 1e3);
    setInterval(() => {
      if (state.status !== "playing" || !state.current || state.holding) return;
      if (queueJob?.key === trackKey(state.current)) return;
      const remaining = trackDurationSec() - spotifyPosition();
      if (remaining > 0 && remaining <= RECOMMEND_LEAD_SECONDS) queueRecommendation();
    }, 1e3);
  }
  var RECOMMEND_LEAD_SECONDS, RECOMMEND_WAIT_MS, RECENT_LIMIT, recentKeys, recommendation, queueJob, COLLECTION_CONTEXT, userQueueSnapshot;
  var init_recommend = __esm({
    "src/playback/recommend.js"() {
      init_config();
      init_actions();
      init_owned();
      init_registry();
      init_audio_cache();
      init_control();
      init_state();
      init_stream4();
      init_providers();
      init_client();
      init_util();
      init_log();
      RECOMMEND_LEAD_SECONDS = 20;
      RECOMMEND_WAIT_MS = 4e3;
      RECENT_LIMIT = 100;
      recentKeys = [];
      recommendation = null;
      queueJob = null;
      COLLECTION_CONTEXT = /^spotify:(?:user:[^:]+:)?(?:playlist|collection|album|artist|show|station)\b/;
      userQueueSnapshot = /* @__PURE__ */ new Set();
    }
  });

  // src/playback/events.js
  function isSkipIntoLocalFiles(prev, now, prevContext) {
    if (!config.autoRecommend || state.status === "idle" || !state.current || prev.uri !== state.placeholderUri) return false;
    if (now.uri === runtime.startingUri) return false;
    const context = playerContextUri();
    if (prevContext && context && prevContext !== context) return false;
    if (!recommendationNeeded()) return false;
    if (repeatsTrack()) return false;
    return now.uri !== runtime.pendingAuto && !userQueueSnapshot.has(now.uri);
  }
  function movedBackTo(prevUri) {
    const next = Spicetify.Queue?.nextTracks?.[0];
    return (next?.contextTrack?.uri ?? next?.uri) === prevUri;
  }
  async function redirectSkipToRecommendation(prev) {
    const job2 = recommendationOfActive();
    const token = runtime.playToken;
    state.suppressUntil = Date.now() + 500;
    state.advancingUntil = Date.now() + RECOMMEND_WAIT_MS + 2500;
    Spicetify.Player.pause();
    await sleep(250);
    if (token !== runtime.playToken) return;
    if (movedBackTo(prev.uri)) {
      state.advancingUntil = 0;
      startFromPlaceholder();
      return;
    }
    let result = null;
    try {
      result = job2 ? await Promise.race([job2.promise, sleep(RECOMMEND_WAIT_MS).then(() => null)]) : null;
    } catch {
    }
    if (token !== runtime.playToken) return;
    state.advancingUntil = 0;
    state.suppressUntil = 0;
    stopTrack(false);
    if (!result) {
      notify(t("recommendFailed"), true);
      return;
    }
    rememberRecent(result.track);
    debug("recommend", `skip: playing ${trackKey(result.track)} "${result.track.title}" instead of ${prev.uri}`);
    try {
      await playPlaceholder(result.uri, placeholderTitle(result.track));
    } catch (error) {
      reportPlaceholderError(error);
    }
  }
  async function handlePlayerEnded() {
    if (state.status === "idle" || state.holding || readSpotify().uri !== state.placeholderUri) return;
    const token = runtime.playToken;
    const outcome = await queueRecommendation({ final: true });
    if (token !== runtime.playToken || state.status === "idle") return;
    if (outcome === "failed") {
      notify(t("recommendFailed"), true);
      closeTrack();
      return;
    }
    const duration = Spicetify.Player.getDuration();
    if (duration - spotifyPosition() * 1e3 > 300) seekSpotify((duration - 150) / 1e3);
  }
  function syncVolume() {
    try {
      const volume = Math.min(1, Math.max(0, Spicetify.Player.getVolume())) * runtime.fadeIn;
      const muted = Spicetify.Player.getMute();
      audio.volume = volume;
      audio.muted = muted;
      if (runtime.player !== audio) {
        runtime.player.volume = volume;
        runtime.player.muted = muted;
      }
    } catch {
    }
  }
  function initEvents() {
    audio.addEventListener("ended", handlePlayerEnded);
    for (const name of ["loadedmetadata", "canplay", "playing", "waiting", "stalled", "emptied", "abort"]) {
      audio.addEventListener(name, () => {
        if (audio.getAttribute("src")) debug("audio", `${name}: ${audioStateText(audio)}`);
      });
    }
    audio.addEventListener("error", () => {
      if (!audio.getAttribute("src")) return;
      debugError("audio", `error: code ${audio.error?.code}, message "${audio.error?.message}", ${audioStateText(audio)}`);
      notify(t("playFailed", audio.error?.message || "media error"), true);
      stopTrackAfterError();
    });
    audio.addEventListener("timeupdate", () => {
      runtime.activeStream?.sink.poke();
      updatePositionState(false);
    });
    setInterval(() => {
      if (state.status !== "idle") syncVolume();
    }, 500);
  }
  var init_events = __esm({
    "src/playback/events.js"() {
      init_config();
      init_actions();
      init_spotify();
      init_start();
      init_i18n();
      init_tags();
      init_audio_cache();
      init_control();
      init_media_session();
      init_recommend();
      init_state();
      init_util();
    }
  });

  // src/playback/crossfade.js
  function disposeElement(el) {
    releaseAudioElement(el);
    el.pause();
    el.removeAttribute("src");
    el.load();
  }
  function endCrossfade() {
    const out = runtime.outgoing;
    runtime.outgoing = null;
    runtime.fadeIn = 1;
    if (out) {
      clearInterval(out.timer);
      clearTimeout(out.safety);
      disposeElement(out.el);
    }
    syncVolume();
  }
  async function spawnOutgoing(token) {
    const track = state.current;
    if (!track || runtime.player !== audio || audio.paused || audio.ended) return false;
    const url = peekAudioUrl(track);
    if (!url) return false;
    const el = new Audio();
    el.preload = "auto";
    el.muted = true;
    el.src = url;
    routeAudioElement(el);
    const fail = (why) => {
      debug("crossfade", `no overlap: ${why}`);
      disposeElement(el);
      return false;
    };
    if (!await once(el, "loadedmetadata", READY_TIMEOUT_MS2) || token !== runtime.playToken) return fail("second element not ready");
    const offset = await alignSecondElement(audio, el, { isStale: () => token !== runtime.playToken, latency: startLatency });
    if (offset === null || token !== runtime.playToken || audio.paused || audio.ended) return fail("could not align");
    el.volume = audio.volume;
    el.muted = audio.muted;
    audio.pause();
    debug("crossfade", `hand-over at ${el.currentTime.toFixed(2)}s, offset ${(offset * 1e3).toFixed(0)} ms`);
    const out = { el, key: trackKey(track), gain: 1, fresh: true, timer: null, safety: null };
    const safetyMs = Math.max(SAFETY_MS, (el.duration - el.currentTime) * 1e3 + 1e3);
    out.safety = setTimeout(() => {
      if (runtime.outgoing === out && out.fresh) endCrossfade();
    }, safetyMs);
    runtime.outgoing = out;
    runtime.fadeIn = 0;
    syncVolume();
    return true;
  }
  function startCrossfade() {
    const out = runtime.outgoing;
    if (!out) {
      runtime.fadeIn = 1;
      return;
    }
    const remaining = out.el.duration - out.el.currentTime;
    if (out.el.ended || !(remaining > 0.3)) {
      endCrossfade();
      return;
    }
    const total = Math.min(remaining, MAX_FADE_S);
    let elapsed = 0;
    debug("crossfade", `fading over ${total.toFixed(1)}s`);
    clearTimeout(out.safety);
    out.timer = setInterval(() => {
      if (runtime.outgoing !== out) return;
      if (runtime.player.paused) {
        if (!out.el.paused) out.el.pause();
        return;
      }
      if (out.el.paused && !out.el.ended) out.el.play().catch(() => {
      });
      elapsed += TICK_MS / 1e3;
      const t2 = Math.min(1, elapsed / total);
      runtime.fadeIn = Math.sin(t2 * Math.PI / 2);
      out.gain = Math.cos(t2 * Math.PI / 2);
      try {
        out.el.volume = Math.min(1, Math.max(0, Spicetify.Player.getVolume())) * out.gain;
        out.el.muted = Spicetify.Player.getMute();
      } catch {
      }
      syncVolume();
      if (t2 >= 1 || out.el.ended) endCrossfade();
    }, TICK_MS);
  }
  var MAX_FADE_S, TICK_MS, READY_TIMEOUT_MS2, SAFETY_MS, startLatency;
  var init_crossfade = __esm({
    "src/playback/crossfade.js"() {
      init_align();
      init_audio_cache();
      init_equalizer();
      init_events();
      init_state();
      init_util();
      MAX_FADE_S = 12;
      TICK_MS = 50;
      READY_TIMEOUT_MS2 = 1500;
      SAFETY_MS = 8e3;
      startLatency = { s: 0.06 };
    }
  });

  // src/spotify-ui.js
  function warnOnce(message) {
    if (warned.has(message)) return;
    warned.add(message);
    logWarn(message);
  }
  function findScrollNode(doc = document) {
    for (const selector of SCROLL_SELECTORS) {
      const node = doc.querySelector(selector);
      if (!node) continue;
      if (selector !== SCROLL_SELECTORS[0]) warnOnce(`Spotify's scroll area was found by a fallback selector: ${selector}`);
      return node;
    }
    warnOnce("Spotify's scroll area was not found (run the connection test in the settings)");
    return null;
  }
  var SCROLL_SELECTORS, MAIN_VIEW_SELECTOR, NOW_PLAYING_SELECTOR, NPV_ROOT_SELECTOR, COVER_SELECTOR, NPV_BUTTON_SELECTOR, ANCHOR_SELECTORS, SHELF_SELECTORS, warned;
  var init_spotify_ui = __esm({
    "src/spotify-ui.js"() {
      init_log();
      SCROLL_SELECTORS = [".main-view-container__scroll-node-child", ".Root__main-view [data-overlayscrollbars-viewport]"];
      MAIN_VIEW_SELECTOR = ".Root__main-view";
      NOW_PLAYING_SELECTOR = '[data-testid="now-playing-widget-v2"]';
      NPV_ROOT_SELECTOR = '[data-npv-root="true"]';
      COVER_SELECTOR = '[data-testid="cover-art-slot"]';
      NPV_BUTTON_SELECTOR = '[data-testid="control-button-npv"]';
      ANCHOR_SELECTORS = ['[data-testid="lyrics-button"]', NPV_BUTTON_SELECTOR, '[data-testid="control-button-queue"]', '[data-testid="volume-bar-toggle-mute-button"]'];
      SHELF_SELECTORS = ['section[data-testid="component-shelf"]', "section.main-shelf-shelf", '[data-testid="home-page"] section'];
      warned = /* @__PURE__ */ new Set();
    }
  });

  // src/lyrics/lrc.js
  function parseLrc(text) {
    const lines = [];
    let offset = 0;
    for (const raw of String(text ?? "").split(/\r?\n/)) {
      const offsetTag = raw.match(/^\s*\[offset:\s*(-?\d+)\s*\]/i);
      if (offsetTag) {
        offset = Number(offsetTag[1]) / 1e3;
        continue;
      }
      const tags = [...raw.matchAll(TIME_TAG)];
      if (!tags.length) continue;
      const lyric = raw.replace(TIME_TAG, "").replace(WORD_TAG, "").trim();
      for (const tag of tags) {
        const fraction = tag[3] ? Number(tag[3]) / 10 ** tag[3].length : 0;
        lines.push({ time: Math.max(0, Number(tag[1]) * 60 + Number(tag[2]) + fraction - offset), text: lyric });
      }
    }
    return lines.sort((a, b) => a.time - b.time);
  }
  function lineIndexAt(lines, seconds) {
    let low = 0;
    let high = lines.length - 1;
    let found = -1;
    while (low <= high) {
      const mid = low + high >> 1;
      if (lines[mid].time <= seconds) {
        found = mid;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return found;
  }
  var TIME_TAG, WORD_TAG;
  var init_lrc = __esm({
    "src/lyrics/lrc.js"() {
      TIME_TAG = /\[(\d{1,3}):(\d{2})(?:[.:](\d{1,3}))?\]/g;
      WORD_TAG = /<\d{1,3}:\d{2}(?:[.:]\d{1,3})?>/g;
    }
  });

  // src/lyrics/lrclib.js
  async function getJson(path) {
    const url = `${API_ROOT}${path}`;
    let res = null;
    if (direct) {
      try {
        res = await withTimeout(fetch(url), 1e4, "LRCLIB");
      } catch {
      }
    }
    if (!res) {
      res = await withTimeout(curlFetch(url), 2e4, "LRCLIB");
      direct = false;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return withTimeout(res.json(), 1e4, "LRCLIB");
  }
  function cleanTitle(title) {
    const plain = String(title ?? "").replace(/[(（[【［][^)）\]】］]*[)）\]】］]/g, " ").replace(/\s+/g, " ").trim();
    return plain || String(title ?? "").trim();
  }
  function lyricsText(result) {
    const timed = parseLrc(result.syncedLyrics ?? "").map((line) => line.text).join("\n");
    return `${result.plainLyrics ?? ""}
${timed}`.replaceAll(METADATA_TAG, " ");
  }
  function pickBest(results, seconds) {
    const usable = (Array.isArray(results) ? results : []).filter((r) => r && (r.syncedLyrics || r.plainLyrics || r.instrumental));
    const scored = usable.map((r) => ({ r, gap: seconds > 0 && r.duration > 0 ? Math.abs(r.duration - seconds) : null }));
    const close = seconds > 0 ? scored.filter((s) => s.gap !== null && s.gap <= MAX_DURATION_GAP) : scored;
    close.sort(
      (a, b) => Number(isJapanese(b.r)) - Number(isJapanese(a.r)) || Number(Boolean(b.r.syncedLyrics)) - Number(Boolean(a.r.syncedLyrics)) || Number(hasUsableWords(b.r, seconds)) - Number(hasUsableWords(a.r, seconds)) || (a.gap ?? 0) - (b.gap ?? 0)
    );
    return close[0]?.r ?? null;
  }
  function toResult(found, seconds) {
    if (!found) return { kind: "none" };
    const source = Number.isInteger(found.id) && found.id > 0 ? { sourceId: found.id } : {};
    if (found.syncedLyrics) {
      const lines = parseLrc(found.syncedLyrics);
      if (lines.length) return { kind: "synced", lines, ...source, ...hasUsableWords(found, seconds) && { lyricsfile: found.lyricsfile } };
    }
    if (found.plainLyrics?.trim()) return { kind: "plain", text: found.plainLyrics.trim(), ...source };
    if (found.instrumental) return { kind: "instrumental", ...source };
    return { kind: "none" };
  }
  async function fetchLyrics(track) {
    const seconds = track.durationMs > 0 ? track.durationMs / 1e3 : trackDurationSec();
    const artist = cleanArtist(track.artists?.[0]);
    const title = cleanTitle(track.title);
    const searches = [
      ...artist ? [{ track_name: track.title, artist_name: artist }] : [],
      ...artist && title !== track.title ? [{ track_name: title, artist_name: artist }] : [],
      { q: artist ? `${title} ${artist}` : title },
      { q: title }
    ];
    const tried = /* @__PURE__ */ new Set();
    for (const params of searches) {
      const query = new URLSearchParams(params).toString();
      if (tried.has(query)) continue;
      tried.add(query);
      const found = pickBest(await getJson(`/search?${query}`), seconds);
      if (found) return toResult(found, seconds);
    }
    return { kind: "none" };
  }
  function loadLyrics(track) {
    const key = trackKey(track);
    const known2 = cache.get(key);
    if (known2) return Promise.resolve(known2);
    if (inflight2.has(key)) return inflight2.get(key);
    const promise = fetchLyrics(track).then((result) => {
      cache.set(key, result);
      while (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
      return result;
    }).finally(() => inflight2.delete(key));
    inflight2.set(key, promise);
    return promise;
  }
  var API_ROOT, MAX_DURATION_GAP, MAX_WORD_SYNC_GAP, CACHE_LIMIT, cache, inflight2, direct, cleanArtist, JAPANESE_CHAR, METADATA_TAG, isJapanese, hasUsableWords;
  var init_lrclib = __esm({
    "src/lyrics/lrclib.js"() {
      init_audio_cache();
      init_stream4();
      init_curl();
      init_util();
      init_lrc();
      API_ROOT = "https://lrclib.net/api";
      MAX_DURATION_GAP = 5;
      MAX_WORD_SYNC_GAP = 2;
      CACHE_LIMIT = 30;
      cache = /* @__PURE__ */ new Map();
      inflight2 = /* @__PURE__ */ new Map();
      direct = true;
      cleanArtist = (name) => String(name ?? "").replace(/\s*-\s*Topic$/i, "").replace(/VEVO$/i, "").trim();
      JAPANESE_CHAR = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
      METADATA_TAG = /\[[^\]]*:[^\]]*\]/g;
      isJapanese = (result) => JAPANESE_CHAR.test(lyricsText(result));
      hasUsableWords = (result, seconds) => Boolean(result.hasWordSync && result.lyricsfile) && seconds > 0 && result.duration > 0 && Math.abs(result.duration - seconds) <= MAX_WORD_SYNC_GAP;
    }
  });

  // src/lyrics/lyricsfile.js
  function toWordLines(doc) {
    if (doc?.version !== "1.0" || !Array.isArray(doc.lines)) return null;
    if (doc.metadata?.offset_ms) return null;
    if (!doc.lines.every((line) => line && isMs(line.start_ms) && typeof line.text === "string")) return null;
    const source = [...doc.lines].sort((a, b) => a.start_ms - b.start_ms);
    const lines = [];
    let timed = false;
    source.forEach((line, i) => {
      const nextStart = source[i + 1]?.start_ms;
      const lineEnd = isMs(line.end_ms) ? line.end_ms : nextStart;
      const out = { time: line.start_ms / 1e3, text: line.text.trim() };
      const words = Array.isArray(line.words) ? line.words : [];
      const usable = words.length > 0 && words.every((word) => word && isMs(word.start_ms) && typeof word.text === "string") && words.map((word) => word.text).join("").trim() === out.text;
      if (usable) {
        if (words.length > 1) timed = true;
        out.words = words.map((word, j) => {
          const end = isMs(word.end_ms) ? word.end_ms : words[j + 1]?.start_ms ?? lineEnd ?? word.start_ms + LAST_WORD_SECONDS * 1e3;
          return { time: word.start_ms / 1e3, end: end / 1e3, text: word.text };
        });
      }
      lines.push(out);
      if (isMs(line.end_ms) && nextStart - line.end_ms >= GAP_SECONDS * 1e3) lines.push({ time: line.end_ms / 1e3, text: "" });
    });
    return timed ? lines : null;
  }
  async function loadParser() {
    parser ??= withTimeout(import(JSYAML_URL), MODULE_LOAD_TIMEOUT_MS, "js-yaml").catch((error) => {
      parser = null;
      throw error;
    });
    return parser;
  }
  async function parseLyricsfile(text) {
    if (typeof text !== "string" || !text || text.length > MAX_LENGTH) return null;
    const { load: load2, JSON_SCHEMA } = await loadParser();
    return toWordLines(load2(text, { schema: JSON_SCHEMA }));
  }
  function loadWordLines(result) {
    if (!result?.lyricsfile) return Promise.resolve(null);
    result.wordLines ??= parseLyricsfile(result.lyricsfile).catch((error) => {
      result.wordLines = void 0;
      throw error;
    });
    return result.wordLines;
  }
  var MAX_LENGTH, GAP_SECONDS, LAST_WORD_SECONDS, isMs, parser;
  var init_lyricsfile = __esm({
    "src/lyrics/lyricsfile.js"() {
      init_constants();
      init_util();
      MAX_LENGTH = 3e5;
      GAP_SECONDS = 5;
      LAST_WORD_SECONDS = 1;
      isMs = (value) => Number.isFinite(value) && value >= 0;
      parser = null;
    }
  });

  // src/lyrics/spicy.js
  function ttmlClock(seconds) {
    const ms = Math.max(0, Math.round(seconds * 1e3));
    const minutes = Math.floor(ms / 6e4);
    const rest = (ms % 6e4 / 1e3).toFixed(3).padStart(6, "0");
    return `${minutes}:${rest}`;
  }
  function buildTtml(timing, body) {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<!-- ${TTML_MARKER} -->`,
      `<tt xmlns="http://www.w3.org/ns/ttml" xmlns:itunes="http://music.apple.com/lyric-ttml-internal" itunes:timing="${timing}"><body><div>`,
      ...body,
      "</div></body></tt>"
    ].join("\n");
  }
  function splitLong(word) {
    if (lengthOf(word.text) <= MAX_SYLLABLE_CHARS) return [word];
    const pieces = [];
    for (const { segment, isWordLike } of segmenter.segment(word.text)) {
      const last = pieces.length - 1;
      if (last >= 0 && (!isWordLike || lengthOf(pieces[last] + segment) <= MAX_SYLLABLE_CHARS)) pieces[last] += segment;
      else pieces.push(segment);
    }
    const total = [...word.text].length;
    const timeAt = (chars) => word.time + (word.end - word.time) * chars / total;
    let done = 0;
    return pieces.map((text) => {
      const time = timeAt(done);
      done += [...text].length;
      return { time, end: timeAt(done), text };
    });
  }
  function wordTtml(lines, durationSec) {
    const span = (begin2, end, text) => `<span begin="${ttmlClock(begin2)}" end="${ttmlClock(Math.max(begin2, end))}">${escapeTtml(text)}</span>`;
    const body = [];
    lines.forEach((line, i) => {
      if (!line.text) return;
      const lineEnd = lines[i + 1]?.time ?? (durationSec > line.time ? durationSec : line.time + 5);
      const words = (line.words ?? [{ time: line.time, end: lineEnd, text: line.text }]).filter((word) => word.text.trim()).flatMap(splitLong);
      const spans = words.map((word) => span(word.time, word.end, word.text.trim()) + (/\s$/.test(word.text) ? " " : "")).join("").trimEnd();
      const end = Math.max(...words.map((word) => word.end));
      body.push(`<p begin="${ttmlClock(line.time)}" end="${ttmlClock(Math.max(line.time, end))}">${spans}</p>`);
    });
    return body.length ? buildTtml("Word", body) : null;
  }
  function toTtml(result, durationSec, wordLines = null) {
    if (wordLines) return wordTtml(wordLines, durationSec);
    if (result?.kind === "synced") {
      const lines = result.lines;
      const body = [];
      lines.forEach((line, i) => {
        if (!line.text) return;
        const next = lines[i + 1]?.time;
        const end = next ?? (durationSec > line.time ? durationSec : line.time + 5);
        body.push(`<p begin="${ttmlClock(line.time)}" end="${ttmlClock(Math.max(line.time, end))}">${escapeTtml(line.text)}</p>`);
      });
      return body.length ? buildTtml("Line", body) : null;
    }
    if (result?.kind === "plain") {
      const body = result.text.split(/\r?\n/).map((text) => text.trim()).filter(Boolean).map((text) => `<p>${escapeTtml(text)}</p>`);
      return body.length ? buildTtml("None", body) : null;
    }
    return null;
  }
  function openSpicyDb() {
    return new Promise((resolve, reject) => {
      let missing = false;
      const request2 = indexedDB.open(SPICY_DB);
      request2.onupgradeneeded = () => {
        missing = true;
        request2.transaction.abort();
      };
      request2.onerror = () => missing ? resolve(null) : reject(request2.error);
      request2.onsuccess = () => {
        const db = request2.result;
        if (!db.objectStoreNames.contains(SPICY_STORE)) {
          db.close();
          resolve(null);
          return;
        }
        const settle = (request3) => new Promise((done, fail) => (request3.onsuccess = () => done(request3.result), request3.onerror = () => fail(request3.error)));
        const write = (run2) => new Promise((done, fail) => {
          const tx = db.transaction(SPICY_STORE, "readwrite");
          run2(tx.objectStore(SPICY_STORE));
          tx.oncomplete = () => done();
          tx.onabort = tx.onerror = () => fail(tx.error);
        });
        resolve({
          put: (uri, ttml) => write((store) => store.put(ttml, uri)),
          remove: (uri) => write((store) => store.delete(uri)),
          getRaw: async (uri) => {
            const value = await settle(db.transaction(SPICY_STORE, "readonly").objectStore(SPICY_STORE).get(uri));
            return typeof value === "string" ? value : null;
          },
          listKeys: async () => (await settle(db.transaction(SPICY_STORE, "readonly").objectStore(SPICY_STORE).getAllKeys())).filter((key) => typeof key === "string"),
          close: () => db.close()
        });
      };
    });
  }
  async function usingSpicyDb(run2) {
    if (Date.now() - absentAt < SPICY_ABSENT_MS) return false;
    const db = await openSpicyDb();
    if (!db) {
      absentAt = Date.now();
      return false;
    }
    try {
      await run2(db);
      return true;
    } finally {
      db.close();
    }
  }
  function onSpicyLyricsChange(listener) {
    listeners.add(listener);
  }
  function markReady(uri) {
    if (!storedUris.has(uri) || presentUris.has(uri) || state.placeholderUri === uri) return;
    presentUris.add(uri);
    notifyChange();
  }
  function forget(uri) {
    writtenUris.delete(uri);
    storedUris.delete(uri);
    if (presentUris.delete(uri)) notifyChange();
  }
  async function removeOurEntries(db, keepUris = /* @__PURE__ */ new Set()) {
    const keys = (await db.listKeys()).filter((key) => key.startsWith("spotify:local:") && !keepUris.has(key));
    for (const key of keys) {
      if (isOurTtml(await db.getRaw(key))) await db.remove(key);
    }
    for (const uri of [...writtenUris]) if (!keepUris.has(uri)) forget(uri);
  }
  async function trimEntries(db) {
    const keep = /* @__PURE__ */ new Set([state.placeholderUri]);
    for (const uri of [...writtenUris]) {
      if (writtenUris.size <= SPICY_KEEP_LIMIT) return;
      if (keep.has(uri)) continue;
      forget(uri);
      doneUris.delete(uri);
      await db.remove(uri);
    }
  }
  async function provideNow(uri) {
    const track = trackOfUri(uri);
    if (!track) return;
    let occupied = false;
    const present = await usingSpicyDb(async (db) => {
      if (!cleanedUp) {
        cleanedUp = true;
        await removeOurEntries(db, /* @__PURE__ */ new Set([uri]));
      }
      const existing = await db.getRaw(uri);
      if (!existing) return;
      occupied = true;
      doneUris.add(uri);
      storedUris.add(uri);
      if (isOurTtml(existing)) writtenUris.add(uri);
      debug("spicy", isOurTtml(existing) ? "lyrics are already in Spicy Lyrics" : "kept the lyrics that were uploaded to Spicy Lyrics", uri);
    });
    if (!present) {
      debug("spicy", "Spicy Lyrics' lyrics database was not found, so nothing was handed over");
      return;
    }
    if (occupied) return;
    const result = await loadLyrics(track);
    const wordLines = await loadWordLines(result).catch((error) => {
      debug("spicy", "could not read the word-synced lyrics", error);
      return null;
    });
    const ttml = toTtml(result, track.durationMs / 1e3, wordLines);
    if (!spicyEnabled()) return;
    doneUris.add(uri);
    if (!ttml) {
      debug("spicy", "no lyrics to hand over for", uri);
      return;
    }
    await usingSpicyDb(async (db) => {
      await db.put(uri, ttml);
      writtenUris.add(uri);
      storedUris.add(uri);
      await trimEntries(db);
      debug("spicy", `handed over the lyrics (${ttml.length} characters) for`, uri);
    });
  }
  function lookup(uri) {
    if (!spicyEnabled() || typeof uri !== "string" || !uri.startsWith("spotify:local:") || doneUris.has(uri)) return Promise.resolve();
    if (Date.now() - (failedAtMs.get(uri) ?? 0) < SPICY_RETRY_MS) return Promise.resolve();
    let job2 = lookups.get(uri);
    if (!job2) {
      job2 = provideNow(uri).catch((error) => {
        failedAtMs.set(uri, Date.now());
        console.warn("[Synthesis Spicetify] could not hand the lyrics to Spicy Lyrics", error);
      }).finally(() => lookups.delete(uri));
      lookups.set(uri, job2);
    }
    return job2;
  }
  function provideSpicyLyrics(uri, { beforeStart = false } = {}) {
    const job2 = lookup(uri);
    return beforeStart ? job2.then(() => markReady(uri)) : job2;
  }
  function provideSpicyLyricsBefore(uri, ms = SPICY_WAIT_MS) {
    const job2 = provideSpicyLyrics(uri, { beforeStart: true });
    if (!spicyEnabled()) return job2;
    let timer;
    const limit = new Promise((resolve) => timer = setTimeout(resolve, ms));
    return Promise.race([job2, limit]).finally(() => clearTimeout(timer));
  }
  function syncSpicyLyrics() {
    globalThis.document?.body?.classList.toggle("ss-track-active", Boolean(state.current) && state.status !== "idle");
    if (!state.current || state.status === "idle" || !state.placeholderUri) return;
    void provideSpicyLyrics(state.placeholderUri);
  }
  async function clearSpicyLyrics() {
    doneUris.clear();
    failedAtMs.clear();
    absentAt = 0;
    storedUris.clear();
    if (presentUris.size) {
      presentUris.clear();
      notifyChange();
    }
    await usingSpicyDb((db) => removeOurEntries(db)).catch((error) => console.warn("[Synthesis Spicetify] could not clean up Spicy Lyrics' database", error));
  }
  var TTML_MARKER, SPICY_KEEP_LIMIT, SPICY_RETRY_MS, SPICY_WAIT_MS, SPICY_ABSENT_MS, SPICY_DB, SPICY_STORE, MAX_SYLLABLE_CHARS, writtenUris, storedUris, presentUris, listeners, doneUris, failedAtMs, lookups, cleanedUp, absentAt, spicyEnabled, escapeTtml, segmenter, lengthOf, isOurTtml, notifyChange, spicyHasLyrics, trackOfUri;
  var init_spicy = __esm({
    "src/lyrics/spicy.js"() {
      init_config();
      init_saved();
      init_state();
      init_log();
      init_lrclib();
      init_lyricsfile();
      TTML_MARKER = "synthesis-spicetify";
      SPICY_KEEP_LIMIT = 12;
      SPICY_RETRY_MS = 6e4;
      SPICY_WAIT_MS = 1500;
      SPICY_ABSENT_MS = 3e4;
      SPICY_DB = "spicylyrics";
      SPICY_STORE = "lyricsStore";
      MAX_SYLLABLE_CHARS = 8;
      writtenUris = /* @__PURE__ */ new Set();
      storedUris = /* @__PURE__ */ new Set();
      presentUris = /* @__PURE__ */ new Set();
      listeners = /* @__PURE__ */ new Set();
      doneUris = /* @__PURE__ */ new Set();
      failedAtMs = /* @__PURE__ */ new Map();
      lookups = /* @__PURE__ */ new Map();
      cleanedUp = false;
      absentAt = 0;
      spicyEnabled = () => config.lyricsEnabled && config.spicyLyrics;
      escapeTtml = (text) => String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]);
      segmenter = new Intl.Segmenter(void 0, { granularity: "word" });
      lengthOf = (text) => [...text.trim()].length;
      isOurTtml = (raw) => typeof raw === "string" && raw.includes(`<!-- ${TTML_MARKER} -->`);
      notifyChange = () => {
        for (const listener of listeners) {
          try {
            listener();
          } catch (error) {
            console.warn("[Synthesis Spicetify] a Spicy Lyrics listener failed", error);
          }
        }
      };
      spicyHasLyrics = (uri) => Boolean(spicyEnabled() && uri && presentUris.has(uri));
      trackOfUri = (uri) => placeholderTracks.get(uri) ?? savedTracks[uri] ?? (state.placeholderUri === uri ? state.current : null);
    }
  });

  // src/lyrics/source.js
  function sourceLink({ sourceId }) {
    if (!sourceId) return null;
    return h("button", { class: "ss-link ss-lyrics-source", title: t("lyricsSourceOpen"), onClick: () => openExternal(`${TRACK_PAGE}${sourceId}`) }, `${t("lyricsSource")} (#${sourceId}) ↗`);
  }
  var TRACK_PAGE;
  var init_source2 = __esm({
    "src/lyrics/source.js"() {
      init_dom();
      init_i18n();
      init_util();
      TRACK_PAGE = "https://lrclib.net/tracks/";
    }
  });

  // src/lyrics/words.js
  function paintWords(els, line, seconds) {
    if (!els?.length) return;
    els.forEach((el, i) => el.classList.toggle("ss-word-on", seconds >= line.words[i].time));
  }
  var WORD_LEAD_SECONDS, wordElements;
  var init_words = __esm({
    "src/lyrics/words.js"() {
      init_dom();
      WORD_LEAD_SECONDS = 0.05;
      wordElements = (line) => (line.words ?? []).map((word) => h("span", { class: "ss-word" }, word.text));
    }
  });

  // src/lyrics/card.js
  function ensureCard() {
    if (card.el) return;
    const title = h("div", { class: "ss-card-title" }, t("lyricsButton"));
    const expand = h("button", { class: "ss-btn ss-card-expand", title: t("lyricsExpand"), "aria-label": t("lyricsExpand"), onClick: () => card.onExpand?.(), html: ICONS.expand });
    const lines = h("div", { class: "ss-card-lines" });
    const body = h("div", { class: "ss-card-body" }, lines);
    const foot = h("div", { class: "ss-card-foot" });
    card.el = h("div", { class: "ss-card" }, h("div", { class: "ss-card-head" }, title, expand), body, foot);
    card.parts = { title, body, lines, foot };
    for (const name of ["wheel", "touchmove", "pointerdown"]) {
      body.addEventListener(name, () => card.userScrollAt = performance.now(), { passive: true });
    }
  }
  function findHost() {
    const root = document.querySelector(NPV_ROOT_SELECTOR);
    if (!root) return null;
    const section = root.querySelector(SECTION_SELECTOR);
    if (section?.parentElement) return { parent: section.parentElement, top: true };
    const below = root.querySelector(COVER_SELECTOR)?.nextElementSibling;
    return below ? { parent: below, top: false } : null;
  }
  function mount() {
    const host = findHost();
    if (!host) return false;
    ensureCard();
    if (card.el.parentElement !== host.parent) host.top ? host.parent.prepend(card.el) : host.parent.append(card.el);
    return true;
  }
  function unmount() {
    cancelAnimationFrame(card.frame);
    card.frame = 0;
    card.token++;
    card.key = null;
    card.lines = null;
    card.lineEls = [];
    card.wordEls = [];
    card.active = -1;
    card.el?.remove();
  }
  function resetLines() {
    cancelAnimationFrame(card.frame);
    card.frame = 0;
    card.lines = null;
    card.lineEls = [];
    card.wordEls = [];
    card.active = -1;
    card.parts.body.scrollTop = 0;
    card.userScrollAt = 0;
    card.parts.foot.replaceChildren();
  }
  function showMessage(text, retry) {
    resetLines();
    card.parts.lines.replaceChildren(h("div", { class: "ss-card-status" }, text, retry ? h("button", { class: "ss-link", onClick: retry }, t("retry")) : null));
  }
  function drawSynced(synced) {
    card.lines = synced;
    card.active = -1;
    card.wordEls = synced.map(wordElements);
    card.lineEls = synced.map((line, i) => {
      const content2 = card.wordEls[i].length ? card.wordEls[i] : [line.text || "♪"];
      return h("p", { class: line.text ? "ss-card-line" : "ss-card-line ss-card-gap", onClick: () => seekSpotify(line.time) }, ...content2);
    });
    card.parts.lines.replaceChildren(...card.lineEls);
  }
  async function upgradeToWords(result, token) {
    try {
      const words = await loadWordLines(result);
      if (words && token === card.token) drawSynced(words);
    } catch (error) {
      logWarn("could not read the word-synced lyrics", error);
    }
  }
  function render(result) {
    resetLines();
    const { lines, foot } = card.parts;
    if (result.kind === "synced") {
      drawSynced(result.lines);
      upgradeToWords(result, card.token);
      card.frame = requestAnimationFrame(tick);
    } else if (result.kind === "plain") {
      lines.replaceChildren(...result.text.split(/\r?\n/).map((text) => h("p", { class: text.trim() ? "ss-card-line ss-card-plain" : "ss-card-space" }, text)));
    } else {
      showMessage(t(result.kind === "instrumental" ? "lyricsInstrumental" : "lyricsNone"));
    }
    const link = sourceLink(result);
    if (link) foot.append(link);
  }
  function setAccent(url, token) {
    card.el.style.removeProperty("--ss-lyrics-accent");
    accentColor(url).then((rgb) => {
      if (rgb && token === card.token && card.el) card.el.style.setProperty("--ss-lyrics-accent", `rgb(${rgb.join(", ")})`);
    });
  }
  async function show(track) {
    const token = ++card.token;
    card.key = trackKey(track);
    setAccent(track.thumbnail, token);
    showMessage(t("lyricsLoading"));
    try {
      const result = await loadLyrics(track);
      if (token === card.token) render(result);
    } catch (error) {
      if (token !== card.token) return;
      logWarn("lyrics lookup failed", error);
      showMessage(t("lyricsFailed", error?.message || error), () => show(track));
    }
  }
  function setActive(index) {
    const els = card.lineEls;
    els.forEach((el2, i) => {
      el2.classList.toggle("ss-card-active", i === index);
      el2.classList.toggle("ss-card-past", i < index);
    });
    card.active = index;
    const el = els[index];
    if (!el || performance.now() - card.userScrollAt < MANUAL_SCROLL_HOLD_MS) return;
    const { body } = card.parts;
    body.scrollTo({ top: el.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2, behavior: "smooth" });
  }
  function tick() {
    if (!card.lines || !card.el?.isConnected) {
      card.frame = 0;
      return;
    }
    card.frame = requestAnimationFrame(tick);
    const index = lineIndexAt(card.lines, runtime.player.currentTime + LEAD_SECONDS);
    if (index !== card.active) setActive(index);
    paintWords(card.wordEls[card.active], card.lines[card.active], runtime.player.currentTime + WORD_LEAD_SECONDS);
  }
  function apply() {
    const track = card.want;
    if (!track) {
      if (card.el?.isConnected) unmount();
      return;
    }
    if (!mount()) {
      if (card.key !== null) unmount();
      return;
    }
    if (card.key !== trackKey(track)) show(track);
    else if (card.lines && !card.frame) card.frame = requestAnimationFrame(tick);
  }
  function scheduleApply() {
    if (card.timer) return;
    card.timer = setTimeout(() => {
      card.timer = 0;
      apply();
    }, DEBOUNCE_MS);
  }
  function revealCard() {
    card.el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function syncCard(track) {
    card.want = track;
    apply();
  }
  function initCard({ onExpand }) {
    card.onExpand = onExpand;
    new MutationObserver(scheduleApply).observe(document.body, { childList: true, subtree: true });
    setInterval(apply, RECHECK_MS);
  }
  var LEAD_SECONDS, MANUAL_SCROLL_HOLD_MS, RECHECK_MS, DEBOUNCE_MS, SECTION_SELECTOR, card, findCover, isPanelOpen, isCardShown;
  var init_card = __esm({
    "src/lyrics/card.js"() {
      init_dom();
      init_i18n();
      init_icons();
      init_accent();
      init_audio_cache();
      init_control();
      init_state();
      init_lrc();
      init_lrclib();
      init_lyricsfile();
      init_source2();
      init_words();
      init_log();
      init_spotify_ui();
      LEAD_SECONDS = 0.15;
      MANUAL_SCROLL_HOLD_MS = 3e3;
      RECHECK_MS = 1500;
      DEBOUNCE_MS = 100;
      SECTION_SELECTOR = "section";
      card = {
        el: null,
        // the card
        parts: null,
        // { title, body, lines, foot }
        want: null,
        // the track the card should show, or null when it should not be there
        key: null,
        // track key the card shows
        token: 0,
        // every lookup takes a new one, which drops the answer of an older lookup
        lines: null,
        // synced lines of the shown track, or null
        lineEls: [],
        wordEls: [],
        // per line: the word elements, or an empty list
        active: -1,
        frame: 0,
        userScrollAt: 0,
        timer: 0,
        // a DOM-change check is already scheduled
        onExpand: null
      };
      findCover = () => document.querySelector(NPV_ROOT_SELECTOR)?.querySelector(COVER_SELECTOR) ?? null;
      isPanelOpen = () => Boolean(findHost());
      isCardShown = () => Boolean(card.el?.isConnected);
    }
  });

  // src/comments/card.js
  function ensureCard2() {
    if (card2.el) return;
    card2.toggle = h("button", { class: "ss-link", onClick: () => setOpen(!card2.open) });
    card2.list = h("div", {});
    card2.foot = h("div", { class: "ss-comments-status" });
    card2.body = h("div", { class: "ss-comments-body" }, card2.list, card2.foot);
    card2.el = h("div", { class: "ss-comments" }, h("div", { class: "ss-comments-head" }, h("div", { class: "ss-comments-title" }, t("commentsTitle")), card2.toggle), card2.body);
    for (const name of ["wheel", "touchmove", "pointerdown"]) {
      card2.body.addEventListener(name, () => card2.userScrollAt = performance.now(), { passive: true });
    }
  }
  function setOpen(open) {
    card2.open = open;
    card2.key = null;
    apply2();
  }
  function row({ author, text, at, meta, avatar }) {
    const time = at === null || at === void 0 ? null : h("button", { class: "ss-comment-time", onClick: () => seekSpotify(at) }, formatTime2(at));
    const body = h("div", { class: "ss-comment-text", onClick: (event) => event.currentTarget.classList.toggle("ss-comment-expanded") }, text);
    if (!author) return h("div", { class: "ss-comment ss-comment-compact" }, time || h("span", {}), body);
    const icon = h("div", { class: "ss-comment-avatar" }, [...author][0]);
    if (avatar) icon.append(h("img", { src: avatar, alt: "", loading: "lazy", onError: (event) => event.currentTarget.remove() }));
    const head = h("div", { class: "ss-comment-head" }, h("span", { class: "ss-comment-author" }, author), time);
    return h("div", { class: "ss-comment" }, icon, h("div", { class: "ss-comment-main" }, head, body, meta ? h("div", { class: "ss-comment-meta" }, meta) : h("span", {})));
  }
  function setStatus(text, label, action) {
    card2.foot.replaceChildren(...[text, action ? h("button", { class: "ss-link", onClick: action }, label) : null].filter(Boolean));
  }
  async function loadPage(track, token, cursor) {
    setStatus(t("commentsLoading"));
    try {
      const { comments, next, follow: follow3 } = await providers[track.provider].fetchComments(track, cursor);
      if (token !== card2.token) return;
      const rows = comments.map(row);
      card2.list.append(...rows);
      if (follow3) card2.timed = comments.map((comment, i) => ({ at: comment.at, el: rows[i] }));
      if (next) setStatus("", t("commentsMore"), () => loadPage(track, token, next));
      else setStatus(card2.list.childElementCount ? "" : t("commentsNone"));
    } catch (error) {
      if (token !== card2.token) return;
      logWarn("comment lookup failed", error);
      setStatus(t("commentsFailed", error?.message || error), t("retry"), () => loadPage(track, token, cursor));
    }
  }
  function show2(track) {
    const token = ++card2.token;
    card2.key = trackKey(track);
    card2.timed = [];
    card2.active = -1;
    card2.list.replaceChildren();
    card2.foot.replaceChildren();
    card2.body.hidden = !card2.open;
    card2.toggle.textContent = t(card2.open ? "commentsHide" : "commentsShow");
    if (card2.open) loadPage(track, token);
  }
  function follow() {
    if (!card2.timed.length || !card2.el?.isConnected) return;
    const now = runtime.player.currentTime;
    let index = -1;
    while (index + 1 < card2.timed.length && card2.timed[index + 1].at <= now) index++;
    if (index === card2.active) return;
    card2.timed[card2.active]?.el.classList.remove("ss-comment-active");
    card2.active = index;
    const el = card2.timed[index]?.el;
    el?.classList.add("ss-comment-active");
    if (performance.now() - card2.userScrollAt < MANUAL_SCROLL_HOLD_MS2) return;
    card2.body.scrollTo({ top: el ? el.offsetTop - card2.body.clientHeight + el.offsetHeight : 0, behavior: "smooth" });
  }
  function apply2() {
    const track = card2.want;
    const host = track && findHost();
    if (!host) {
      card2.el?.remove();
      card2.token++;
      card2.key = null;
      return;
    }
    ensureCard2();
    if (card2.el.parentElement !== host.parent) {
      const lyrics = host.parent.querySelector(":scope > .ss-card");
      if (lyrics) lyrics.after(card2.el);
      else host.top ? host.parent.prepend(card2.el) : host.parent.append(card2.el);
    }
    if (card2.key !== trackKey(track)) show2(track);
  }
  function syncComments(track) {
    card2.want = config.commentsEnabled && track && providers[track.provider]?.fetchComments ? track : null;
    if (card2.want && !card2.followTimer) {
      let ticks = 0;
      card2.followTimer = setInterval(() => {
        if (++ticks % (RECHECK_MS2 / 250) === 0) apply2();
        follow();
      }, 250);
    } else if (!card2.want && card2.followTimer) {
      clearInterval(card2.followTimer);
      card2.followTimer = 0;
    }
    apply2();
  }
  var RECHECK_MS2, MANUAL_SCROLL_HOLD_MS2, card2, formatTime2;
  var init_card2 = __esm({
    "src/comments/card.js"() {
      init_config();
      init_dom();
      init_i18n();
      init_card();
      init_audio_cache();
      init_control();
      init_state();
      init_providers();
      init_log();
      RECHECK_MS2 = 1500;
      MANUAL_SCROLL_HOLD_MS2 = 3e3;
      card2 = { el: null, body: null, list: null, foot: null, toggle: null, want: null, key: null, open: false, token: 0, timed: [], active: -1, userScrollAt: 0, followTimer: 0 };
      formatTime2 = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
    }
  });

  // src/lyrics/view.js
  function ensureButton() {
    if (view.button) return view.button;
    view.button = h("button", { class: "ss-lyrics-btn", title: t("lyricsButton"), "aria-label": t("lyricsButton"), onClick: () => onButtonClick(), html: LYRICS_ICON });
    return view.button;
  }
  function mountButton(shown) {
    const button = ensureButton();
    button.hidden = !shown;
    if (!shown) return;
    const anchor = ANCHOR_SELECTORS.map((selector) => document.querySelector(selector)).find((el) => el?.parentElement);
    const floating = !anchor;
    button.classList.toggle("ss-lyrics-fab", floating);
    if (floating) {
      if (button.parentElement !== document.body) document.body.append(button);
    } else {
      button.className = `${anchor.className} ss-lyrics-btn${view.open ? " ss-lyrics-btn-on" : ""}`;
      if (button.nextElementSibling !== anchor || button.parentElement !== anchor.parentElement) anchor.before(button);
    }
    paintButton();
  }
  function paintButton() {
    const button = view.button;
    if (!button) return;
    button.classList.toggle("ss-lyrics-btn-off", avail.status !== "found");
    button.classList.toggle("ss-lyrics-btn-none", avail.status === "none");
    const label = avail.status === "none" ? t("lyricsNone") : t("lyricsButton");
    button.title = label;
    button.setAttribute("aria-label", label);
    if (avail.status === "none") button.setAttribute("aria-disabled", "true");
    else button.removeAttribute("aria-disabled");
  }
  function onButtonClick() {
    if (view.open) return closeLyrics();
    if (avail.status === "none") return;
    if (avail.status !== "found") return openLyrics();
    if (spicyHasLyrics(state.placeholderUri)) return openLyrics();
    showInPanel();
  }
  function showInPanel() {
    if (isCardShown()) return revealCard();
    const toggle = isPanelOpen() ? null : document.querySelector(NPV_BUTTON_SELECTOR);
    if (!toggle) return openLyrics();
    toggle.click();
    setTimeout(() => {
      if (!isCardShown()) openLyrics();
    }, PANEL_WAIT_MS);
  }
  function setAvailability(key, status) {
    if (avail.key !== key) return;
    avail.status = status;
    paintButton();
    syncLyricsCard();
  }
  function syncLyricsCard() {
    const track = trackAvailable() ? state.current : null;
    syncCard(track && avail.status === "found" && avail.key === trackKey(track) && !spicyHasLyrics(state.placeholderUri) ? track : null);
  }
  function checkAvailability(track) {
    const key = trackKey(track);
    if (avail.key !== key) {
      avail.key = key;
      avail.status = "loading";
      avail.started = false;
      paintButton();
    }
    if (avail.started) return;
    if (!(track.durationMs > 0) && state.status === "loading") return;
    avail.started = true;
    loadLyrics(track).then((result) => setAvailability(key, resultStatus(result))).catch((error) => {
      logWarn("lyrics lookup failed", error);
      setAvailability(key, "failed");
    });
  }
  function setButtonActive(active) {
    view.button?.classList.toggle("ss-lyrics-btn-on", active);
  }
  function ensureRoot() {
    if (view.root) return;
    const title = h("div", { class: "ss-lyrics-title" });
    const sub = h("div", { class: "ss-lyrics-sub" });
    const lines = h("div", { class: "ss-lyrics-lines" });
    const body = h("div", { class: "ss-lyrics-body" }, lines);
    const foot = h("div", { class: "ss-lyrics-foot" });
    const close = h("button", { class: "ss-btn ss-lyrics-close", title: t("lyricsClose"), "aria-label": t("lyricsClose"), onClick: () => closeLyrics(), html: ICONS.close });
    view.root = h("div", { class: "ss-lyrics", hidden: true }, h("div", { class: "ss-lyrics-head" }, h("div", { class: "ss-lyrics-meta" }, title, sub), close), body, foot);
    view.parts = { title, sub, body, lines, foot };
    for (const name of ["wheel", "touchmove", "pointerdown"]) {
      body.addEventListener(name, () => view.userScrollAt = performance.now(), { passive: true });
    }
    document.body.append(view.root);
  }
  function placeRoot() {
    const box = document.querySelector(MAIN_VIEW_SELECTOR)?.getBoundingClientRect();
    const usable = box && box.width > 0 && box.height > 0;
    Object.assign(view.root.style, usable ? { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` } : { left: "0", top: "0", width: "100%", height: "100%" });
  }
  function setBackground(url, token) {
    view.root.style.removeProperty("--ss-lyrics-accent");
    accentColor(url).then((rgb) => {
      if (rgb && token === view.token && view.root) view.root.style.setProperty("--ss-lyrics-accent", `rgb(${rgb.join(", ")})`);
    });
  }
  function showMessage2(text, retry) {
    const { lines, foot } = view.parts;
    view.lines = null;
    view.lineEls = [];
    view.wordEls = [];
    view.active = -1;
    lines.replaceChildren(h("div", { class: "ss-lyrics-status" }, text, retry ? h("button", { class: "ss-link", onClick: retry }, t("retry")) : null));
    foot.replaceChildren();
  }
  function drawSynced2(synced) {
    view.lines = synced;
    view.active = -1;
    view.wordEls = synced.map(wordElements);
    view.lineEls = synced.map((line, i) => {
      const content2 = view.wordEls[i].length ? view.wordEls[i] : [line.text || "♪"];
      return h("p", { class: line.text ? "ss-lyric" : "ss-lyric ss-lyric-gap", onClick: () => seekSpotify(line.time) }, ...content2);
    });
    view.parts.lines.replaceChildren(...view.lineEls);
  }
  async function upgradeToWords2(result, token) {
    try {
      const words = await loadWordLines(result);
      if (words && token === view.token && view.open) drawSynced2(words);
    } catch (error) {
      logWarn("could not read the word-synced lyrics", error);
    }
  }
  function showResult(result) {
    const { lines, body, foot } = view.parts;
    view.lines = null;
    view.lineEls = [];
    view.wordEls = [];
    view.active = -1;
    body.scrollTop = 0;
    if (result.kind === "synced") {
      drawSynced2(result.lines);
      upgradeToWords2(result, view.token);
    } else if (result.kind === "plain") {
      lines.replaceChildren(...result.text.split(/\r?\n/).map((text) => h("p", { class: text.trim() ? "ss-lyric ss-lyric-plain" : "ss-lyric-space" }, text)));
      foot.append(`${t("lyricsPlainNote")} `);
    } else {
      showMessage2(t(result.kind === "instrumental" ? "lyricsInstrumental" : "lyricsNone"));
    }
    const link = sourceLink(result);
    if (link) foot.append(link);
  }
  async function showTrack(track) {
    const token = ++view.token;
    view.key = trackKey(track);
    setText(view.parts.title, track.title);
    setText(view.parts.sub, (track.artists || []).join(", "));
    setBackground(track.thumbnail, token);
    showMessage2(t("lyricsLoading"));
    try {
      const result = await loadLyrics(track);
      setAvailability(trackKey(track), resultStatus(result));
      if (token === view.token) showResult(result);
    } catch (error) {
      if (token !== view.token) return;
      logWarn("lyrics lookup failed", error);
      showMessage2(t("lyricsFailed", error?.message || error), () => showTrack(track));
    }
  }
  function setActive2(index) {
    const els = view.lineEls;
    els.forEach((el2, i) => {
      el2.classList.toggle("ss-lyric-active", i === index);
      el2.classList.toggle("ss-lyric-past", i < index);
    });
    view.active = index;
    const el = els[index];
    if (!el || performance.now() - view.userScrollAt < MANUAL_SCROLL_HOLD_MS3) return;
    const { body } = view.parts;
    body.scrollTo({ top: el.offsetTop - body.clientHeight / 2 + el.offsetHeight / 2, behavior: "smooth" });
  }
  function tick2() {
    if (!view.open) return;
    view.frame = requestAnimationFrame(tick2);
    if (!view.lines) return;
    const index = lineIndexAt(view.lines, runtime.player.currentTime + LEAD_SECONDS2);
    if (index !== view.active) setActive2(index);
    paintWords(view.wordEls[view.active], view.lines[view.active], runtime.player.currentTime + WORD_LEAD_SECONDS);
  }
  function openLyrics() {
    if (view.open || !trackAvailable()) return;
    ensureRoot();
    view.open = true;
    view.root.hidden = false;
    placeRoot();
    view.resizeObserver = new ResizeObserver(placeRoot);
    const main = document.querySelector(MAIN_VIEW_SELECTOR);
    if (main) view.resizeObserver.observe(main);
    setButtonActive(true);
    showTrack(state.current);
    view.userScrollAt = 0;
    view.frame = requestAnimationFrame(tick2);
  }
  function closeLyrics() {
    if (!view.open) return;
    view.open = false;
    cancelAnimationFrame(view.frame);
    view.resizeObserver?.disconnect();
    view.resizeObserver = null;
    view.token++;
    view.key = null;
    view.root.hidden = true;
    setButtonActive(false);
  }
  function syncLyrics() {
    if (!trackAvailable()) {
      closeLyrics();
      syncCard(null);
      avail.key = null;
      if (view.button) mountButton(false);
      return;
    }
    checkAvailability(state.current);
    mountButton(true);
    syncLyricsCard();
    if (view.open && view.key !== trackKey(state.current)) showTrack(state.current);
  }
  function initLyrics() {
    initCard({ onExpand: openLyrics });
    onSpicyLyricsChange(() => syncLyricsCard());
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && view.open) closeLyrics();
    });
    try {
      Spicetify.Platform.History.listen(() => closeLyrics());
    } catch (error) {
      logWarn("could not watch page changes for the lyrics view", error);
    }
  }
  var LEAD_SECONDS2, MANUAL_SCROLL_HOLD_MS3, PANEL_WAIT_MS, LYRICS_ICON, view, avail, resultStatus, trackAvailable;
  var init_view = __esm({
    "src/lyrics/view.js"() {
      init_config();
      init_dom();
      init_i18n();
      init_icons();
      init_accent();
      init_audio_cache();
      init_control();
      init_state();
      init_card();
      init_spicy();
      init_lrc();
      init_lyricsfile();
      init_lrclib();
      init_source2();
      init_words();
      init_log();
      init_spotify_ui();
      LEAD_SECONDS2 = 0.15;
      MANUAL_SCROLL_HOLD_MS3 = 3e3;
      PANEL_WAIT_MS = 1e3;
      LYRICS_ICON = svg(
        "M13.426 2.574a2.831 2.831 0 00-4.797 1.55l3.247 3.247a2.831 2.831 0 001.55-4.797zM10.5 8.118l-2.619-2.62A63303.13 63303.13 0 004.74 9.075L2.065 12.12a1.287 1.287 0 001.816 1.816l3.06-2.688 3.56-3.129zM7.12 4.094a4.331 4.331 0 114.786 4.786l-3.974 3.493-3.06 2.689a2.787 2.787 0 01-3.933-3.933l2.676-3.045 3.505-3.99z"
      );
      view = {
        button: null,
        // the lyrics button of the player bar
        root: null,
        // the overlay
        parts: null,
        // { title, sub, body, lines, foot }
        open: false,
        key: null,
        // track key the view shows
        token: 0,
        // every lookup takes a new one, which drops the answer of an older lookup
        lines: null,
        // synced lines of the shown track, or null
        lineEls: [],
        wordEls: [],
        // per line: the word elements, or an empty list
        active: -1,
        frame: 0,
        userScrollAt: 0,
        resizeObserver: null
      };
      avail = { key: null, status: "loading", started: false };
      resultStatus = (result) => result.kind === "synced" || result.kind === "plain" ? "found" : "none";
      trackAvailable = () => config.lyricsEnabled && Boolean(state.current) && state.status !== "idle";
    }
  });

  // src/ui/playerbar.js
  function syncPlayerUi() {
    syncMediaSession();
    syncTakeover();
    syncLyrics();
    syncComments(isTrackActive() ? state.current : null);
    syncSpicyLyrics();
  }
  function ensureTakeoverUi() {
    if (takeover.ui) return takeover.ui;
    const cover = h("img", { class: "ss-np-cover", alt: "" });
    const title = h("button", {
      class: "ss-np-title",
      title: t("openBrowser"),
      onClick: () => state.current && openInBrowser(state.current)
    });
    const sub = h("div", { class: "ss-np-sub" });
    const add = h("button", {
      class: "ss-btn ss-add ss-np-add",
      title: t("saveToPlaylist"),
      "aria-label": t("saveToPlaylist"),
      "aria-haspopup": "menu",
      "aria-expanded": "false",
      html: ICONS.addCircle,
      onClick: (event) => state.current && openPlaylistPicker(state.current, event.currentTarget)
    });
    const np = h("div", { class: "ss-own ss-np" }, cover, h("div", { class: "ss-np-text" }, title, sub), add);
    takeover.ui = { np, cover, title, sub, lastCoverUrl: "" };
    return takeover.ui;
  }
  function lookupHosts() {
    if (!takeover.widget?.isConnected) takeover.widget = document.querySelector(NOW_PLAYING_SELECTOR);
  }
  function mountInto(host, own) {
    host.dataset.ssHost = "1";
    if (own.parentElement !== host) host.append(own);
  }
  function syncTakeover() {
    if (!isTrackActive()) {
      if (takeover.active) {
        takeover.active = false;
        document.body.classList.remove("ss-takeover");
      }
      return false;
    }
    lookupHosts();
    const { widget } = takeover;
    if (!widget) {
      takeover.active = false;
      document.body.classList.remove("ss-takeover");
      if (!takeover.warned) {
        takeover.warned = true;
        logWarn("now playing widget not found, the track is not shown in the player bar", NOW_PLAYING_SELECTOR);
      }
      return false;
    }
    takeover.warned = false;
    const ui = ensureTakeoverUi();
    mountInto(widget, ui.np);
    const track = state.current;
    const providerLabel = providers[track.provider]?.label;
    const artists = [track.artists.join(", "), providerLabel].filter(Boolean).join(" · ");
    setText(ui.title, track.title);
    const showProgress = state.status === "loading" && performance.now() - state.loadStartedAt >= LOADING_PERCENT_DELAY_MS;
    setText(ui.sub, showProgress ? `${t("loading", state.progress)}  -  ${artists}` : artists);
    setCover(ui, track.thumbnail);
    document.body.classList.add("ss-takeover");
    takeover.active = true;
    return true;
  }
  var takeover, isTrackActive;
  var init_playerbar = __esm({
    "src/ui/playerbar.js"() {
      init_spotify_ui();
      init_constants();
      init_dom();
      init_i18n();
      init_icons();
      init_images();
      init_spicy();
      init_card2();
      init_view();
      init_media_session();
      init_picker();
      init_state();
      init_providers();
      init_log();
      takeover = { active: false, ui: null, widget: null, warned: false };
      isTrackActive = () => Boolean(state.current) && state.status !== "idle";
    }
  });

  // src/playback/sync.js
  function audioCanPlayAt(seconds) {
    if (!runtime.activeStream || runtime.activeStream.sink.isComplete() || runtime.activeStream.job.finished) return true;
    const duration = trackDurationSec();
    const ranges = runtime.player.buffered;
    for (let i = 0; i < ranges.length; i++) {
      if (seconds < ranges.start(i) - 0.05) continue;
      if (ranges.end(i) >= seconds + RESUME_MARGIN || ranges.end(i) >= duration - 0.1) return true;
    }
    return false;
  }
  function holdClock() {
    state.holding = true;
    runtime.player.pause();
    state.suppressUntil = Date.now() + 500;
    Spicetify.Player.pause();
  }
  function releaseClock() {
    if (!state.holding) return;
    state.holding = false;
    const at = runtime.player.currentTime;
    if (Math.abs(at - spotifyPosition()) > SYNC_TOLERANCE) seekSpotify(at);
    runtime.startupUntil = Date.now() + STARTUP_FOLLOW_MS;
    startupSeekAt = 0;
    Spicetify.Player.play();
  }
  function syncSlave() {
    if (state.status === "idle" || state.status === "loading") return;
    if (!state.placeholderUri || readSpotify().uri !== state.placeholderUri) return;
    const position = spotifyPosition();
    if (state.holding) {
      if (!audioCanPlayAt(position)) {
        if (Spicetify.Player.isPlaying()) {
          state.suppressUntil = Date.now() + 300;
          Spicetify.Player.pause();
        }
        return;
      }
      state.holding = false;
      Spicetify.Player.play();
      return;
    }
    if (!Spicetify.Player.isPlaying()) {
      if (!runtime.player.paused) runtime.player.pause();
      if (state.status !== "paused") {
        state.status = "paused";
        syncPlayerUi();
      }
      return;
    }
    const tail = runtime.player.ended && position >= runtime.player.currentTime - 2;
    const drift = runtime.player.currentTime - position;
    let follow3 = !tail && Math.abs(drift) > SYNC_TOLERANCE;
    const startup = Date.now() < runtime.startupUntil;
    const queueSettling = !startup && Date.now() < runtime.followAudioUntil && Math.abs(drift) < QUEUE_FOLLOW_MAX_DRIFT;
    const ahead = follow3 && drift < 0 && -drift < AHEAD_MOVE_MAX;
    if (follow3 && (startup || queueSettling || ahead)) {
      if (Date.now() - startupSeekAt > STARTUP_SEEK_COOLDOWN_MS) {
        startupSeekAt = Date.now();
        debug("sync", `${startup ? "start" : queueSettling ? "queue" : "ahead"}: Spotify ${position.toFixed(2)} -> audio ${runtime.player.currentTime.toFixed(2)} (drift ${drift.toFixed(2)}s)`);
        seekSpotify(runtime.player.currentTime);
      }
      follow3 = false;
      rewindSince = 0;
    } else if (follow3 && drift > 0 && drift < REWIND_CONFIRM_MAX) {
      rewindSince ||= Date.now();
      if (Date.now() - rewindSince < REWIND_CONFIRM_MS) follow3 = false;
    } else {
      rewindSince = 0;
    }
    if (follow3) {
      if (!audioCanPlayAt(position)) {
        holdClock();
        return;
      }
      debug("sync", `seek audio ${runtime.player.currentTime.toFixed(2)} -> ${position.toFixed(2)} (drift ${drift.toFixed(2)}s)`);
      rewindSince = 0;
      seekAudio(position);
    }
    if (runtime.player.paused && !tail) runtime.player.play().catch(() => {
    });
    if (state.status !== "playing") {
      state.status = "playing";
      syncPlayerUi();
    }
  }
  function initSync() {
    setInterval(syncSlave, 250);
  }
  var SYNC_TOLERANCE, REWIND_CONFIRM_MAX, REWIND_CONFIRM_MS, AHEAD_MOVE_MAX, rewindSince, STARTUP_FOLLOW_MS, STARTUP_SEEK_COOLDOWN_MS, startupSeekAt, QUEUE_FOLLOW_MAX_DRIFT, RESUME_MARGIN;
  var init_sync = __esm({
    "src/playback/sync.js"() {
      init_spotify();
      init_control();
      init_state();
      init_stream4();
      init_playerbar();
      init_util();
      SYNC_TOLERANCE = 0.4;
      REWIND_CONFIRM_MAX = 5;
      REWIND_CONFIRM_MS = 600;
      AHEAD_MOVE_MAX = 1;
      rewindSince = 0;
      STARTUP_FOLLOW_MS = 4e3;
      STARTUP_SEEK_COOLDOWN_MS = 800;
      startupSeekAt = 0;
      QUEUE_FOLLOW_MAX_DRIFT = 2;
      RESUME_MARGIN = 1.5;
    }
  });

  // src/playback/control.js
  async function playTrack(track, startAt = 0) {
    const token = ++runtime.playToken;
    const previous = state.current;
    if (previous && (state.status === "loading" || trackKey(previous) !== trackKey(track))) abortLoad(previous);
    if (runtime.outgoing?.fresh) runtime.outgoing.fresh = false;
    else endCrossfade();
    detachStream();
    audio.pause();
    runtime.startupUntil = 0;
    state.current = track;
    state.status = "loading";
    state.progress = 0;
    state.loadStartedAt = performance.now();
    syncPlayerUi();
    setTimeout(() => {
      if (token === runtime.playToken && state.status === "loading") syncPlayerUi();
    }, LOADING_PERCENT_DELAY_MS);
    try {
      const onProgress = (p) => {
        if (token !== runtime.playToken || state.status !== "loading") return;
        state.progress = p;
        syncPlayerUi();
      };
      let url = peekAudioUrl(track);
      let streamed = false;
      if (!url && providers[track.provider].streamable) {
        try {
          await streamTrack(track, token, onProgress);
          streamed = true;
        } catch (error) {
          if (!error?.streamUnsupported) throw error;
          detachStream();
        }
      }
      if (token !== runtime.playToken) return;
      if (!streamed) {
        const equalizerReady = prepareMainEqualizer().catch(() => false);
        url ??= await getAudioUrl(track, onProgress);
        if (token !== runtime.playToken) return;
        await equalizerReady;
        if (token !== runtime.playToken) return;
        audio.src = url;
        syncVolume();
        await audio.play();
        if (token !== runtime.playToken) return;
      }
      if (startAt >= 1) await seekWhenBuffered(startAt, token);
      if (token !== runtime.playToken) return;
      state.status = "playing";
      consecutiveFailures = 0;
      releaseClock();
      startCrossfade();
      persistLastPlayed();
      syncPlayerUi();
      prefetchNext();
      prepareRecommendation(track);
    } catch (error) {
      if (token !== runtime.playToken || error?.name === "AbortError") return;
      logError("playback failed", error);
      notify(t("playFailed", error?.message || error), true);
      consecutiveFailures++;
      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        consecutiveFailures = 0;
        closeTrack();
        return;
      }
      stopTrackAfterError();
    }
  }
  async function seekWhenBuffered(seconds, token) {
    const duration = trackDurationSec();
    if (duration > 0 && seconds > duration - 3) return;
    runtime.player.pause();
    const deadline = Date.now() + 3e4;
    while (token === runtime.playToken && !audioCanPlayAt(seconds) && Date.now() < deadline) await sleep(200);
    for (let i = 0; i < 10 && token === runtime.playToken; i++) {
      seekAudio(seconds);
      await sleep(250);
      if (Math.abs(runtime.player.currentTime - seconds) < 1) break;
    }
    if (token === runtime.playToken) runtime.player.play().catch(() => {
    });
  }
  function persistLastPlayed() {
    if (!config.restoreOnStart || !state.current || !state.placeholderUri) return;
    if (state.status !== "playing" && state.status !== "paused") return;
    if (readSpotify().uri !== state.placeholderUri) return;
    saveLastPlayed(state.current, state.placeholderUri, spotifyPosition());
  }
  function nextQueuedUri() {
    const entry = Spicetify.Queue?.nextTracks?.[0];
    return entry?.contextTrack?.uri ?? entry?.uri;
  }
  function nextQueuedTrack() {
    const uri = nextQueuedUri();
    return uri ? placeholderTracks.get(uri) ?? savedTracks[uri] : void 0;
  }
  function prefetchNext() {
    runtime.prefetchKey = null;
    runtime.followAudioUntil = Date.now() + QUEUE_FOLLOW_MS;
    if (!config.prefetchNext) return;
    try {
      const track = nextQueuedTrack();
      if (!track) return;
      runtime.prefetchKey = trackKey(track);
      getAudioUrl(track).catch(() => {
      });
    } catch (error) {
      logWarn("prefetch skipped", error);
    }
  }
  async function prefetchNextWhenQueued(uri) {
    await waitForQueue(() => nextQueuedUri() === uri, QUEUE_SETTLE_MS);
    prefetchNext();
  }
  function stopTrackAfterError() {
    if (wouldFallIntoLocalFiles()) closeTrack();
    else stopTrack(true);
  }
  function stopTrack(advance) {
    runtime.playToken++;
    endCrossfade();
    abortLoad(state.current);
    detachStream();
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    runtime.startupUntil = 0;
    state.current = null;
    state.status = "idle";
    state.progress = 0;
    state.placeholderUri = null;
    state.holding = false;
    syncPlayerUi();
    if (advance) moveSpotify("next");
  }
  function closeTrack() {
    const onPlaceholder = state.status !== "idle" && readSpotify().uri === state.placeholderUri;
    stopTrack(false);
    if (onPlaceholder && Spicetify.Player.isPlaying()) {
      state.suppressUntil = Date.now() + 500;
      Spicetify.Player.pause();
    }
  }
  function skipNext() {
    runtime.userSkipAt = Date.now();
    Spicetify.Player.next();
  }
  function seekSpotify(seconds) {
    const ms = Math.round(seconds * 1e3);
    Spicetify.Player.seek(ms > 1 ? ms : 0);
  }
  function spotifyPosition() {
    return (Spicetify.Player.getProgress() || 0) / 1e3;
  }
  function requirePlayback() {
    if (config.playbackEnabled) return true;
    notify(t("playbackDisabled"), true);
    return false;
  }
  function initControl() {
    setInterval(persistLastPlayed, 3e3);
    window.addEventListener("beforeunload", persistLastPlayed);
  }
  var MAX_CONSECUTIVE_FAILURES, consecutiveFailures, QUEUE_FOLLOW_MS, QUEUE_SETTLE_MS;
  var init_control = __esm({
    "src/playback/control.js"() {
      init_config();
      init_constants();
      init_spotify();
      init_wait();
      init_i18n();
      init_audio_cache();
      init_crossfade();
      init_equalizer();
      init_events();
      init_recommend();
      init_saved();
      init_state();
      init_stream4();
      init_sync();
      init_providers();
      init_playerbar();
      init_util();
      init_log();
      MAX_CONSECUTIVE_FAILURES = 2;
      consecutiveFailures = 0;
      QUEUE_FOLLOW_MS = 8e3;
      QUEUE_SETTLE_MS = 800;
    }
  });

  // src/handoff/restore.js
  function cancelParking() {
    if (!parking) return;
    parkToken++;
    parking = false;
    state.suppressUntil = 0;
  }
  async function parkAt(seconds, uri) {
    const token = ++parkToken;
    parking = true;
    const cancelled = () => {
      if (token !== parkToken) return true;
      if (Spicetify.Player.data?.item?.uri === uri) return false;
      cancelParking();
      return true;
    };
    try {
      for (let i = 0; i < 6 && !cancelled(); i++) {
        state.suppressUntil = Date.now() + 500;
        if (Spicetify.Player.isPlaying()) Spicetify.Player.pause();
        seekSpotify(seconds);
        await sleep(300);
        if (cancelled()) return;
        if (Math.abs(spotifyPosition() - seconds) < 2) {
          if (runtime.pendingResume) runtime.pendingResume.parked = true;
          break;
        }
      }
      debug("restore", "parked", { wanted: seconds, at: spotifyPosition(), playing: Spicetify.Player.isPlaying() });
      for (let i = 0; i < 4 && !cancelled(); i++) {
        state.suppressUntil = Date.now() + 500;
        if (Spicetify.Player.isPlaying()) Spicetify.Player.pause();
        await sleep(300);
      }
    } finally {
      if (token === parkToken) parking = false;
    }
  }
  async function findRestorableUri(last) {
    const api = Spicetify.Platform?.LocalFilesAPI;
    if (typeof api?.getTracks !== "function") return last.uri;
    try {
      const tracks = await api.getTracks() ?? [];
      const title = placeholderTitle(last.track);
      const found = tracks.find((track) => track.uri === last.uri) ?? tracks.find((track) => isPlaceholderAlbum(track.album?.name) && keyOfItem(track) === title);
      return found?.uri ?? null;
    } catch (error) {
      logWarn("local files index not readable", error);
      return null;
    }
  }
  async function restoreLastTrack() {
    try {
      debug("restore", "start", { playbackEnabled: config.playbackEnabled, restoreOnStart: config.restoreOnStart });
      if (!config.restoreOnStart) return debug("restore", "skipped: the setting is off");
      if (!config.playbackEnabled) return debug("restore", "skipped: playback is switched off");
      const last = loadLastPlayed();
      if (!last || !providers[last.track.provider]) return debug("restore", "skipped: no usable record", last);
      await waitForPlayer(() => Boolean(Spicetify.Player.data?.item), START_WAIT_MS);
      let uri = null;
      for (const deadline = Date.now() + 3e4; Date.now() < deadline; await sleep(1e3)) {
        const playingItem = Boolean(Spicetify.Player.data?.item) && Spicetify.Player.isPlaying();
        if (playingItem || state.status !== "idle") {
          return debug("restore", "skipped: something is already playing", { item: Spicetify.Player.data?.item?.uri, status: state.status });
        }
        uri = await findRestorableUri(last);
        if (uri) break;
      }
      if (!uri) {
        debug("restore", "the placeholder of the last track is not listed, nothing is restored");
        return;
      }
      const title = placeholderTitle(last.track);
      placeholderTracks.set(uri, snapshotTrack(last.track));
      displayInfo.set(title, displayInfoOf(last.track));
      debug("restore", "placing Spotify on the placeholder", { uri, seconds: last.position });
      runtime.restoreHold = { uri, title, seconds: last.position };
      setTimeout(() => runtime.restoreHold = null, 1e4);
      await playPlaceholder(uri, title);
      debug("restore", "Spotify is on the placeholder", { item: Spicetify.Player.data?.item?.uri, parked: runtime.restoreHold === null });
    } catch (error) {
      runtime.restoreHold = null;
      logWarn("could not restore the last track", error);
    } finally {
      restoreSettled = true;
    }
  }
  var START_WAIT_MS, restoreSettled, parking, parkToken;
  var init_restore = __esm({
    "src/handoff/restore.js"() {
      init_config();
      init_actions();
      init_wait();
      init_tags();
      init_control();
      init_saved();
      init_state();
      init_providers();
      init_util();
      init_log();
      START_WAIT_MS = 3e3;
      restoreSettled = false;
      parking = false;
      parkToken = 0;
    }
  });

  // src/handoff/start.js
  function isPlaceholderItem() {
    const item = Spicetify.Player.data?.item;
    if (!item?.uri?.startsWith("spotify:local:")) return false;
    return Boolean(savedTracks[item.uri]) || isPlaceholderAlbum(item.album?.name);
  }
  async function startFromPlaceholder() {
    const item = Spicetify.Player.data?.item;
    const uri = item?.uri;
    if (!uri || state.status !== "idle" && uri === state.placeholderUri) return;
    if (parking) return;
    state.suppressUntil = Date.now() + 500;
    Spicetify.Player.pause();
    if (runtime.restoreHold && (uri === runtime.restoreHold.uri || keyOfItem(item) === runtime.restoreHold.title)) {
      const { seconds } = runtime.restoreHold;
      runtime.restoreHold = null;
      debug("restore", "parking Spotify", { uri, seconds });
      runtime.pendingResume = { uri, seconds, parked: false };
      parkAt(seconds, uri);
      return;
    }
    const resume = runtime.pendingResume?.uri === uri ? runtime.pendingResume : null;
    const resumeAt = resume ? resume.parked ? spotifyPosition() : resume.seconds : 0;
    debug("restore", "start from placeholder", { resumeAt, resumed: Boolean(resume) });
    runtime.pendingResume = null;
    let track = savedTracks[uri] ?? placeholderTracks.get(uri);
    const parsed = track ? null : parsePlaceholderItem(item);
    if (!track && !parsed) return;
    const itemKey = keyOfItem(item);
    const known2 = track ?? (parsed && { provider: parsed.provider.id, id: parsed.id });
    if (!requirePlayback(known2)) return;
    if (known2 && !providers[known2.provider]) {
      notify(t("playFailed", known2.provider), true);
      return;
    }
    if (!track) {
      const info = displayInfo.get(itemKey);
      const tagArtists = (item.artists ?? []).map((artist) => artist.name).filter(Boolean);
      track = {
        provider: parsed.provider.id,
        id: parsed.id,
        title: info?.title || item.name,
        artists: info?.artist ? [info.artist] : tagArtists,
        album: "",
        durationMs: item.duration?.milliseconds ?? 0,
        thumbnail: info?.thumbnail || ""
      };
    }
    if (Spicetify.Player.data?.item?.uri !== uri) return;
    state.placeholderUri = uri;
    forgetFill(uri);
    void dropPendingRecommendation(uri);
    state.autoChain = uri === runtime.localStartUri || uri === runtime.pendingAuto;
    if (uri === runtime.localStartUri) runtime.localStartUri = null;
    if (uri === runtime.pendingAuto) runtime.pendingAuto = null;
    state.holding = true;
    playTrack({ ...track }, resumeAt);
  }
  var init_start = __esm({
    "src/handoff/start.js"() {
      init_owned();
      init_restore();
      init_i18n();
      init_tags();
      init_control();
      init_saved();
      init_state();
      init_providers();
      init_util();
    }
  });

  // src/handoff/spotify.js
  function readSpotify() {
    return { uri: Spicetify.Player.data?.item?.uri ?? null };
  }
  function moveSpotify(step) {
    const before = readSpotify().uri;
    state.advancingUntil = Date.now() + 1500;
    if (step === "back") Spicetify.Player.back();
    else Spicetify.Player.next();
    waitForSongChange(NO_MOVE_CONFIRM_MS).then(() => {
      if (state.status !== "idle") return;
      if (readSpotify().uri === before) {
        if (step === "back" && isPlaceholderItem()) startFromPlaceholder();
        else if (Spicetify.Player.isPlaying() && isPlaceholderItem()) Spicetify.Player.pause();
        return;
      }
      if (!Spicetify.Player.isPlaying()) Spicetify.Player.play();
    });
  }
  function reportPlaceholderError(error) {
    if (error?.name === "AbortError") return;
    logError("could not hand the track to Spotify", error);
    notify(t("playFailed", error?.message || error), true);
  }
  var NO_MOVE_CONFIRM_MS, waitForSpotifyItem, LOCAL_FILES_CONTEXT;
  var init_spotify = __esm({
    "src/handoff/spotify.js"() {
      init_start();
      init_i18n();
      init_wait();
      init_tags();
      init_state();
      init_util();
      init_log();
      NO_MOVE_CONFIRM_MS = 500;
      waitForSpotifyItem = (uri, title, timeoutMs) => waitForPlayer(() => {
        const item = Spicetify.Player.data?.item;
        if (item?.uri === uri) return true;
        return Boolean(item?.uri?.startsWith("spotify:local:") && isPlaceholderAlbum(item.album?.name) && keyOfItem(item) === title);
      }, timeoutMs);
      LOCAL_FILES_CONTEXT = "spotify:local-files";
    }
  });

  // src/handoff/actions.js
  async function playPlaceholder(uri, title) {
    await provideSpicyLyricsBefore(uri);
    runtime.pendingResume = null;
    runtime.localStartUri = uri;
    runtime.startingUri = uri;
    setTimeout(() => {
      if (runtime.startingUri === uri) runtime.startingUri = null;
    }, 3e3);
    for (const attempt of [
      () => Spicetify.Player.playUri(LOCAL_FILES_CONTEXT, {}, { skipTo: { uri } }),
      () => {
        runtime.localStartUri = null;
        return Spicetify.Player.playUri(uri);
      }
    ]) {
      try {
        await attempt();
      } catch (error) {
        logWarn("could not start the placeholder", error);
      }
      if (await waitForSpotifyItem(uri, title, 2e3)) return;
    }
    logWarn("Spotify did not switch to the placeholder", { expected: uri, current: Spicetify.Player.data?.item?.uri });
    try {
      await queuePlaceholder(uri, true);
      await Spicetify.Player.next();
    } catch (error) {
      logWarn("queue fallback failed", error);
    }
    if (await waitForSpotifyItem(uri, title, 2e3)) return;
    throw new Error(t("placeholderNotPlayed"));
  }
  async function queuePlaceholder(uri, next) {
    void provideSpicyLyrics(uri, { beforeStart: true });
    runtime.followAudioUntil = Date.now() + QUEUE_FOLLOW_MS;
    const api = Spicetify.Platform?.PlayerAPI;
    const items = [{ uri }];
    const addToEnd = () => typeof api?.addToQueue === "function" ? api.addToQueue(items) : Spicetify.addToQueue(items);
    const upcoming = Spicetify.Queue?.nextTracks;
    if (!next || !Array.isArray(upcoming)) {
      await addToEnd();
      return false;
    }
    const first2 = upcoming[0]?.contextTrack;
    if (!first2?.uri) {
      await addToEnd();
      return true;
    }
    if (typeof api?.insertIntoQueue === "function") {
      try {
        await api.insertIntoQueue(items, { before: { uri: first2.uri, uid: first2.uid } });
        return true;
      } catch (error) {
        logWarn("could not insert at the front of the queue", error);
      }
    }
    await addToEnd();
    return false;
  }
  function dropEarlyLoad() {
    if (earlyTrack && !(state.current && trackKey(state.current) === trackKey(earlyTrack))) abortLoad(earlyTrack);
    earlyTrack = null;
  }
  function startEarlyLoad(track) {
    if (earlyTrack && trackKey(earlyTrack) !== trackKey(track)) dropEarlyLoad();
    if (peekAudioUrl(track)) return;
    earlyTrack = track;
    getAudioJob(track).promise.catch(() => {
    });
  }
  function startEarlyLyrics(track) {
    if (config.lyricsEnabled && config.spicyLyrics && track.durationMs > 0) loadLyrics(track).catch(() => {
    });
  }
  async function playNow(track, { keepFill = false } = {}) {
    if (!keepFill) runtime.artistFillToken++;
    if (isSpotify(track)) {
      if (!keepFill) void dropFill();
      return playSpotify(track.uri);
    }
    if (!requirePlayback()) return false;
    if (state.current && trackKey(state.current) === trackKey(track) && state.status !== "idle") {
      if (state.status === "loading") return true;
      seekSpotify(0);
      if (state.status === "paused") Spicetify.Player.play();
      return true;
    }
    if (!keepFill) void dropFill();
    const clickedAt = performance.now();
    const elapsed = () => `${Math.round(performance.now() - clickedAt)} ms after the click`;
    try {
      const placeholder = ensurePlaceholder(track);
      startEarlyLoad(track);
      startEarlyLyrics(track);
      const uri = await placeholder;
      debug("timing", `placeholder ready ${elapsed()}`);
      await playPlaceholder(uri, placeholderTitle(track));
      debug("timing", `Spotify switched ${elapsed()}`);
      return true;
    } catch (error) {
      dropEarlyLoad();
      reportPlaceholderError(error);
      return false;
    }
  }
  async function addToQueue(track, { next = false } = {}) {
    if (!isSpotify(track) && !requirePlayback()) return;
    try {
      const uri = isSpotify(track) ? track.uri : await ensurePlaceholder(track);
      if (!readSpotify().uri && state.status === "idle") {
        if (isSpotify(track)) await playSpotify(uri);
        else await playPlaceholder(uri, placeholderTitle(track));
        return;
      }
      const placedNext = await queuePlaceholder(uri, next);
      if (placedNext) notify(t("addedNext"));
      if (state.status !== "idle") prefetchNextWhenQueued(uri);
    } catch (error) {
      reportPlaceholderError(error);
    }
  }
  var earlyTrack;
  var init_actions = __esm({
    "src/handoff/actions.js"() {
      init_native();
      init_owned();
      init_spotify();
      init_i18n();
      init_spicy();
      init_config();
      init_lrclib();
      init_registry();
      init_tags();
      init_audio_cache();
      init_control();
      init_state();
      init_util();
      init_log();
      earlyTrack = null;
    }
  });

  // src/handoff/playlist.js
  function startPlaylistSession(playlist) {
    const source = createTracksOf(playlist);
    if (!source) {
      notify(t("playlistUnsupported", providers[playlist.provider]?.label ?? playlist.provider), true);
      return null;
    }
    playlistSession = {
      source,
      token: ++runtime.artistFillToken,
      // any other play takes a new one (see playNow), which ends this session
      uris: /* @__PURE__ */ new Set(),
      // placeholders this session put into the queue
      keys: /* @__PURE__ */ new Set(),
      // keys of the tracks of this session that were handed out (see trackKey)
      queued: 0,
      consumed: 0,
      // queued placeholders that have become the active one
      lastUri: null,
      exhausted: false,
      busy: false,
      failures: 0,
      settleUntil: 0,
      since: Date.now()
    };
    return playlistSession;
  }
  async function topUpPlaylist() {
    const session2 = playlistSession;
    if (!session2) return;
    if (session2.token !== runtime.artistFillToken) {
      playlistSession = null;
      return;
    }
    if (session2.busy || !config.playbackEnabled) return;
    const live = () => playlistSession === session2 && session2.token === runtime.artistFillToken;
    const upcoming = Spicetify.Queue?.nextTracks;
    if (!Array.isArray(upcoming)) return;
    if (state.placeholderUri !== session2.lastUri) {
      session2.lastUri = state.placeholderUri;
      if (session2.uris.has(state.placeholderUri)) session2.consumed++;
    }
    const ahead = userQueueUris().filter((uri) => session2.uris.has(uri)).length;
    const playing = state.status !== "idle" && Boolean(state.current) && session2.keys.has(trackKey(state.current));
    if (!playing && ahead === 0 && (session2.exhausted || Date.now() - session2.since > PLAYLIST_GRACE_MS)) {
      playlistSession = null;
      return;
    }
    if (session2.exhausted || Date.now() < session2.settleUntil) return;
    session2.busy = true;
    try {
      let have = ahead;
      while (have < PLAYLIST_AHEAD && session2.queued - session2.consumed < PLAYLIST_AHEAD * 2) {
        const [track] = await session2.source.take(1);
        if (!live()) return;
        if (!track) {
          session2.exhausted = true;
          break;
        }
        const uri = await ensurePlaceholder(track);
        if (!live()) return;
        await queuePlaceholder(uri, false);
        if (session2.replaceable) {
          if (!live()) return void removeQueued([uri]);
          rememberFill(uri);
        }
        session2.uris.add(uri);
        session2.keys.add(trackKey(track));
        session2.queued++;
        have++;
        session2.settleUntil = Date.now() + PLAYLIST_SETTLE_MS;
        session2.since = Date.now();
      }
      session2.failures = 0;
    } catch (error) {
      if (playlistSession !== session2) return;
      logWarn("could not queue the next track of the playlist", error);
      if (error?.name === "AbortError" || ++session2.failures >= 3) {
        playlistSession = null;
        reportPlaceholderError(error);
      }
    } finally {
      session2.busy = false;
    }
  }
  async function playPlaylist(playlist) {
    if (isSpotify(playlist)) {
      runtime.artistFillToken++;
      void dropFill();
      await playSpotify(playlist.uri);
      return;
    }
    if (!requirePlayback()) return;
    const session2 = startPlaylistSession(playlist);
    if (!session2) return;
    session2.replaceable = true;
    void dropFill();
    try {
      const [first2] = await session2.source.take(1);
      if (playlistSession !== session2) return;
      if (!first2) {
        playlistSession = null;
        notify(t("playlistEmpty"), true);
        return;
      }
      session2.keys.add(trackKey(first2));
      if (!await playNow(first2, { keepFill: true })) {
        if (playlistSession === session2) playlistSession = null;
        return;
      }
    } catch (error) {
      if (playlistSession === session2) playlistSession = null;
      logError("could not start the playlist", error);
      notify(t("playFailed", error?.message || error), true);
      return;
    }
    topUpPlaylist().catch((error) => logWarn("playlist top-up failed", error));
  }
  async function queuePlaylist(playlist) {
    if (!requirePlayback()) return;
    if (!readSpotify().uri && state.status === "idle") return playPlaylist(playlist);
    if (!startPlaylistSession(playlist)) return;
    notify(t(playlist.isAlbum ? "albumQueued" : "playlistQueued", playlist.name));
    topUpPlaylist().catch((error) => logWarn("playlist top-up failed", error));
  }
  function initPlaylist() {
    setInterval(() => {
      topUpPlaylist().catch((error) => logWarn("playlist top-up failed", error));
    }, PLAYLIST_TICK_MS);
  }
  var PLAYLIST_AHEAD, PLAYLIST_TICK_MS, PLAYLIST_SETTLE_MS, PLAYLIST_GRACE_MS, playlistSession;
  var init_playlist = __esm({
    "src/handoff/playlist.js"() {
      init_config();
      init_actions();
      init_native();
      init_owned();
      init_spotify();
      init_i18n();
      init_registry();
      init_audio_cache();
      init_control();
      init_recommend();
      init_state();
      init_providers();
      init_util();
      init_log();
      PLAYLIST_AHEAD = 2;
      PLAYLIST_TICK_MS = 2e3;
      PLAYLIST_SETTLE_MS = 1500;
      PLAYLIST_GRACE_MS = 2e4;
      playlistSession = null;
    }
  });

  // src/install-check.js
  function isFreshInstall() {
    try {
      return localStorage.getItem(CHECK_KEY) === null && localStorage.getItem(CONFIG_KEY) === null;
    } catch {
      return false;
    }
  }
  function markChecked() {
    try {
      localStorage.setItem(CHECK_KEY, "done");
    } catch (error) {
      logWarn("Failed to remember the install check", error);
    }
  }
  function runInstallCheck({ probe: probe2, onEnabled }) {
    if (running) return running.promise;
    if (config.playbackEnabled || !isFreshInstall() || globalThis.navigator?.onLine === false) return Promise.resolve(false);
    const abort = new AbortController();
    const promise = (async () => {
      let ok = false;
      try {
        ok = await probe2(abort.signal);
      } catch (error) {
        if (!abort.signal.aborted) logWarn("The install check failed", error);
      }
      if (abort.signal.aborted) return false;
      markChecked();
      if (!ok || config.playbackEnabled) return false;
      saveConfig({ playbackEnabled: true, publicPlayback: true });
      onEnabled();
      return true;
    })().finally(() => {
      if (running?.abort === abort) running = null;
    });
    running = { abort, promise };
    return promise;
  }
  function cancelInstallCheck() {
    if (!running) return;
    running.abort.abort();
    running = null;
    markChecked();
  }
  var CHECK_KEY, running, pendingInstallCheck;
  var init_install_check = __esm({
    "src/install-check.js"() {
      init_config();
      init_constants();
      init_log();
      CHECK_KEY = "synthesis-spicetify:install-check";
      running = null;
      pendingInstallCheck = () => running?.promise ?? null;
    }
  });

  // src/playback/tail.js
  function tailLeft(prevUri) {
    if (state.status !== "playing" || !state.current || prevUri !== state.placeholderUri) return 0;
    if (Date.now() < state.advancingUntil || Date.now() - runtime.userSkipAt < USER_SKIP_MS) return 0;
    const player = runtime.player;
    const duration = trackDurationSec();
    if (player.ended || player.paused || !(duration > 0)) return 0;
    const left = duration - player.currentTime;
    const hold = left > MIN_TAIL_S && left <= MAX_TAIL_S;
    debug("tail", `Spotify switched with ${left.toFixed(1)}s of ${duration.toFixed(1)}s left: ${hold ? "holding" : "following at once"}`);
    return hold ? left : 0;
  }
  async function holdTail(nextUri, left, onDone) {
    const token = runtime.playToken;
    debug("tail", `Spotify switched ${left.toFixed(1)}s early (crossfade?)`);
    state.tailHold = nextUri;
    try {
      state.suppressUntil = Date.now() + 500;
      Spicetify.Player.pause();
      if (await spawnOutgoing(token)) {
        if (token !== runtime.playToken || readSpotify().uri !== nextUri) {
          endCrossfade();
          return;
        }
        onDone();
        return;
      }
      if (token !== runtime.playToken) return;
      debug("tail", "no overlap possible: waiting for the audio to end");
      const deadline = Date.now() + left * 1e3 + WAIT_GRACE_MS;
      while (Date.now() < deadline) {
        await sleep(POLL_MS);
        if (token !== runtime.playToken || state.status === "idle" || readSpotify().uri !== nextUri) return;
        const player = runtime.player;
        if (player.ended || player.currentTime >= trackDurationSec() - 0.1) break;
      }
      if (token !== runtime.playToken || state.status === "idle" || readSpotify().uri !== nextUri) return;
      onDone();
    } finally {
      if (state.tailHold === nextUri) state.tailHold = null;
    }
  }
  var MAX_TAIL_S, MIN_TAIL_S, USER_SKIP_MS, WAIT_GRACE_MS, POLL_MS;
  var init_tail = __esm({
    "src/playback/tail.js"() {
      init_spotify();
      init_crossfade();
      init_state();
      init_stream4();
      init_util();
      MAX_TAIL_S = 15;
      MIN_TAIL_S = 0.5;
      USER_SKIP_MS = 1500;
      WAIT_GRACE_MS = 3e3;
      POLL_MS = 100;
    }
  });

  // src/handoff/watch.js
  function followPlaceholder(prev, now, prevContext) {
    if (isSkipIntoLocalFiles(prev, now, prevContext)) redirectSkipToRecommendation(prev);
    else startFromPlaceholder();
  }
  function reconcilePlaceholder() {
    const now = Date.now();
    if (now < state.suppressUntil || now < state.advancingUntil || state.tailHold) return;
    if (!Spicetify.Player.isPlaying() || !isPlaceholderItem()) return;
    if (state.status !== "idle" && readSpotify().uri === state.placeholderUri) return;
    startFromPlaceholder();
  }
  function initWatch() {
    Spicetify.Player.addEventListener("onplaypause", () => {
      if (Date.now() < state.suppressUntil || state.tailHold) return;
      if (state.status !== "idle" && readSpotify().uri === state.placeholderUri) {
        if (state.status === "loading" && Spicetify.Player.isPlaying()) {
          state.suppressUntil = Date.now() + 300;
          Spicetify.Player.pause();
          return;
        }
        syncSlave();
        return;
      }
      if (!Spicetify.Player.isPlaying()) return;
      reconcilePlaceholder();
    });
    Spicetify.Player.addEventListener("songchange", () => {
      const now = readSpotify();
      const prev = lastSpotify;
      const prevContext = lastContext;
      lastSpotify = now;
      lastContext = playerContextUri();
      if (!now.uri || now.uri === prev.uri) return;
      if (runtime.pendingResume && now.uri !== runtime.pendingResume.uri) runtime.pendingResume = null;
      cancelParking();
      if (Date.now() < state.suppressUntil) return;
      if (isPlaceholderItem()) {
        const left = tailLeft(prev.uri);
        if (left > 0) holdTail(now.uri, left, () => followPlaceholder(prev, now, prevContext));
        else followPlaceholder(prev, now, prevContext);
        return;
      }
      if (restoreSettled) clearLastPlayed();
      void dropPendingRecommendation(now.uri);
      if (state.status !== "idle") stopTrack(false);
    });
    setInterval(reconcilePlaceholder, 700);
  }
  var lastSpotify, lastContext;
  var init_watch = __esm({
    "src/handoff/watch.js"() {
      init_owned();
      init_restore();
      init_spotify();
      init_start();
      init_control();
      init_events();
      init_recommend();
      init_saved();
      init_state();
      init_sync();
      init_tail();
      lastSpotify = readSpotify();
      lastContext = playerContextUri();
    }
  });

  // src/video/card.js
  function ensureCard3() {
    if (card3.el) return;
    card3.video = h("video", { class: "ss-video-el" });
    card3.video.muted = true;
    card3.video.playsInline = true;
    card3.video.disableRemotePlayback = true;
    card3.video.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const toggled = document.fullscreenElement ? document.exitFullscreen() : card3.video.requestFullscreen();
      toggled.catch((error) => logWarn("fullscreen failed", error));
    });
    card3.video.addEventListener("loadeddata", () => card3.video.classList.add("ss-video-ready"));
    card3.status = h("div", { class: "ss-video-status" });
    card3.link = h("button", { class: "ss-link", onClick: () => state.current && openInBrowser(state.current) }, t("videoOpen"));
    card3.el = h("div", { class: "ss-video" }, card3.status, card3.link);
  }
  function showStatus(text) {
    card3.status.textContent = text;
    card3.el.hidden = !text;
  }
  function release() {
    if (card3.key === null && !card3.el?.isConnected) return;
    card3.abort?.abort();
    card3.abort = null;
    card3.key = null;
    card3.hidden = false;
    if (card3.video) {
      card3.video.classList.remove("ss-video-ready");
      card3.video.removeAttribute("src");
      card3.video.load();
      card3.video.remove();
    }
    if (card3.url) URL.revokeObjectURL(card3.url);
    card3.url = null;
    card3.el?.remove();
  }
  function createSink(mediaSource, mime) {
    const buffer = mediaSource.addSourceBuffer(mime);
    const queue = [];
    let ended = false;
    const pump = () => {
      if (buffer.updating || mediaSource.readyState !== "open") return;
      if (queue.length) {
        try {
          buffer.appendBuffer(queue.shift());
        } catch (error) {
          logWarn("video append failed", error);
          queue.length = 0;
        }
      } else if (ended) {
        mediaSource.endOfStream();
      }
    };
    buffer.addEventListener("updateend", pump);
    return {
      push(chunk) {
        queue.push(chunk);
        pump();
      },
      end() {
        ended = true;
        pump();
      }
    };
  }
  async function load(track) {
    const abort = new AbortController();
    const { signal } = abort;
    card3.abort = abort;
    showStatus(t("videoLoading"));
    try {
      const source = await providers[track.provider].openVideo(track, signal);
      if (signal.aborted) return;
      if (!source) {
        card3.hidden = true;
        card3.el.remove();
        card3.video.remove();
        return;
      }
      if (!source.mime) return showStatus(t("videoUnsupported"));
      const mediaSource = new MediaSource();
      card3.url = URL.createObjectURL(mediaSource);
      card3.video.src = card3.url;
      await new Promise((resolve) => mediaSource.addEventListener("sourceopen", resolve, { once: true }));
      if (signal.aborted) return;
      const sink = createSink(mediaSource, source.mime);
      showStatus("");
      await source.download((chunk) => !signal.aborted && sink.push(chunk), () => runtime.player.currentTime);
      if (!signal.aborted) sink.end();
    } catch (error) {
      if (signal.aborted) return;
      logWarn("video load failed", error);
      showStatus(t("videoFailed", error?.message || error));
    }
  }
  function follow2() {
    const { video } = card3;
    if (!video?.src || !video.isConnected || video.readyState === 0) return;
    const target = runtime.player.currentTime;
    if (!video.seeking && Math.abs(video.currentTime - target) > MAX_DRIFT_SECONDS) video.currentTime = target;
    const playing = state.status === "playing" && !runtime.player.paused;
    if (playing && video.paused && !video.ended) video.play().catch(() => {
    });
    else if (!playing && !video.paused) video.pause();
  }
  function restartVideo() {
    release();
    if (!config.videoEnabled || !config.videoTranscode) closeTranscoder();
    syncVideo();
  }
  function syncVideo() {
    const track = config.videoEnabled && state.status !== "idle" ? state.current : null;
    if (!track || !providers[track.provider]?.openVideo || track.durationMs > MAX_DURATION_MS) return release();
    const key = trackKey(track);
    if (card3.key !== null && card3.key !== key) release();
    if (card3.hidden) return;
    const host = findHost();
    const cover = findCover();
    if (!host || !cover) return;
    ensureCard3();
    if (card3.el.parentElement !== host.parent) host.top ? host.parent.prepend(card3.el) : host.parent.append(card3.el);
    if (card3.video.parentElement !== cover) cover.append(card3.video);
    if (card3.key === null) {
      card3.key = key;
      load(track);
    }
  }
  function initVideo() {
    setInterval(() => {
      syncVideo();
      follow2();
    }, SYNC_MS);
  }
  var SYNC_MS, MAX_DRIFT_SECONDS, MAX_DURATION_MS, card3;
  var init_card3 = __esm({
    "src/video/card.js"() {
      init_config();
      init_dom();
      init_i18n();
      init_log();
      init_card();
      init_audio_cache();
      init_state();
      init_providers();
      init_transcode();
      SYNC_MS = 250;
      MAX_DRIFT_SECONDS = 0.3;
      MAX_DURATION_MS = 15 * 60 * 1e3;
      card3 = {
        el: null,
        video: null,
        status: null,
        link: null,
        key: null,
        // track key the card holds
        abort: null,
        // AbortController of the current load
        url: null,
        // object URL of the MediaSource
        hidden: false
        // this track has no video
      };
    }
  });

  // src/home/catalog.js
  function loadKnown() {
    if (loaded) return;
    loaded = true;
    try {
      const stored = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (stored?.v !== STORE_VERSION || !stored.items || typeof stored.items !== "object") return;
      for (const [key, value] of Object.entries(stored.items)) {
        if (!Array.isArray(value) || !Number.isFinite(value[1])) continue;
        const entry = { found: value[0] === 1, at: value[1] };
        if (isFresh(entry)) known.set(key, entry);
      }
    } catch {
    }
  }
  function saveKnown() {
    saveTimer = null;
    const now = Date.now();
    const newest = [...known].filter(([, entry]) => isFresh(entry, now)).sort((a, b) => b[1].at - a[1].at).slice(0, MAX_STORED);
    const items = Object.fromEntries(newest.map(([key, entry]) => [key, [entry.found ? 1 : 0, entry.at]]));
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ v: STORE_VERSION, items }));
    } catch (error) {
      logWarn("failed to store the Spotify look-ups", error);
    }
  }
  function scheduleSave() {
    if (saveTimer) return;
    saveTimer = setTimeout(saveKnown, SAVE_DELAY_MS);
    saveTimer.unref?.();
  }
  function stripBrackets(text) {
    return String(text ?? "").replace(BRACKETS, " ");
  }
  function baseTitle(title) {
    const stripped = stripBrackets(title).replace(/\b(?:feat|ft)\.?\s.*$/iu, " ");
    return normalizeText(stripped) || normalizeText(title);
  }
  function sameSong(track, item) {
    const a = baseTitle(track.title);
    const b = baseTitle(item.name);
    if (!a || !b) return false;
    const exact = a === b;
    if (!exact && !(Math.min(a.length, b.length) >= 4 && (a.includes(b) || b.includes(a)))) return false;
    const theirs = (item.artists ?? []).map((artist) => normalizeText(artist.name)).filter((name) => name.length >= 2);
    const mine = (track.artists ?? []).map(normalizeText).filter((name) => name.length >= 2);
    const whole = normalizeText(track.title);
    if (theirs.some((name) => whole.includes(name) || mine.some((own) => own.includes(name) || name.includes(own)))) return true;
    return exact && track.durationMs > 0 && item.duration_ms > 0 && Math.abs(track.durationMs - item.duration_ms) <= 3e3;
  }
  async function searchSpotify(query) {
    const res = await Spicetify.GraphQL.Request(Spicetify.GraphQL.Definitions.searchModalResults, {
      searchTerm: query,
      offset: 0,
      limit: TOP_RESULTS,
      numberOfTopResults: TOP_RESULTS,
      includeAudiobooks: false,
      includeArtistHasConcertsField: false,
      includePreReleases: false,
      includeAuthors: false
    });
    const entries2 = res?.data?.searchV2?.topResultsV2?.itemsV2;
    if (res?.errors?.length || !Array.isArray(entries2)) {
      throw new Error(`Spotify search failed: ${res?.errors?.[0]?.message ?? "no results in response"}`);
    }
    return entries2.map((entry) => entry?.item?.data).filter((data) => data?.__typename === "Track" && data.name).map((data) => ({
      name: data.name,
      artists: (data.artists?.items ?? []).map((artist) => ({ name: artist?.profile?.name })).filter((artist) => artist.name),
      duration_ms: data.duration?.totalMilliseconds ?? 0
    }));
  }
  async function isOnSpotify(track) {
    loadKnown();
    const key = trackKey(track);
    const entry = known.get(key);
    if (entry && isFresh(entry)) return entry.found;
    const query = [stripBrackets(track.title), track.artists?.[0]].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    const items = await searchSpotify(query);
    const found = items.some((item) => sameSong(track, item));
    known.set(key, { found, at: Date.now() });
    scheduleSave();
    return found;
  }
  async function likedSongs(count) {
    const result = await Spicetify.Platform.LibraryAPI.getTracks({ limit: 50, offset: 0 });
    const songs = (result?.items ?? []).map((track) => ({
      name: track?.name,
      artists: (track?.artists?.length ? track.artists : [track?.album?.artist]).filter((artist) => artist?.name),
      duration_ms: track?.duration?.milliseconds ?? 0
    })).filter((song) => song.name && song.artists.length);
    for (let i = songs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [songs[i], songs[j]] = [songs[j], songs[i]];
    }
    return songs.slice(0, count);
  }
  var STORE_KEY, STORE_VERSION, KEEP_FOUND_MS, KEEP_MISSING_MS, MAX_STORED, SAVE_DELAY_MS, known, loaded, saveTimer, isFresh, BRACKETS, TOP_RESULTS;
  var init_catalog = __esm({
    "src/home/catalog.js"() {
      init_audio_cache();
      init_client();
      init_log();
      STORE_KEY = "synthesis-spicetify:on-spotify";
      STORE_VERSION = 1;
      KEEP_FOUND_MS = 30 * 24 * 60 * 60 * 1e3;
      KEEP_MISSING_MS = 3 * 24 * 60 * 60 * 1e3;
      MAX_STORED = 3e3;
      SAVE_DELAY_MS = 2e3;
      known = /* @__PURE__ */ new Map();
      loaded = false;
      saveTimer = null;
      isFresh = (entry, now = Date.now()) => now >= entry.at && now - entry.at < (entry.found ? KEEP_FOUND_MS : KEEP_MISSING_MS);
      BRACKETS = /[(（［\[【〔「『<＜].*?[)）］\]】〕」』>＞]/gu;
      TOP_RESULTS = 10;
    }
  });

  // src/home/picks.js
  function waitBeforeRefresh(builtAt = lastBuiltAt, now = Date.now()) {
    if (!builtAt || now < builtAt) return 0;
    return Math.max(0, REFRESH_COOLDOWN_MS - (now - builtAt));
  }
  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function ownSeeds() {
    const pool = [...Object.values(savedTracks), loadLastPlayed()?.track].filter((track) => track?.id && providers[track.provider]?.recommend);
    const seen = /* @__PURE__ */ new Set();
    const seeds = [];
    for (const track of shuffle(pool)) {
      if (seen.has(trackKey(track))) continue;
      seen.add(trackKey(track));
      seeds.push(track);
      if (seeds.length === OWN_SEEDS) break;
    }
    return seeds;
  }
  async function likedSeeds() {
    const service = providers[DEFAULT_PROVIDER];
    const songs = await likedSongs(LIKED_SEEDS);
    const found = await Promise.allSettled(
      songs.map(async (song) => {
        const results = await service.search(`${song.name} ${song.artists[0].name}`, 5);
        return results.find((result) => sameSong(result, song)) ?? null;
      })
    );
    return found.map((entry) => entry.status === "fulfilled" ? entry.value : null).filter(Boolean);
  }
  async function collectSeeds() {
    const liked = await likedSeeds().catch((error) => {
      debug("home", "no seeds from the Liked Songs:", error?.message || error);
      return [];
    });
    const seeds = [];
    for (const seed of [...ownSeeds(), ...liked]) if (!seeds.some((other) => trackKey(other) === trackKey(seed))) seeds.push(seed);
    return seeds;
  }
  async function collectCandidates(seeds) {
    const lists = await Promise.allSettled(seeds.map((seed) => providers[seed.provider].recommend(seed)));
    const skip = new Set([...seeds, ...Object.values(savedTracks)].flatMap((track) => [trackKey(track), songKey(track)]));
    const ranked = lists.map((entry) => entry.status === "fulfilled" ? entry.value : []);
    const candidates = [];
    for (let rank = 0; rank < Math.max(0, ...ranked.map((list) => list.length)); rank++) {
      for (const track of ranked.map((list) => list[rank])) {
        if (!track || !track.artists?.length) continue;
        if (track.durationMs > 0 && (track.durationMs < MIN_MS || track.durationMs > MAX_MS)) continue;
        if (skip.has(trackKey(track)) || skip.has(songKey(track))) continue;
        skip.add(trackKey(track));
        skip.add(songKey(track));
        candidates.push(track);
      }
    }
    return candidates;
  }
  async function build() {
    const seeds = await collectSeeds();
    if (!seeds.length) return { tracks: [], reason: "noSeeds" };
    const candidates = await collectCandidates(seeds);
    const found = [];
    let next = 0;
    let checked = 0;
    let failures = 0;
    let failedInRow = 0;
    async function worker() {
      while (found.length < SHOWN && checked < MAX_CHECKS && failedInRow < GIVE_UP_AFTER) {
        const rank = next++;
        const track = candidates[rank];
        if (!track) return;
        checked++;
        try {
          if (!await isOnSpotify(track)) found.push({ rank, track });
          failedInRow = 0;
        } catch (error) {
          failures++;
          failedInRow++;
          debug("home", `could not look up "${track.title}" on Spotify:`, error?.message || error);
        }
      }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
    debug("home", "built", { seeds: seeds.length, candidates: candidates.length, checked, failures, found: found.length });
    if (failures > 0 && failures === checked) return { tracks: [], reason: "unreachable" };
    return { tracks: found.sort((a, b) => a.rank - b.rank).map((entry) => entry.track), reason: found.length ? "" : "none" };
  }
  function loadPicks({ force = false, onChange } = {}) {
    if (job) return job;
    if (force && waitBeforeRefresh() > 0) return Promise.resolve();
    if (!force && picks.status !== "idle") return Promise.resolve();
    picks.status = "loading";
    onChange?.();
    const mine = job = build().then(({ tracks, reason }) => {
      if (job !== mine) return;
      Object.assign(picks, { status: "done", tracks, reason });
    }).catch((error) => {
      if (job !== mine) return;
      logWarn("home recommendations failed", error);
      Object.assign(picks, { status: "failed", tracks: [], reason: "failed" });
    }).finally(() => {
      if (job === mine) {
        job = null;
        lastBuiltAt = Date.now();
      }
      onChange?.();
    });
    return mine;
  }
  var OWN_SEEDS, LIKED_SEEDS, SHOWN, MAX_CHECKS, CONCURRENCY, GIVE_UP_AFTER, REFRESH_COOLDOWN_MS, MIN_MS, MAX_MS, picks, job, lastBuiltAt, songKey;
  var init_picks = __esm({
    "src/home/picks.js"() {
      init_catalog();
      init_saved();
      init_audio_cache();
      init_providers();
      init_client();
      init_util();
      init_log();
      OWN_SEEDS = 2;
      LIKED_SEEDS = 3;
      SHOWN = 30;
      MAX_CHECKS = 100;
      CONCURRENCY = 4;
      GIVE_UP_AFTER = 3;
      REFRESH_COOLDOWN_MS = 30 * 1e3;
      MIN_MS = 60 * 1e3;
      MAX_MS = 12 * 60 * 1e3;
      picks = { status: "idle", tracks: [], reason: "" };
      job = null;
      lastBuiltAt = 0;
      songKey = (track) => `${normalizeText(track.title)}|${normalizeText(track.artists?.[0])}`;
    }
  });

  // src/handoff/artist.js
  async function playArtist(artist) {
    if (isSpotify(artist)) {
      runtime.artistFillToken++;
      void dropFill();
      await playSpotify(artist.uri);
      return;
    }
    if (!requirePlayback()) return;
    const provider = providers[artist.provider];
    if (!provider?.artistTracks) {
      openArtistInBrowser(artist);
      return;
    }
    const token = ++runtime.artistFillToken;
    void dropFill();
    notify(t("artistLoading", artist.name));
    let tracks;
    try {
      tracks = (await provider.artistTracks(artist)).slice(0, ARTIST_PLAY_LIMIT);
    } catch (error) {
      logWarn("could not get the songs of an artist", error);
      if (token === runtime.artistFillToken) notify(t("artistFailed", artist.name), true);
      return;
    }
    if (token !== runtime.artistFillToken) return;
    if (!tracks.length) {
      notify(t("artistNoTracks", artist.name), true);
      return;
    }
    const [first2, ...rest] = tracks;
    if (!await playNow(first2, { keepFill: true }) || !rest.length) return;
    let queued = 0;
    for (const track of rest) {
      if (token !== runtime.artistFillToken) return;
      try {
        const uri = await ensurePlaceholder(track);
        if (token !== runtime.artistFillToken) return;
        await queuePlaceholder(uri, false);
        if (token !== runtime.artistFillToken) return void removeQueued([uri]);
        rememberFill(uri);
        queued++;
        if (queued === 1 && state.status !== "idle") prefetchNextWhenQueued(uri);
      } catch (error) {
        logWarn("could not queue a song of an artist", track, error);
      }
    }
    if (token !== runtime.artistFillToken) return;
    notify(queued ? t("artistQueued", queued + 1) : t("artistQueueFailed"), !queued);
  }
  var ARTIST_PLAY_LIMIT;
  var init_artist = __esm({
    "src/handoff/artist.js"() {
      init_native();
      init_owned();
      init_actions();
      init_i18n();
      init_registry();
      init_control();
      init_state();
      init_providers();
      init_util();
      init_log();
      ARTIST_PLAY_LIMIT = 10;
    }
  });

  // src/ui/search/merge.js
  function cleanTitle2(title) {
    const text = String(title ?? "").normalize("NFKC").toLowerCase().replace(/[(\[【][^()\[\]【】]*[)\]】]/g, (part) => normalizeText(part.replace(NOISE, " ")) ? part : " ");
    return normalizeText(normalizeText(text).replace(NOISE, " "));
  }
  function coreTitle(title, names) {
    let rest = ` ${title} `;
    for (const name of names) rest = rest.replace(` ${name} `, " ");
    return (rest.trim() || title).replace(/ /g, "");
  }
  function isSameTrack(a, b) {
    if (a.provider === b.provider) return false;
    if (!a.durationMs || !b.durationMs || Math.abs(a.durationMs - b.durationMs) > DURATION_TOLERANCE_MS) return false;
    const namesOf2 = (track) => (track.artists ?? []).map(normalizeText).filter((name) => name.length > 1);
    const [namesA, namesB] = [namesOf2(a), namesOf2(b)];
    const [titleA, titleB] = [cleanTitle2(a.title), cleanTitle2(b.title)];
    const names = [...namesA, ...namesB];
    const credited = (list, others, title) => list.some((name) => others.includes(name) || ` ${title} `.includes(` ${name} `));
    if (!credited(namesA, namesB, titleB) && !credited(namesB, namesA, titleA)) return false;
    const core2 = coreTitle(titleA, names);
    return core2 !== "" && core2 === coreTitle(titleB, names);
  }
  function mergeSessions(sessions, { dedupe = false, query = "", timeoutMs = EVERY_TIMEOUT_MS } = {}) {
    const sources = sessions.map((session2, rank) => ({ session: session2, rank, buffer: [], pending: null, ended: false, failed: false }));
    const words = normalizeText(query).split(" ").filter(Boolean);
    const shown = [];
    let lastError = null;
    const canFetch = (source) => !source.ended && !source.failed && source.session.hasMore;
    const alive = (source) => source.buffer.length > 0 || Boolean(source.pending) || canFetch(source);
    function fetchFrom(source, count) {
      source.pending ??= source.session.take(count).then(
        (items) => {
          source.buffer.push(...items.map((item) => ({ item, rank: source.rank })));
          if (!items.length) source.ended = true;
        },
        (error) => {
          source.failed = true;
          lastError = error;
          logWarn("a service was left out of the merged search", error);
        }
      ).finally(() => source.pending = null);
      return source.pending;
    }
    async function fill2(count) {
      const open = sources.filter((source) => source.pending || canFetch(source));
      const share = Math.ceil(count / Math.max(1, open.length));
      const running2 = open.filter((source) => source.pending || source.buffer.length < share).map((source) => fetchFrom(source, share - source.buffer.length));
      if (!running2.length) return;
      await withTimeout(Promise.all(running2), timeoutMs, "merged search").catch(() => {
      });
      while (!sources.some((source) => source.buffer.length)) {
        const waiting = sources.map((source) => source.pending).filter(Boolean);
        if (!waiting.length) return;
        await Promise.race(waiting);
      }
    }
    function drain(count) {
      const batch = [];
      while (batch.length < count && sources.some((source) => source.buffer.length)) {
        for (const source of sources) {
          if (batch.length >= count || !source.buffer.length) continue;
          const entry = source.buffer.shift();
          if (!dedupe) {
            batch.push(entry);
            continue;
          }
          if (shown.some((track) => isSameTrack(track, entry.item))) continue;
          const twin = batch.findIndex((other) => isSameTrack(other.item, entry.item));
          if (twin < 0) batch.push(entry);
          else if (entry.rank < batch[twin].rank) batch[twin] = entry;
        }
      }
      const items = batch.map((entry) => entry.item);
      if (dedupe) shown.push(...items);
      if (!words.length) return items;
      const matches = (track) => {
        const haystack = normalizeText([track.title, ...track.artists ?? [], track.album].join(" "));
        return words.every((word) => haystack.includes(word));
      };
      return [...items.filter(matches), ...items.filter((item) => !matches(item))];
    }
    return {
      get hasMore() {
        return sources.some(alive);
      },
      async take(count) {
        for (; ; ) {
          await fill2(count);
          const items = drain(count);
          if (items.length) return items;
          if (!sources.some(alive)) break;
        }
        if (lastError && sources.every((source) => source.failed)) {
          for (const source of sources) source.failed = false;
          throw lastError;
        }
        return [];
      }
    };
  }
  var DURATION_TOLERANCE_MS, NOISE;
  var init_merge = __esm({
    "src/ui/search/merge.js"() {
      init_constants();
      init_log();
      init_client();
      init_util();
      DURATION_TOLERANCE_MS = 3e3;
      NOISE = /\b(?:official|music video|lyric video|video|audio|mv|pv|hd|4k)\b|公式|オフィシャル|ミュージックビデオ/g;
    }
  });

  // src/ui/search/spotify.js
  function toTrack2(data) {
    if (!data.name || data.playability?.playable === false) return null;
    return {
      ...itemOf(data),
      title: data.name,
      artists: namesOf(data.artists),
      album: data.albumOfTrack?.name || "",
      durationMs: (data.duration ?? data.trackDuration)?.totalMilliseconds ?? 0,
      thumbnail: imageUrl(data.albumOfTrack?.coverArt?.sources)
    };
  }
  function toArtist2(data) {
    const name = data.profile?.name;
    return name ? { ...itemOf(data), name, detail: "", thumbnail: imageUrl(data.visuals?.avatarImage?.sources) } : null;
  }
  function toAlbum2(data) {
    if (!data.name) return null;
    const year = String(data.date?.year || "");
    return { ...itemOf(data), name: data.name, isAlbum: true, author: namesOf(data.artists).join(", "), year, count: "", thumbnail: imageUrl(data.coverArt?.sources) };
  }
  function toPlaylist2(data) {
    if (!data.name) return null;
    const author = data.ownerV2?.data?.name || "";
    return { ...itemOf(data), name: data.name, author, detail: author, count: "", thumbnail: imageUrl(data.images?.items?.[0]?.sources) };
  }
  var imageUrl, namesOf, itemOf, createSearch, spotify;
  var init_spotify2 = __esm({
    "src/ui/search/spotify.js"() {
      imageUrl = (sources) => {
        const url = (sources?.find((source) => source.width >= 300) ?? sources?.[0])?.url || "";
        return url.replace(/^spotify:image:/, "https://i.scdn.co/image/");
      };
      namesOf = (artists) => (artists?.items ?? []).map((artist) => artist?.profile?.name).filter(Boolean);
      itemOf = (data) => ({ provider: "spotify", id: data.uri.split(":").pop(), uri: data.uri });
      createSearch = (definition, key, convert) => (query) => {
        const seen = /* @__PURE__ */ new Set();
        let offset = 0;
        let done = false;
        return {
          get hasMore() {
            return !done;
          },
          async take(count) {
            const res = await Spicetify.GraphQL.Request(Spicetify.GraphQL.Definitions[definition], {
              searchTerm: query,
              offset,
              limit: count,
              numberOfTopResults: count,
              includeAudiobooks: false,
              includeArtistHasConcertsField: false,
              includePreReleases: false,
              includeAuthors: false
            });
            const page = res?.data?.searchV2?.[key];
            if (!Array.isArray(page?.items)) throw new Error(`Spotify search failed: ${res?.errors?.[0]?.message ?? "no results in response"}`);
            offset += page.items.length;
            done = !page.items.length || offset >= (page.totalCount ?? Infinity);
            const found = [];
            for (const entry of page.items) {
              const data = entry?.item?.data ?? entry?.data;
              const item = data?.uri ? convert(data) : null;
              if (!item || seen.has(item.id)) continue;
              seen.add(item.id);
              found.push(item);
            }
            return found;
          }
        };
      };
      spotify = {
        label: "Spotify",
        createSearch: createSearch("searchTracks", "tracksV2", toTrack2),
        createArtistSearch: createSearch("searchArtists", "artists", toArtist2),
        createPlaylistSearch: createSearch("searchPlaylists", "playlists", toPlaylist2),
        createAlbumSearch: createSearch("searchAlbums", "albumsV2", toAlbum2)
      };
    }
  });

  // src/ui/search/state.js
  var search, newPane, paneOf, shownService;
  var init_state2 = __esm({
    "src/ui/search/state.js"() {
      search = {
        query: "",
        token: 0,
        timer: null,
        section: null,
        body: null,
        tabs: null,
        kinds: null,
        tab: "spotify",
        // "spotify", or the id of a service
        kind: "all",
        // the page of the selected service: "all", or one of KINDS (follows Spotify's filter buttons)
        playlist: null,
        // the playlist that is opened on the Playlists page: its tracks are shown instead of the page
        rawQuery: "",
        // the query as it stands in the route, still URL-encoded
        service: null,
        // (set by initPage) // the service tab selected last: its results are shown, and kept ready while the Spotify tab is open
        host: null,
        panes: {},
        // "<service id>:<kind>" -> those results of that service for the current query
        related: {},
        // service id -> { status: "loading" | "done" | "none", list: [] }: artists related to the top artist
        observer: null
        // fires when the footer of the shown pane comes close to the visible area
      };
      newPane = () => ({ status: "idle", results: [], error: null, session: null, hasMore: false, loadingMore: false, moreError: null, footer: null, mix: null });
      paneOf = (id, type) => search.panes[`${id}:${type}`] ??= newPane();
      shownService = () => search.tab === "spotify" ? search.service : search.tab;
    }
  });

  // src/ui/search/every.js
  var EVERY, searchAll, every, serviceOf, withService;
  var init_every = __esm({
    "src/ui/search/every.js"() {
      init_i18n();
      init_providers();
      init_merge();
      init_spotify2();
      init_state2();
      EVERY = "every";
      searchAll = (method, options) => (query) => mergeSessions(
        [spotify, ...Object.values(providers)].filter((provider) => provider[method] && !provider.ownTabOnly).map((provider) => provider[method](query)),
        options?.(query)
      );
      every = {
        get label() {
          return t("tabEvery");
        },
        createSearch: searchAll("createSearch", (query) => ({ dedupe: true, query })),
        createArtistSearch: searchAll("createArtistSearch"),
        createPlaylistSearch: searchAll("createPlaylistSearch"),
        createAlbumSearch: searchAll("createAlbumSearch"),
        relatedArtists: (artist) => providers[artist.provider]?.relatedArtists?.(artist)
      };
      serviceOf = (id) => id === EVERY ? every : providers[id];
      withService = (item, text) => shownService() === EVERY ? [(item.provider === "spotify" ? spotify : providers[item.provider])?.label, text].filter(Boolean).join(" · ") : text;
    }
  });

  // src/ui/search/rows.js
  function actionButtons(track) {
    return h(
      "div",
      { class: "ss-actions" },
      h("button", {
        class: "ss-btn",
        title: t("moreActions"),
        "aria-label": t("moreActions"),
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        html: ICONS.more,
        onClick: (event) => toggleActionMenu(track, event.currentTarget)
      })
    );
  }
  function addButton(track) {
    if (!canPlayItem(track)) return h("span", { class: "ss-btn-slot" });
    return h("button", {
      class: "ss-btn ss-add",
      title: t("saveToPlaylist"),
      "aria-label": t("saveToPlaylist"),
      "aria-haspopup": "menu",
      "aria-expanded": "false",
      html: ICONS.addCircle,
      onClick: (event) => openPlaylistPicker(track, event.currentTarget)
    });
  }
  function trackRow(track) {
    const img = h("img", { class: "ss-cover", alt: "", loading: "lazy" });
    loadImage(img, track.thumbnail);
    const canPlay = canPlayItem(track);
    return h(
      "div",
      { class: "ss-row", onDblclick: canPlay ? () => playNow(track) : null },
      h(
        "div",
        { class: "ss-cover-wrap" },
        img,
        canPlay && h("button", { class: "ss-cover-play", title: t("play"), html: ICONS.play, onClick: () => playNow(track) })
      ),
      h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, track.title), h("div", { class: "ss-sub" }, withService(track, track.artists.join(", ")))),
      typeBadge(t("songLabel")),
      rowEnd(actionButtons(track), addButton(track))
    );
  }
  function songRow(track, index) {
    const img = h("img", { class: "ss-t-cover", alt: "", loading: "lazy" });
    loadImage(img, track.thumbnail);
    const canPlay = canPlayItem(track);
    return h(
      "div",
      { class: "ss-trow", onDblclick: canPlay ? () => playNow(track) : null },
      h(
        "div",
        { class: "ss-t-index" },
        h("span", { class: "ss-t-num" }, String(index + 1)),
        canPlay && h("button", { class: "ss-t-play", title: t("play"), "aria-label": t("play"), html: ICONS.play, onClick: () => playNow(track) })
      ),
      h("div", { class: "ss-t-main" }, img, h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, track.title), h("div", { class: "ss-sub" }, withService(track, track.artists.join(", "))))),
      h("div", { class: "ss-t-album" }, track.album),
      h("div", { class: "ss-t-end" }, h("div", { class: "ss-dur" }, formatTime(track.durationMs)), actionButtons(track))
    );
  }
  function songsHeader() {
    return h(
      "div",
      { class: "ss-thead" },
      h("div", { class: "ss-t-index" }, "#"),
      h("div", {}, t("colTitle")),
      h("div", {}, t("colAlbum")),
      h("div", { class: "ss-t-end", title: t("colDuration"), html: ICONS.clock })
    );
  }
  function topResultRow(track) {
    const img = h("img", { class: "ss-top-cover", alt: "", loading: "lazy" });
    loadImage(img, track.thumbnail);
    const canPlay = canPlayItem(track);
    return h(
      "div",
      { class: "ss-top", onDblclick: canPlay ? () => playNow(track) : null },
      img,
      h("div", { class: "ss-meta" }, h("div", { class: "ss-top-title" }, track.title), h("div", { class: "ss-top-sub" }, withService(track, track.artists.join(", ")))),
      actionButtons(track),
      canPlay && h("button", { class: "ss-top-play", title: t("play"), html: ICONS.play, onClick: () => playNow(track) })
    );
  }
  function artistPlayButton(artist, className) {
    return h("button", {
      class: className,
      title: t("playArtist"),
      "aria-label": t("playArtist"),
      html: ICONS.play,
      onClick: (event) => {
        event.stopPropagation();
        playArtist(artist);
      }
    });
  }
  function topArtistRow(artist) {
    const img = h("img", { class: "ss-top-cover", alt: "", loading: "lazy" });
    loadImage(img, artist.thumbnail);
    const open = () => openArtistInBrowser(artist);
    return h(
      "div",
      { class: "ss-top ss-top-artist", role: "link", tabindex: "0", title: openLabel(artist), onClick: open, onKeydown: onArtistEnter(open) },
      img,
      h("div", { class: "ss-meta" }, h("div", { class: "ss-top-title" }, artist.name), h("div", { class: "ss-top-sub" }, withService(artist, [t("kindArtists"), artist.detail].filter(Boolean).join(" · ")))),
      canPlayArtist(artist) && artistPlayButton(artist, "ss-top-play")
    );
  }
  function artistRow(artist) {
    const img = h("img", { class: "ss-cover ss-artist-cover", alt: "", loading: "lazy" });
    loadImage(img, artist.thumbnail);
    const open = () => openArtistInBrowser(artist);
    return h(
      "div",
      {
        class: "ss-row ss-artist-row",
        role: "link",
        tabindex: "0",
        title: openLabel(artist),
        onClick: open,
        onKeydown: onArtistEnter(open)
      },
      h("div", { class: "ss-cover-wrap" }, img, canPlayArtist(artist) && artistPlayButton(artist, "ss-cover-play")),
      h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, artist.name), h("div", { class: "ss-sub" }, withService(artist, artist.detail))),
      typeBadge(t("artistLabel")),
      rowEnd()
    );
  }
  function artistCard(artist) {
    const img = h("img", { class: "ss-acard-cover", alt: "", loading: "lazy" });
    loadImage(img, artist.thumbnail);
    const open = () => openArtistInBrowser(artist);
    return h(
      "div",
      {
        class: "ss-acard",
        role: "link",
        tabindex: "0",
        title: [openLabel(artist), artist.detail].filter(Boolean).join(" · "),
        onClick: open,
        onKeydown: onArtistEnter(open)
      },
      h("div", { class: "ss-acard-art" }, img, canPlayArtist(artist) && artistPlayButton(artist, "ss-acard-play")),
      h("div", { class: "ss-acard-title" }, artist.name),
      h("div", { class: "ss-acard-sub" }, withService(artist, t("kindArtists")))
    );
  }
  var canPlayItem, openLabel, typeBadge, rowEnd, canPlayArtist, onArtistEnter;
  var init_rows = __esm({
    "src/ui/search/rows.js"() {
      init_config();
      init_dom();
      init_native();
      init_actions();
      init_artist();
      init_i18n();
      init_icons();
      init_images();
      init_picker();
      init_providers();
      init_util();
      init_every();
      canPlayItem = (item) => isSpotify(item) || config.playbackEnabled;
      openLabel = (item) => t(isSpotify(item) ? "openInSpotify" : "openBrowser");
      typeBadge = (label) => h("span", { class: "ss-badge" }, label);
      rowEnd = (...children) => h("div", { class: "ss-row-end" }, ...children);
      canPlayArtist = (artist) => isSpotify(artist) || config.playbackEnabled && Boolean(providers[artist.provider]?.artistTracks);
      onArtistEnter = (open) => (event) => event.target === event.currentTarget && event.key === "Enter" && open();
    }
  });

  // src/ui/home.js
  function pickCard(track) {
    const img = h("img", { class: "ss-acard-cover", alt: "", loading: "lazy" });
    loadImage(img, track.thumbnail);
    const open = () => openInBrowser(track);
    const play = (event) => {
      event.stopPropagation();
      playNow(track);
    };
    return h(
      "div",
      { class: "ss-acard", role: "link", tabindex: "0", title: t("openBrowser"), onClick: open, onKeydown: onArtistEnter(open) },
      h("div", { class: "ss-acard-art" }, img, h("button", { class: "ss-acard-play", title: t("play"), "aria-label": t("play"), html: ICONS.play, onClick: play })),
      h("div", { class: "ss-acard-title" }, track.title),
      h("div", { class: "ss-acard-sub" }, track.artists.join(", "))
    );
  }
  function refresh() {
    if (picks.status === "loading") return;
    const wait2 = waitBeforeRefresh();
    if (wait2 > 0) {
      notify(t("homeRefreshWait", Math.ceil(wait2 / 1e3)));
      return;
    }
    loadPicks({ force: true, onChange: render2 });
  }
  function note(text, withRetry = false) {
    return h("div", { class: "ss-home-note" }, text, withRetry && h("button", { class: "ss-home-link", onClick: refresh }, t("retry")));
  }
  function content(tracks, className) {
    if (picks.status === "loading" || picks.status === "idle") return note(t("homeLoading"));
    if (tracks.length) {
      const list = h("div", { class: className }, ...tracks.map(pickCard));
      if (className === "ss-home-row") return scrollableRow(list);
      return list;
    }
    if (picks.reason === "noSeeds") return note(t("homeNoSeeds"));
    if (picks.reason === "none") return note(t("homeNone"));
    return note(t("homeFailed"), true);
  }
  function wheelGlide(row2) {
    let frame = 0;
    let target = 0;
    let position = 0;
    let written = 0;
    let time = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const step = (now) => {
      frame = 0;
      if (!row2.isConnected || Math.abs(row2.scrollLeft - written) > 1) return;
      position += (target - position) * (1 - Math.exp(-Math.max(0, now - time) / WHEEL_EASE_MS));
      time = now;
      const done = Math.abs(target - position) < 0.5;
      row2.scrollLeft = done ? target : position;
      written = row2.scrollLeft;
      if (!done) frame = requestAnimationFrame(step);
    };
    const by = (delta) => {
      if (!frame) {
        target = position = written = row2.scrollLeft;
        time = performance.now();
        frame = requestAnimationFrame(step);
      }
      target = Math.max(0, Math.min(row2.scrollWidth - row2.clientWidth, target + delta));
    };
    return { by, stop };
  }
  function scrollableRow(row2) {
    const bleed = () => {
      const view2 = row2.closest(SCROLL_SELECTORS.join(", "));
      if (!view2) return;
      const outer = view2.getBoundingClientRect();
      const inner = row2.parentElement.getBoundingClientRect();
      for (const [side, inset] of [["Left", inner.left - outer.left], ["Right", outer.right - inner.right]]) {
        const reach = Math.max(0, inset);
        const pad2 = `${Math.max(0, reach - CARD_PADDING)}px`;
        row2.style[`margin${side}`] = `${-reach}px`;
        row2.style[`padding${side}`] = pad2;
        row2.style[`scrollPadding${side}`] = pad2;
      }
    };
    const update = () => {
      bleed();
      const overflow = row2.scrollWidth > row2.clientWidth + 1;
      back.hidden = !overflow || row2.scrollLeft <= 1;
      next.hidden = !overflow || row2.scrollLeft + row2.clientWidth >= row2.scrollWidth - 1;
      row2.classList.toggle("ss-home-fade-left", !back.hidden);
      row2.classList.toggle("ss-home-fade-right", !next.hidden);
    };
    const glide = wheelGlide(row2);
    const scrollBy = (dir) => {
      glide.stop();
      row2.scrollBy({ left: dir * row2.parentElement.clientWidth, behavior: "smooth" });
    };
    const back = h("button", { class: "ss-home-arrow ss-home-arrow-left", title: t("scrollLeft"), "aria-label": t("scrollLeft"), html: ICONS.back, onClick: () => scrollBy(-1) });
    const next = h("button", { class: "ss-home-arrow ss-home-arrow-right", title: t("scrollRight"), "aria-label": t("scrollRight"), html: ICONS.chevronRight, onClick: () => scrollBy(1) });
    row2.addEventListener(
      "wheel",
      (event) => {
        const delta = event.shiftKey ? event.deltaX || event.deltaY : event.deltaX;
        if (!delta || row2.scrollWidth <= row2.clientWidth) return;
        event.preventDefault();
        event.stopPropagation();
        if (event.shiftKey) glide.by(delta);
        else {
          glide.stop();
          row2.scrollLeft += delta;
        }
      },
      { passive: false }
    );
    row2.addEventListener("scroll", update);
    home.rowObserver?.disconnect();
    home.rowObserver = new ResizeObserver(update);
    home.rowObserver.observe(row2);
    update();
    return h("div", { class: "ss-home-shelf" }, row2, back, next);
  }
  function render2() {
    home.rowObserver?.disconnect();
    home.rowObserver = null;
    if (home.body) {
      home.body.replaceChildren(content(picks.tracks.slice(0, SHELF_SHOWN), "ss-home-row"));
      home.toggle.hidden = picks.status !== "done" || picks.tracks.length <= SHELF_SHOWN;
    }
    home.pageBody?.replaceChildren(content(picks.tracks, "ss-home-grid"));
  }
  function openAll() {
    const state2 = { synthesisAll: true };
    Spicetify.Platform.History.push({ pathname: "/", state: state2 }, state2);
    const location2 = Spicetify.Platform.History.location;
    home.allKey = location2?.key ?? null;
    debug("home", "opened the page of all picks", { pathname: location2?.pathname, key: location2?.key, state: location2?.state });
    onRoute();
  }
  function ensureSection() {
    if (!home.section) {
      home.body = h("div", { class: "ss-home-body" });
      home.toggle = h("button", { class: "ss-home-link", hidden: true, onClick: openAll }, t("showAll"));
      home.section = h(
        "section",
        { class: "ss-home" },
        h(
          "div",
          { class: "ss-home-head" },
          h("h2", { class: "ss-home-title" }, t("homeTitle")),
          h("div", { class: "ss-home-actions" }, h("button", { class: "ss-home-link", onClick: refresh }, t("homeRefresh")), home.toggle)
        ),
        home.body
      );
      render2();
    }
    return home.section;
  }
  function ensurePage() {
    if (!home.page) {
      home.pageBody = h("div", { class: "ss-home-body" });
      home.page = h(
        "section",
        { class: "ss-home ss-home-page" },
        h(
          "div",
          { class: "ss-home-head" },
          h("button", { class: "ss-home-back", title: t("playlistBack"), "aria-label": t("playlistBack"), html: ICONS.back, onClick: () => Spicetify.Platform.History.goBack() }),
          h("h2", { class: "ss-home-title" }, t("homeTitle")),
          h("div", { class: "ss-home-actions" }, h("button", { class: "ss-home-link", onClick: refresh }, t("homeRefresh")))
        ),
        home.pageBody
      );
      render2();
    }
    return home.page;
  }
  function startOnce() {
    if (home.started) return;
    home.started = true;
    (window.requestIdleCallback || ((fn) => setTimeout(fn, START_DELAY_MS)))(() => loadPicks({ onChange: render2 }), { timeout: START_DELAY_MS });
  }
  function detach() {
    home.section?.remove();
    detachPage();
  }
  function detachPage() {
    home.page?.remove();
    document.querySelector(".ss-home-page-host")?.classList.remove("ss-home-page-host");
  }
  function attachPage(scroll) {
    home.section?.remove();
    const page = ensurePage();
    scroll.classList.add("ss-home-page-host");
    if (page.isConnected && scroll.contains(page)) return;
    scroll.append(page);
    page.scrollIntoView({ block: "start" });
  }
  function attach() {
    if (!isHome()) return;
    if (!enabled()) return detach();
    startOnce();
    const scroll = findScrollNode();
    if (!scroll) return;
    if (isAllPage()) return attachPage(scroll);
    detachPage();
    const section = ensureSection();
    if (section.isConnected && scroll.contains(section)) return;
    const anchor = SHELF_SELECTORS.map((selector) => scroll.querySelector(selector)).find(Boolean);
    if (!anchor) {
      if (!home.loggedMissing && scroll.childElementCount) {
        home.loggedMissing = true;
        debug("home", "no shelf to put the recommendations in front of yet", {
          children: Array.from(scroll.querySelectorAll("[data-testid]"), (el) => `${el.tagName.toLowerCase()}[data-testid=${el.dataset.testid}]`).slice(0, 15)
        });
      }
      return;
    }
    const style = getComputedStyle(anchor);
    section.style.paddingLeft = style.paddingLeft;
    section.style.paddingRight = style.paddingRight;
    anchor.before(section);
  }
  function watch() {
    home.observer ??= new MutationObserver((mutations) => {
      if (home.scheduled || mutations.every((mutation) => mutation.target.closest?.(".ss-home"))) return;
      home.scheduled = true;
      requestAnimationFrame(() => {
        home.scheduled = false;
        attach();
      });
    });
    home.observer.observe(document.body, { childList: true, subtree: true });
  }
  function onRoute() {
    if (isHome()) {
      watch();
      attach();
    } else {
      home.observer?.disconnect();
      detach();
    }
  }
  function syncHome() {
    onRoute();
  }
  function initHome() {
    Spicetify.Platform.History.listen(onRoute);
    onRoute();
  }
  var SHELF_SHOWN, CARD_PADDING, START_DELAY_MS, WHEEL_EASE_MS, home, isHome, isAllPage, enabled;
  var init_home = __esm({
    "src/ui/home.js"() {
      init_config();
      init_dom();
      init_picks();
      init_actions();
      init_i18n();
      init_icons();
      init_images();
      init_providers();
      init_util();
      init_rows();
      init_spotify_ui();
      SHELF_SHOWN = 10;
      CARD_PADDING = 12;
      START_DELAY_MS = 1500;
      WHEEL_EASE_MS = 40;
      home = { section: null, body: null, toggle: null, page: null, pageBody: null, allKey: null, started: false, observer: null, scheduled: false, loggedMissing: false, rowObserver: null };
      isHome = () => Spicetify.Platform.History.location?.pathname === "/";
      isAllPage = () => {
        const location2 = Spicetify.Platform.History.location;
        return isHome() && (Boolean(location2?.state?.synthesisAll) || home.allKey != null && location2.key === home.allKey);
      };
      enabled = () => config.homeRecommend && config.playbackEnabled;
    }
  });

  // src/ui/search/playlist.js
  function playlistPlayButton(playlist, className) {
    return h("button", {
      class: className,
      title: t("play"),
      "aria-label": t("play"),
      html: ICONS.play,
      onClick: (event) => {
        event.stopPropagation();
        playPlaylist(playlist);
      }
    });
  }
  function playlistCard(playlist) {
    const img = h("img", { class: "ss-acard-cover", alt: "", loading: "lazy" });
    loadImage(img, playlist.thumbnail);
    const open = () => openPlaylist(playlist);
    return h(
      "div",
      {
        class: "ss-acard",
        role: "link",
        tabindex: "0",
        title: [playlist.name, playlist.count].filter(Boolean).join(" · "),
        onClick: open,
        onKeydown: onArtistEnter(open)
      },
      h("div", { class: "ss-acard-art" }, img, canPlayItem(playlist) && playlistPlayButton(playlist, "ss-acard-play")),
      h("div", { class: "ss-acard-title" }, playlist.name),
      h("div", { class: "ss-acard-sub ss-acard-by" }, withService(playlist, cardSub(playlist)))
    );
  }
  function playlistRow(playlist) {
    const img = h("img", { class: "ss-cover", alt: "", loading: "lazy" });
    loadImage(img, playlist.thumbnail);
    const open = () => openPlaylist(playlist);
    return h(
      "div",
      { class: "ss-row ss-playlist-row", role: "link", tabindex: "0", title: [playlist.name, playlist.count].filter(Boolean).join(" · "), onClick: open, onKeydown: onArtistEnter(open) },
      h("div", { class: "ss-cover-wrap" }, img, canPlayItem(playlist) && playlistPlayButton(playlist, "ss-cover-play")),
      h("div", { class: "ss-meta" }, h("div", { class: "ss-title" }, playlist.name), h("div", { class: "ss-sub" }, withService(playlist, playlist.author || (playlist.isAlbum ? playlist.year : playlist.count)))),
      typeBadge(kindLabel(playlist)),
      rowEnd()
    );
  }
  function topPlaylistRow(playlist) {
    const img = h("img", { class: "ss-top-cover", alt: "", loading: "lazy" });
    loadImage(img, playlist.thumbnail);
    const open = () => openPlaylist(playlist);
    return h(
      "div",
      { class: "ss-top ss-top-playlist", role: "link", tabindex: "0", onClick: open, onKeydown: onArtistEnter(open) },
      img,
      h("div", { class: "ss-meta" }, h("div", { class: "ss-top-title" }, playlist.name), h("div", { class: "ss-top-sub" }, withService(playlist, playlistDetail(playlist)))),
      canPlayItem(playlist) && playlistPlayButton(playlist, "ss-top-play")
    );
  }
  async function coverTint(url) {
    if (!url) return null;
    if (tintCache.has(url)) return tintCache.get(url);
    let tint = null;
    try {
      let source = imageCache.get(url);
      if (!source) {
        source = URL.createObjectURL(await (await curlFetch(url)).blob());
        imageCache.set(url, source);
      }
      const img = new Image();
      img.src = source;
      await img.decode();
      const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 1, 1);
      tint = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
    } catch (error) {
      logWarn("could not read the cover colour", error);
    }
    tintCache.set(url, tint);
    return tint;
  }
  function applyTint(el, tint) {
    const [r, g, b] = tint ?? [83, 83, 83];
    el.style.setProperty("--ss-tint", `rgb(${[r, g, b].map((v) => Math.round(v * 0.7))})`);
    el.style.setProperty("--ss-tint-dark", `rgb(${[r, g, b].map((v) => Math.round(v * 0.2 + 18 * 0.8))})`);
  }
  function playlistHeader(playlist) {
    const img = h("img", { class: "ss-pl-cover", alt: "", loading: "lazy" });
    loadImage(img, playlist.thumbnail);
    const canPlay = config.playbackEnabled;
    const yearAndCount = [playlist.year, playlist.count].filter(Boolean).join(" · ");
    const button = (className, label, icon, onClick) => h("button", { class: className, title: label, "aria-label": label, html: icon, onClick });
    const top = h(
      "div",
      { class: "ss-pl-top" },
      button("ss-pl-back", t("playlistBack"), ICONS.back, closePlaylist),
      h(
        "div",
        { class: "ss-pl-hero" },
        img,
        h(
          "div",
          { class: "ss-pl-info" },
          h("div", { class: "ss-pl-kind" }, kindLabel(playlist)),
          h("div", { class: "ss-pl-title", role: "heading", "aria-level": "1", style: `font-size: ${playlistTitleSize(playlist.name)}px` }, playlist.name),
          h("div", { class: "ss-pl-meta" }, playlist.author && h("strong", {}, playlist.author), playlist.author && yearAndCount && " · ", yearAndCount)
        )
      ),
      h(
        "div",
        { class: "ss-pl-bar" },
        canPlay && button("ss-pl-play", t("play"), ICONS.play, () => playPlaylist(playlist)),
        canPlay && button("ss-pl-icon", t("playlistQueueAll"), ICONS.playNext, () => queuePlaylist(playlist)),
        button("ss-pl-icon", t("openBrowser"), ICONS.external, () => openPlaylistInBrowser(playlist))
      )
    );
    applyTint(top, tintCache.get(playlist.thumbnail) ?? null);
    if (playlist.thumbnail && !tintCache.has(playlist.thumbnail)) {
      coverTint(playlist.thumbnail).then((tint) => tint && top.isConnected && applyTint(top, tint));
    }
    return top;
  }
  function activePane() {
    if (search.playlist) return paneOf(search.playlist.provider, `pl:${search.playlist.id}`);
    return paneOf(shownService(), search.kind === "all" ? "songs" : search.kind);
  }
  function openPlaylist(playlist) {
    if (isSpotify(playlist)) {
      openSpotifyPage(playlist.uri);
      return;
    }
    search.playlist = playlist;
    const pane = paneOf(playlist.provider, `pl:${playlist.id}`);
    if (pane.status === "idle" || pane.status === "error") loadPlaylistPane(playlist);
    else renderSearch();
    search.section?.scrollIntoView({ block: "nearest" });
  }
  function closePlaylist() {
    search.playlist = null;
    renderSearch();
  }
  async function loadPlaylistPane(playlist) {
    const { token } = search;
    const pane = paneOf(playlist.provider, `pl:${playlist.id}`);
    Object.assign(pane, newPane(), { status: "loading" });
    renderSearch();
    try {
      const session2 = createTracksOf(playlist);
      if (!session2) throw new Error(t("playlistUnsupported", providers[playlist.provider].label));
      const results = await session2.take(Math.max(config.resultLimit, ALL_PAGE_ROWS));
      if (token !== search.token) return;
      pane.session = session2;
      pane.results = results;
      pane.hasMore = session2.hasMore;
      pane.status = "done";
    } catch (error) {
      if (token !== search.token) return;
      logError("loading the playlist failed", error);
      pane.error = error?.message || String(error);
      pane.status = "error";
    }
    if (search.playlist === playlist) renderSearch();
  }
  function createPlaylistSearchOf(id, query) {
    if (!serviceOf(id).createPlaylistSearch) throw new Error(t("playlistUnsupported", serviceOf(id).label));
    return serviceOf(id).createPlaylistSearch(query);
  }
  var kindLabel, cardSub, playlistDetail, tintCache, playlistTitleSize;
  var init_playlist2 = __esm({
    "src/ui/search/playlist.js"() {
      init_config();
      init_constants();
      init_dom();
      init_native();
      init_playlist();
      init_i18n();
      init_icons();
      init_images();
      init_curl();
      init_providers();
      init_every();
      init_page();
      init_rows();
      init_state2();
      init_log();
      kindLabel = (playlist) => t(playlist.isAlbum ? "albumLabel" : "playlistLabel");
      cardSub = (playlist) => playlist.isAlbum ? [playlist.year, playlist.author].filter(Boolean).join(" · ") || kindLabel(playlist) : playlist.author ? t("playlistBy", playlist.author) : [t("kindPlaylists"), playlist.count].filter(Boolean).join(" · ");
      playlistDetail = (playlist) => [kindLabel(playlist), playlist.author, playlist.year, playlist.count].filter(Boolean).join(" · ");
      tintCache = /* @__PURE__ */ new Map();
      playlistTitleSize = (name) => {
        const length = [...name].length;
        return length <= 14 ? 96 : length <= 24 ? 72 : length <= 40 ? 48 : 32;
      };
    }
  });

  // src/ui/search/kinds.js
  function shownTypes() {
    if (search.kind !== "all") return [search.kind];
    const provider = serviceOf(shownService());
    return ["songs", ...MIXED.filter((kind) => KINDS[kind].supports(provider))];
  }
  var KINDS, KIND_IDS, MIXED, RELATED_KIND, kindOfPath;
  var init_kinds = __esm({
    "src/ui/search/kinds.js"() {
      init_constants();
      init_every();
      init_rows();
      init_playlist2();
      init_state2();
      KINDS = {
        songs: {
          path: "tracks",
          label: "kindSongs",
          empty: "noResults",
          supports: () => true,
          search: (id, query) => serviceOf(id).createSearch(query),
          card: songRow,
          row: trackRow,
          topRow: topResultRow
        },
        playlists: {
          path: "playlists",
          label: "kindPlaylists",
          empty: "noPlaylistResults",
          supports: (provider) => Boolean(provider.createPlaylistSearch),
          search: createPlaylistSearchOf,
          name: (playlist) => playlist.name,
          card: playlistCard,
          row: playlistRow,
          topRow: topPlaylistRow
        },
        artists: {
          path: "artists",
          label: "kindArtists",
          empty: "noArtists",
          supports: (provider) => Boolean(provider.createArtistSearch),
          search: (id, query) => serviceOf(id).createArtistSearch(query),
          name: (artist) => artist.name,
          card: artistCard,
          row: artistRow,
          topRow: topArtistRow,
          related: (provider, artist) => provider.relatedArtists?.(artist)
        },
        // An album is opened and played like a playlist, so it shares the cards of playlists. It is compared with the
        // query by its artist as well as its name, so that a search for an artist also brings up the artist's albums.
        albums: {
          path: "albums",
          label: "kindAlbums",
          empty: "noAlbumResults",
          supports: (provider) => Boolean(provider.createAlbumSearch),
          search: (id, query) => serviceOf(id).createAlbumSearch(query),
          name: (album) => [album.name, album.author].filter(Boolean).join(" "),
          card: playlistCard,
          row: playlistRow,
          topRow: topPlaylistRow
        }
      };
      KIND_IDS = Object.keys(KINDS);
      MIXED = KIND_IDS.filter((kind) => kind !== "songs" && ALL_PAGE_MIX[kind]);
      RELATED_KIND = MIXED.find((kind) => KINDS[kind].related);
      kindOfPath = (path) => KIND_IDS.find((kind) => KINDS[kind].path === path);
    }
  });

  // src/ui/search/mix.js
  function matchKind(kind, results) {
    const { relevance, top: mode } = ALL_PAGE_MIX[kind];
    const query = normalizeText(search.query);
    const words = query.split(" ").filter(Boolean);
    const named = (result) => normalizeText(KINDS[kind].name(result));
    const relevant = relevance === "any" ? results : results.filter((result) => words.length && words.every((word) => named(result).includes(word)));
    const exact = mode ? relevant.find((result) => named(result) === query) : void 0;
    const prefix = mode === "prefix" && !exact ? relevant.find((result) => named(result).startsWith(query)) : void 0;
    const top = exact ?? prefix;
    return { relevant, top, strength: exact ? 2 : prefix ? 1 : 0, anchor: top ?? relevant[0] };
  }
  function refillQueues(state2, found) {
    for (const kind of MIXED) {
      for (const item of matchKind(kind, found[kind] ?? []).relevant) {
        if (state2.taken.has(keyOf(kind, item))) continue;
        state2.taken.add(keyOf(kind, item));
        state2.queue[kind].push(item);
      }
    }
  }
  function mixedNeeded(kind, rows) {
    const { first: first2, gap } = ALL_PAGE_MIX[kind];
    return rows < first2 ? 0 : Math.floor((rows - first2) / gap) + 1;
  }
  function startAllPage(songs, found, related) {
    const matches = Object.fromEntries(MIXED.map((kind) => [kind, matchKind(kind, found[kind] ?? [])]));
    let top = null;
    for (const kind of MIXED) {
      const { top: item, strength } = matches[kind];
      if (item && (!top || strength > top.strength)) top = { kind, item, strength };
    }
    if (!top && songs.length) top = { kind: "songs", item: songs[0] };
    const taken = /* @__PURE__ */ new Set();
    if (top && top.kind !== "songs") taken.add(keyOf(top.kind, top.item));
    const queue = {};
    for (const kind of MIXED) {
      const items = matches[kind].relevant.filter((item) => !taken.has(keyOf(kind, item)));
      items.forEach((item) => taken.add(keyOf(kind, item)));
      if (kind === RELATED_KIND) {
        const { limit, related: relatedLimit = 0 } = ALL_PAGE_MIX[kind];
        const extra = related.filter((item) => !taken.has(keyOf(kind, item))).slice(0, relatedLimit);
        extra.forEach((item) => taken.add(keyOf(kind, item)));
        queue[kind] = [...items.slice(0, limit), ...extra, ...items.slice(limit)];
      } else {
        queue[kind] = items;
      }
    }
    return {
      top,
      rows: [],
      songsUsed: top?.kind === "songs" ? 1 : 0,
      // how many of the songs are on the list (the top result is not a row)
      taken,
      queue,
      // kind -> the results to mix in, in order
      placed: Object.fromEntries(MIXED.map((kind) => [kind, 0])),
      // kind -> how many of its queue are on the list
      lastAt: Object.fromEntries(MIXED.map((kind) => [kind, -Infinity]))
      // kind -> the row of the one that went in last
    };
  }
  function extendAllPage(state2, songs, found, final) {
    refillQueues(state2, found);
    const batch = songs.slice(state2.songsUsed).map((item) => ({ kind: "songs", item }));
    state2.songsUsed = songs.length;
    const start2 = state2.rows.length;
    let last = -1;
    const blocked = /* @__PURE__ */ new Set();
    for (; ; ) {
      let next = null;
      for (const kind of MIXED) {
        if (blocked.has(kind)) continue;
        const item = state2.queue[kind][state2.placed[kind]];
        if (!item) continue;
        const { first: first2, gap } = ALL_PAGE_MIX[kind];
        const at = Math.max(first2 + state2.placed[kind] * gap, state2.lastAt[kind] + gap, start2);
        if (!next || at < next.at) next = { kind, item, at };
      }
      if (!next) break;
      const wanted = Math.max(next.at - start2, last + 1);
      if (wanted > batch.length) {
        const { limit, related: relatedLimit = 0 } = ALL_PAGE_MIX[next.kind];
        const cap = limit + (next.kind === RELATED_KIND ? relatedLimit : 0);
        if (!final || state2.placed[next.kind] >= cap) {
          blocked.add(next.kind);
          continue;
        }
      }
      last = Math.min(wanted, batch.length);
      batch.splice(last, 0, { kind: next.kind, item: next.item });
      state2.placed[next.kind]++;
      state2.lastAt[next.kind] = start2 + last;
    }
    state2.rows.push(...batch);
  }
  var keyOf;
  var init_mix = __esm({
    "src/ui/search/mix.js"() {
      init_constants();
      init_client();
      init_kinds();
      init_state2();
      keyOf = (kind, item) => `${kind}:${item.provider}:${item.id}`;
    }
  });

  // src/spotify-check.js
  function checkSpotify(log, { spicetify = globalThis.Spicetify, doc = globalThis.document } = {}) {
    const line = (ok, label, detail) => log(`[${ok ? "OK" : "NG"}] ${label}${detail ? ` (${detail})` : ""}`);
    for (const [name, methods] of Object.entries(APIS)) {
      const api = spicetify?.Platform?.[name];
      const missing = api ? methods.filter((method) => typeof api[method] !== "function") : [];
      line(api && !missing.length, name, api ? missing.length && `missing: ${missing.join(", ")}` : "not found");
    }
    line(Array.isArray(spicetify?.Queue?.nextTracks), "Queue.nextTracks");
    const events = spicetify?.Player?.origin?._events ?? spicetify?.Platform?.PlayerAPI?._events;
    line(typeof events?.addListener === "function", "queue events");
    line(typeof spicetify?.GraphQL?.Request === "function" && Boolean(spicetify.GraphQL.Definitions?.searchModalResults), "GraphQL search");
    for (const [label, selectors, when] of ELEMENTS) {
      const index = selectors.findIndex((selector) => doc.querySelector(selector));
      if (index >= 0) line(true, label, index > 0 && label === "scroll area" && "fallback selector");
      else if (when) log(`[--] ${label} (not on this screen, ${when})`);
      else line(false, label, "not found");
    }
  }
  var APIS, ELEMENTS;
  var init_spotify_check = __esm({
    "src/spotify-check.js"() {
      init_spotify_ui();
      APIS = {
        LocalFilesAPI: ["getIsEnabled", "setIsEnabled", "getSources", "addFolder", "browseForFolder", "getTracks"],
        PlayerAPI: ["addToQueue", "insertIntoQueue", "removeFromQueue"],
        PlaylistAPI: ["add", "getContents"],
        RootlistAPI: ["getContents"],
        LibraryAPI: ["getTracks"],
        ClipboardAPI: ["copy"],
        EqualizerAPI: []
      };
      ELEMENTS = [
        ["main view", [MAIN_VIEW_SELECTOR]],
        ["scroll area", SCROLL_SELECTORS],
        ["player bar buttons", ANCHOR_SELECTORS],
        ["now playing widget", [NOW_PLAYING_SELECTOR], "only while a track is loaded"],
        ["Now Playing panel", [NPV_ROOT_SELECTOR], "only while the panel is open"],
        ["panel cover art", [COVER_SELECTOR], "only while the panel is open"],
        ["home shelf", SHELF_SELECTORS, "only on the home page"]
      ];
    }
  });

  // src/diagnostics.js
  async function runDiagnostics(log) {
    const step = async (label, fn) => {
      log(`[..] ${label}`);
      try {
        const detail = await fn();
        log(`[OK] ${label}${detail ? ` (${detail})` : ""}`);
        return true;
      } catch (error) {
        log(`[NG] ${label}: ${error?.message || error}`);
        return false;
      }
    };
    log("--- Spotify ---");
    try {
      checkSpotify(log);
    } catch (error) {
      log(`[NG] Spotify check: ${error?.message || error}`);
    }
    log("--- Network ---");
    let libcurl = null;
    if (!await step("libcurl.js (WASM)", async () => {
      libcurl = await loadCurl();
      return `wisp: ${libcurl.activeWisp}`;
    })) {
      log("Hint: the WASM may be blocked by Spotify's CSP, or no Wisp server is reachable.");
      return;
    }
    const checked = Object.values(providers).filter((provider) => provider.diagnose);
    for (const provider of checked) {
      if (checked.length > 1) log(`--- ${provider.label} ---`);
      await provider.diagnose(log, step);
    }
  }
  var init_diagnostics = __esm({
    "src/diagnostics.js"() {
      init_curl();
      init_providers();
      init_spotify_check();
    }
  });

  // src/reset.js
  function wipeLocalStorage() {
    const removed = [];
    try {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
      }
      for (const key of keys) {
        localStorage.removeItem(key);
        removed.push(key);
      }
    } catch (error) {
      logWarn("Failed to wipe local storage", error);
    }
    return removed;
  }
  var init_reset = __esm({
    "src/reset.js"() {
      init_constants();
      init_log();
    }
  });

  // src/report.js
  function withSetup(body) {
    const header = [
      `Synthesis Spicetify ${VERSION}`,
      `Spotify ${Spicetify.Platform?.version ?? "unknown"}, ${navigator.userAgent}`,
      `Language: ${lang}`,
      `Playback: ${onOff(config.playbackEnabled)}${config.publicPlayback ? " (public Wisp)" : ""}, status: ${state.status}`,
      `Wisp in use: ${getActiveWisp() || "none yet"}`,
      `Wisp servers: ${config.wispServers.join(", ")}; local: ${config.localWisp}`,
      `Clients: ${config.clients.join(", ")}`,
      `Features: recommend ${onOff(config.autoRecommend)}, prefetch ${onOff(config.prefetchNext)}, equalizer ${onOff(config.equalizerEnabled)}, lyrics ${onOff(config.lyricsEnabled)}, scrobble ${onOff(config.scrobbleEnabled)}`
    ];
    return sanitize(`${header.join("\n")}

${body}
`);
  }
  function buildReport() {
    return withSetup(getLogText() || "(the log is empty)");
  }
  var onOff;
  var init_report = __esm({
    "src/report.js"() {
      init_config();
      init_constants();
      init_i18n();
      init_log();
      init_curl();
      init_state();
      onOff = (value) => value ? "on" : "off";
    }
  });

  // src/import/match.js
  function scoreMatch(wanted, found) {
    const title = core(wanted.title);
    const other = core(found.title);
    const titleScore = title === other ? 2 : contains(normalizeText(found.title), title) ? 1 : 0;
    const by = normalizeText([...found.artists || [], found.title].join(" "));
    const artist = String(wanted.artist).split(/,|&|;|\//).map(normalizeText).some((name) => contains(by, name));
    const wrongVersion = VERSIONS.test(found.title) && !VERSIONS.test(wanted.title);
    return {
      score: titleScore * 2 + (artist ? 3 : 0) - (wrongVersion ? 2 : 0),
      // Only a confident match is ticked in advance.
      confident: titleScore > 0 && artist && !wrongVersion
    };
  }
  var VERSIONS, core, contains, rankMatches;
  var init_match = __esm({
    "src/import/match.js"() {
      init_client();
      VERSIONS = /\b(live|remix|cover(ed)?|karaoke|instrumental|acoustic|nightcore|sped up|slowed)\b|カラオケ|歌ってみた|弾いてみた|叩いてみた|ライブ|オフボーカル/i;
      core = (title) => normalizeText(String(title).replace(/[([【（].*?[)\]】）]/g, " ").replace(/\s[-–—]\s.*(remaster|version|edit|mix|mono|stereo).*$/i, " ")) || normalizeText(title);
      contains = (hay, needle) => needle.length > 1 && (/^[\p{Script=Latin}\p{N} ]+$/u.test(needle) ? ` ${hay} `.includes(` ${needle} `) : hay.includes(needle));
      rankMatches = (wanted, tracks) => tracks.map((track) => ({ track, ...scoreMatch(wanted, track) })).sort((a, b) => b.score - a.score);
    }
  });

  // src/import/parse.js
  function csvRows(text) {
    const rows = [];
    let row2 = [];
    let cell = "";
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c !== '"') cell += c;
        else if (text[i + 1] === '"') cell += text[++i];
        else quoted = false;
      } else if (c === '"' && !cell) quoted = true;
      else if (c === ",") {
        row2.push(cell);
        cell = "";
      } else if (c === "\n") {
        rows.push([...row2, cell]);
        row2 = [];
        cell = "";
      } else if (c !== "\r") cell += c;
    }
    rows.push([...row2, cell]);
    return rows;
  }
  function fromLine(line) {
    const match = /^(.+?)\s+[-–—]\s+(.+)$/.exec(line);
    return match ? { artist: match[1].trim(), title: match[2].trim() } : { artist: "", title: line };
  }
  function parseTrackList(input) {
    const text = String(input ?? "").replace(/^\uFEFF/, "");
    const [head = [], ...body] = csvRows(text);
    const names = head.map((name) => name.trim().toLowerCase());
    const column = (...aliases) => names.findIndex((name) => aliases.includes(name));
    const title = column("track name", "title", "track");
    if (title < 0) {
      return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => ({ ...fromLine(line), playlist: "" }));
    }
    const artist = column("artist name", "artist", "artists");
    const playlist = column("playlist name", "playlist");
    return body.flatMap((row2) => {
      const name = row2[title]?.trim();
      if (!name) return [];
      const by = row2[artist]?.trim() ?? "";
      return [{ ...by ? { artist: by, title: name } : fromLine(name), playlist: row2[playlist]?.trim() ?? "" }];
    });
  }
  var init_parse = __esm({
    "src/import/parse.js"() {
    }
  });

  // src/import/dialog.js
  async function openImport() {
    if (!requirePlayback()) return;
    const text = h("textarea", { rows: "5", placeholder: t("importPlaceholder") });
    const file = h("input", { type: "file", accept: ".csv,.txt" });
    const target = h("select", { class: "ss-import-select" });
    const status = h("div", { class: "ss-desc" });
    const results = h("div", { class: "ss-import-list" });
    const searchButton = h("button", { class: "ss-primary", onClick: () => search2() }, t("importSearch"));
    const addButton2 = h("button", { class: "ss-primary", style: "display:none", onClick: () => add() });
    const content2 = h(
      "div",
      { class: "ss-settings" },
      h("div", { class: "ss-desc" }, t("importIntro")),
      h("label", {}, t("importFile")),
      file,
      text,
      h("label", {}, t("pickPlaylist")),
      target,
      h("div", { class: "ss-buttons" }, searchButton, addButton2),
      status,
      results
    );
    let rows = [];
    const count = () => {
      const chosen = rows.filter((row2) => row2.check.checked).length;
      addButton2.textContent = t("importAdd", chosen);
      addButton2.disabled = !chosen;
    };
    const selectListed = () => {
      const name = parseTrackList(text.value)[0]?.playlist;
      const option = [...target.options].find((item) => item.textContent === name);
      if (option) target.value = option.value;
    };
    file.addEventListener("change", async () => {
      if (!file.files[0]) return;
      text.value = await file.files[0].text();
      selectListed();
    });
    text.addEventListener("change", selectListed);
    function resultRow(wanted, matches) {
      const check = h("input", { type: "checkbox" });
      check.checked = Boolean(matches[0]?.confident);
      check.disabled = !matches.length;
      check.addEventListener("change", count);
      const choice = h(
        "select",
        { class: "ss-import-select" },
        ...matches.map(
          ({ track }, i) => h("option", { value: String(i) }, `${track.title} / ${track.artists.join(", ")} ${formatTime(track.durationMs)}`)
        )
      );
      choice.addEventListener("change", () => {
        check.checked = true;
        count();
      });
      const note2 = !matches.length ? t("importNone") : matches[0].confident ? "" : t("importCheck");
      const node = h(
        "div",
        { class: "ss-import-row" },
        check,
        h("div", {}, h("div", {}, [wanted.artist, wanted.title].filter(Boolean).join(" - "), note2 && h("em", {}, ` ${note2}`)), matches.length ? choice : null)
      );
      return { check, node, track: () => matches[Number(choice.value)].track };
    }
    async function search2() {
      const wanted = parseTrackList(text.value);
      if (!wanted.length) return;
      searchButton.disabled = true;
      addButton2.style.display = "none";
      results.replaceChildren();
      rows = [];
      let failures = 0;
      for (const [i, item] of wanted.entries()) {
        if (!content2.isConnected) return;
        status.textContent = t("importSearching", i + 1, wanted.length);
        let matches = [];
        try {
          const found = await providers.youtube.search(`${item.title} ${item.artist}`.trim(), CANDIDATES);
          matches = rankMatches(item, found);
          failures = 0;
        } catch (error) {
          logWarn("import search failed", error);
          if (++failures >= 3) {
            status.textContent = t("importStopped", error?.message || error);
            searchButton.disabled = false;
            return;
          }
        }
        const row2 = resultRow(item, matches);
        rows.push(row2);
        results.append(row2.node);
      }
      status.textContent = "";
      searchButton.disabled = false;
      addButton2.style.display = "";
      count();
    }
    async function add() {
      const playlist = { uri: target.value };
      const chosen = rows.filter((row2) => row2.check.checked);
      if (!playlist.uri || !chosen.length) return;
      addButton2.disabled = true;
      searchButton.disabled = true;
      let present = null;
      let added = 0;
      let failures = 0;
      for (const [i, row2] of chosen.entries()) {
        status.textContent = t("importAdding", i + 1, chosen.length);
        try {
          const track = row2.track();
          const uri = await ensurePlaceholder(track);
          present ??= new Set(
            ((await Spicetify.Platform.PlaylistAPI.getContents(playlist.uri))?.items ?? []).map((item) => item.uri)
          );
          if (!present.has(uri)) {
            await saveTrackToPlaylist(track, playlist);
            present.add(uri);
            added++;
          }
          row2.check.checked = false;
          failures = 0;
        } catch (error) {
          logWarn("import could not add a track", error);
          if (error?.name === "AbortError" || ++failures >= 3) {
            notify(t("saveFailed", error?.message || error), true);
            break;
          }
        }
      }
      status.textContent = t("importDone", added, rows.filter((row2) => row2.check.checked).length);
      searchButton.disabled = false;
      count();
    }
    Spicetify.PopupModal.display({ title: t("importTitle"), content: content2, isLarge: true });
    try {
      for (const playlist of await listPlaylists()) target.append(h("option", { value: playlist.uri }, playlist.name));
      selectListed();
    } catch (error) {
      logWarn("failed to list playlists", error);
    }
    if (!target.options.length) status.textContent = t("noPlaylists");
  }
  var CANDIDATES;
  var init_dialog = __esm({
    "src/import/dialog.js"() {
      init_dom();
      init_i18n();
      init_log();
      init_picker();
      init_registry();
      init_control();
      init_providers();
      init_util();
      init_match();
      init_parse();
      CANDIDATES = 5;
    }
  });

  // src/providers/youtube/probe.js
  async function probe(signal) {
    const [track] = await youtubeSearch("daft punk one more time", 1);
    if (!track) return false;
    for (const client of config.clients) {
      throwIfAborted(signal);
      try {
        const data = await requestPlayer(track.id, client, signal);
        const format = pickAudioFormat(data.streamingData);
        const url = format && await resolveFormatUrl(format);
        if (!url) continue;
        await downloadFormat(url, Number(format.contentLength) || 0, format.mimeType, {
          signal,
          userAgent: CLIENT_DEFS[client].client.userAgent
        });
        return true;
      } catch (error) {
        if (signal?.aborted) throw error;
        debug("probe", `${client} failed over the public Wisp:`, error?.message || error);
      }
    }
    return false;
  }
  async function probePublicPlayback(signal) {
    if (config.playbackEnabled) return false;
    const inner = new AbortController();
    const forward = () => inner.abort();
    signal?.addEventListener("abort", forward, { once: true });
    try {
      return await withTimeout(probe(inner.signal), PROBE_TIMEOUT_MS, "public Wisp playback check");
    } catch (error) {
      if (signal?.aborted) throw error;
      debug("probe", "public Wisp playback check failed:", error?.message || error);
      return false;
    } finally {
      signal?.removeEventListener("abort", forward);
      inner.abort();
    }
  }
  var PROBE_TIMEOUT_MS;
  var init_probe = __esm({
    "src/providers/youtube/probe.js"() {
      init_config();
      init_util();
      init_audio();
      init_search4();
      PROBE_TIMEOUT_MS = 3e4;
    }
  });

  // src/scrobble/listenbrainz.js
  async function request(path, token, init = {}) {
    const options = {
      ...init,
      headers: { Authorization: `Token ${token}`, ...init.body ? { "Content-Type": "application/json" } : {} }
    };
    if (direct2) {
      try {
        return await fetch(`${API_ROOT2}${path}`, options);
      } catch {
      }
    }
    const res = await curlFetch(`${API_ROOT2}${path}`, options);
    direct2 = false;
    return res;
  }
  async function validateToken(token) {
    const res = await request("/validate-token", token);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    return { valid: Boolean(body.valid), userName: body.user_name || "" };
  }
  function trackMetadata(track) {
    const info = {
      media_player: "Spotify",
      submission_client: "Synthesis Spicetify",
      submission_client_version: VERSION,
      music_service_name: track.provider === "spotify" ? "Spotify" : providers[track.provider]?.label,
      artist_names: track.artists
    };
    if (track.provider === "spotify") {
      const url = `https://open.spotify.com/track/${track.id}`;
      info.origin_url = url;
      info.spotify_id = url;
      info.music_service = "spotify.com";
    } else {
      try {
        const url = providers[track.provider]?.openUrl(track);
        if (url) {
          info.origin_url = url;
          info.music_service = new URL(url).hostname;
        }
      } catch {
      }
    }
    if (track.durationMs > 0) info.duration_ms = Math.round(track.durationMs);
    const metadata = { artist_name: track.artists.join(", "), track_name: track.title, additional_info: info };
    if (track.album) metadata.release_name = track.album;
    return metadata;
  }
  async function submitListen(listenType, track, listenedAt) {
    const payload = { track_metadata: trackMetadata(track) };
    if (listenType === "single") payload.listened_at = listenedAt;
    try {
      const res = await request("/submit-listens", config.listenbrainzToken, {
        method: "POST",
        body: JSON.stringify({ listen_type: listenType, payload: [payload] })
      });
      if (res.ok) return "ok";
      if (res.status === 401) return "unauthorized";
      if (res.status === 429 || res.status >= 500) return "retry";
      return "rejected";
    } catch {
      return "retry";
    }
  }
  var API_ROOT2, direct2;
  var init_listenbrainz = __esm({
    "src/scrobble/listenbrainz.js"() {
      init_config();
      init_constants();
      init_curl();
      init_providers();
      API_ROOT2 = "https://api.listenbrainz.org/1";
      direct2 = true;
    }
  });

  // src/scrobble/rules.js
  var MAX_TICK_SEC, MIN_TRACK_SEC, MAX_NEEDED_SEC, REPEAT_JUMP_SEC, tickSeconds, isTooShort, neededSeconds, isRepeatJump;
  var init_rules = __esm({
    "src/scrobble/rules.js"() {
      MAX_TICK_SEC = 5;
      MIN_TRACK_SEC = 30;
      MAX_NEEDED_SEC = 240;
      REPEAT_JUMP_SEC = 10;
      tickSeconds = (sinceLastMs) => Math.max(0, Math.min(sinceLastMs / 1e3, MAX_TICK_SEC));
      isTooShort = (durationSec) => durationSec > 0 && durationSec < MIN_TRACK_SEC;
      neededSeconds = (durationSec) => durationSec > 0 ? Math.min(durationSec / 2, MAX_NEEDED_SEC) : MAX_NEEDED_SEC;
      isRepeatJump = (previousProgressSec, progressSec) => previousProgressSec - progressSec > REPEAT_JUMP_SEC && progressSec < REPEAT_JUMP_SEC;
    }
  });

  // src/scrobble/scrobbler.js
  function scrobbleConfigChanged() {
    authFailed = false;
    retryAt = 0;
  }
  function reportResult(result, what, track) {
    if (result === "unauthorized" && !authFailed) {
      authFailed = true;
      notify(t("scrobbleAuthFailed"), true);
    }
    debug("scrobble", `${what} "${track.title}": ${result}`);
  }
  async function flush() {
    if (flushing || !pending.length || authFailed || Date.now() < retryAt) return;
    flushing = true;
    try {
      while (pending.length && !authFailed) {
        const { track, listenedAt } = pending[0];
        const result = await submitListen("single", track, listenedAt);
        if (result === "retry") {
          retryAt = Date.now() + RETRY_MS;
          debug("scrobble", `listen "${track.title}" not delivered, ${pending.length} waiting`);
          return;
        }
        pending.shift();
        reportResult(result, "listen", track);
      }
    } finally {
      flushing = false;
    }
  }
  function neededFor(track) {
    return neededSeconds(track.durationMs > 0 ? track.durationMs / 1e3 : trackDurationSec());
  }
  function currentSource() {
    if (state.current && state.status !== "idle") {
      const counting = state.status === "playing" && !runtime.player.paused && !runtime.player.ended && !state.holding;
      return { key: `s:${runtime.playToken}`, track: state.current, started: state.status === "playing", counting };
    }
    if (!config.scrobbleSpotify) return null;
    const item = Spicetify.Player.data?.item;
    if (!item?.uri?.startsWith("spotify:track:")) return null;
    const track = {
      provider: "spotify",
      id: item.uri.split(":")[2],
      title: item.name,
      artists: (item.artists || []).map((artist) => artist.name).filter(Boolean),
      album: item.album?.name || "",
      durationMs: item.duration?.milliseconds ?? 0
    };
    const playing = Spicetify.Player.isPlaying();
    return { key: item.uri, track, started: playing, counting: playing, progress: (Spicetify.Player.getProgress() || 0) / 1e3 };
  }
  function begin(key, track) {
    session = { key, track, startedAt: Math.floor(Date.now() / 1e3), played: 0, listened: false, progress: 0 };
    if (!scrobbleable(track)) {
      session.listened = true;
      return;
    }
    if (isTooShort(track.durationMs > 0 ? track.durationMs / 1e3 : 0)) {
      session.listened = true;
      return;
    }
    submitListen("playing_now", track).then((result) => reportResult(result, "playing now", track));
  }
  function tick3() {
    const now = performance.now();
    const elapsed = tickSeconds(now - lastTick);
    lastTick = now;
    const source = config.scrobbleEnabled && config.listenbrainzToken && !authFailed ? currentSource() : null;
    if (!source) {
      session = null;
      return;
    }
    if (session && session.key !== source.key) session = null;
    if (session && source.progress !== void 0) {
      if (session.listened && isRepeatJump(session.progress, source.progress)) session = null;
      else session.progress = source.progress;
    }
    flush();
    if (!source.started) return;
    if (!session) begin(source.key, source.track);
    if (source.progress !== void 0) session.progress = source.progress;
    if (session.listened || !source.counting) return;
    session.played += elapsed;
    if (session.played < neededFor(session.track)) return;
    session.listened = true;
    pending.push({ track: session.track, listenedAt: session.startedAt });
    if (pending.length > MAX_PENDING) pending.shift();
    flush();
  }
  function initScrobbler() {
    lastTick = performance.now();
    setInterval(tick3, TICK_MS2);
  }
  var TICK_MS2, MAX_PENDING, RETRY_MS, session, lastTick, pending, retryAt, flushing, authFailed, scrobbleable;
  var init_scrobbler = __esm({
    "src/scrobble/scrobbler.js"() {
      init_config();
      init_i18n();
      init_state();
      init_stream4();
      init_util();
      init_listenbrainz();
      init_rules();
      TICK_MS2 = 1e3;
      MAX_PENDING = 50;
      RETRY_MS = 6e4;
      session = null;
      lastTick = 0;
      pending = [];
      retryAt = 0;
      flushing = false;
      authFailed = false;
      scrobbleable = (track) => Boolean(track?.title && track.artists?.length);
    }
  });

  // src/ui/settings/widgets.js
  function commandBlock(label, text) {
    return h(
      "div",
      {},
      label && h("div", { class: "ss-desc" }, label),
      h("pre", { class: "ss-cmd", title: t("copyHint"), onClick: () => copyText(text) }, text)
    );
  }
  function createConfirmButton(label, armedLabel, onConfirm) {
    let armed = false;
    let timer = null;
    const button = h(
      "button",
      {
        class: "ss-secondary",
        onClick: () => {
          if (!armed) {
            armed = true;
            button.textContent = armedLabel;
            timer = setTimeout(disarm, 4e3);
            return;
          }
          disarm();
          onConfirm();
        }
      },
      label
    );
    function disarm() {
      armed = false;
      clearTimeout(timer);
      button.textContent = label;
    }
    return button;
  }
  var init_widgets = __esm({
    "src/ui/settings/widgets.js"() {
      init_dom();
      init_i18n();
      init_util();
    }
  });

  // src/ui/settings/sections.js
  function createPlaybackSection(onChange) {
    const playback = h("input", { type: "checkbox" });
    playback.checked = config.playbackEnabled;
    const playbackSwitch = h("span", { class: "ss-switch" }, playback, h("span", {}));
    const guideStatus = h("div", { class: "ss-guide-status", style: "display:none" });
    const checkButton = h("button", { class: "ss-primary", onClick: () => checkLocalWisp() }, t("guideCheck"));
    const folderButton = h("button", { class: "ss-primary", style: "display:none;margin-top:8px", onClick: () => runFolderSetup() }, t("guideFolderButton"));
    const guide = h(
      "div",
      { class: "ss-guide", style: "display:none" },
      h("strong", {}, t("guideTitle")),
      h("div", { class: "ss-desc" }, t("guideIntro", config.localWisp)),
      h(
        "ol",
        {},
        h("li", {}, t("guideStep1")),
        h(
          "li",
          {},
          t("guideStep2"),
          commandBlock(null, WISP_SETUP_COMMAND)
        ),
        h("li", {}, t("guideStep3"))
      ),
      h("div", { class: "ss-desc", style: "white-space:pre-line" }, t("guideFolders")),
      h(
        "div",
        { class: "ss-buttons" },
        checkButton,
        h(
          "button",
          {
            class: "ss-secondary",
            onClick: () => openExternal("https://github.com/kagamiomochi/Synthesis-Spicetify#enabling-playback")
          },
          t("guideReadme")
        )
      )
    );
    const guideToggle = h(
      "button",
      {
        class: "ss-link",
        style: "margin-top:6px",
        onClick: () => {
          guide.style.display = guide.style.display === "none" ? "block" : "none";
        }
      },
      t("showGuide")
    );
    let checkToken = 0;
    let checking = false;
    let probeAbort = null;
    let okText = t("guideOk");
    function showStatus2(text) {
      guideStatus.textContent = text;
      guideStatus.style.display = text ? "" : "none";
    }
    function setChecking(value) {
      checking = value;
      playbackSwitch.classList.toggle("ss-checking", value);
      checkButton.disabled = value;
    }
    function cancelCheck() {
      checkToken++;
      probeAbort?.abort();
      probeAbort = null;
      setChecking(false);
    }
    function setPlayback(enabled2, { publicPlayback = false } = {}) {
      saveConfig({ playbackEnabled: enabled2, publicPlayback: enabled2 && publicPlayback });
      onChange?.(enabled2);
      playback.checked = enabled2;
      if (!enabled2 && state.status !== "idle") closeTrack();
      resetNetwork();
      renderSearch();
      notify(t(!enabled2 ? "playbackOffToast" : publicPlayback ? "playbackOnPublicToast" : "playbackOnToast"));
    }
    async function runFolderSetup() {
      const token = checkToken;
      folderButton.style.display = "none";
      const result = await setupPlaceholderFolder();
      if (token !== checkToken) return;
      const messages = {
        ready: t("localFilesReady"),
        added: t("localFilesAdded", config.placeholderFolder),
        cancelled: t("localFilesCancelled"),
        needsClick: t("localFilesNeedsClick"),
        failed: t("localFilesFailed"),
        unsupported: t("localFilesUnsupported")
      };
      showStatus2(`${okText} ${messages[result]}`);
      folderButton.style.display = result === "cancelled" || result === "needsClick" ? "" : "none";
    }
    async function enablePlayback() {
      const token = ++checkToken;
      const abort = new AbortController();
      probeAbort = abort;
      guide.style.display = "none";
      folderButton.style.display = "none";
      showStatus2(t("playbackChecking"));
      setChecking(true);
      playback.checked = config.playbackEnabled;
      const publicProbe = probePublicPlayback(abort.signal).catch(() => false);
      const localOk = await probeLocalWisp(config.localWisp);
      let mode = localOk ? "local" : "";
      if (!localOk && await publicProbe) mode = "public";
      if (token !== checkToken) return;
      probeAbort = null;
      abort.abort();
      setChecking(false);
      if (!mode) {
        showStatus2(t("playbackNeedsLocal", config.localWisp));
        guide.style.display = "block";
        playback.checked = config.playbackEnabled;
        return;
      }
      okText = t(mode === "local" ? "guideOk" : "playbackPublicOk");
      showStatus2(okText);
      setPlayback(true, { publicPlayback: mode === "public" });
      await runFolderSetup();
    }
    async function checkLocalWisp() {
      cancelInstallCheck();
      const token = ++checkToken;
      okText = t("guideOk");
      showStatus2(t("guideChecking"));
      guide.style.display = "block";
      if (!config.playbackEnabled) playback.checked = false;
      setChecking(true);
      const ok = await probeLocalWisp(config.localWisp);
      if (token !== checkToken) return;
      setChecking(false);
      if (ok) {
        showStatus2(okText);
        if (!config.playbackEnabled || config.publicPlayback) setPlayback(true);
        await runFolderSetup();
      } else {
        showStatus2(t("guideFailed", config.localWisp));
        playback.checked = config.playbackEnabled;
      }
    }
    pendingInstallCheck()?.then((enabled2) => {
      if (!enabled2) return;
      playback.checked = true;
      onChange?.(true);
    });
    playback.addEventListener("change", () => {
      cancelInstallCheck();
      if (!playback.checked) {
        cancelCheck();
        guide.style.display = "none";
        showStatus2("");
        folderButton.style.display = "none";
        if (config.playbackEnabled) setPlayback(false);
        return;
      }
      if (checking) {
        cancelCheck();
        showStatus2("");
        playback.checked = config.playbackEnabled;
        return;
      }
      enablePlayback();
    });
    return {
      nodes: [
        h("label", { class: "ss-toggle" }, playbackSwitch, t("playbackLabel")),
        h("div", { class: "ss-desc" }, t("playbackDesc")),
        h("div", {}, guideStatus, folderButton),
        guideToggle,
        guide
      ]
    };
  }
  function createToggleSection(key, labelKey, descKey, { onChange, extra = [], children = [] } = {}) {
    const input = h("input", { type: "checkbox" });
    input.checked = config[key];
    const group = children.length ? h("div", { class: "ss-children" }, ...children) : null;
    if (group) group.hidden = !input.checked;
    input.addEventListener("change", () => {
      saveConfig({ [key]: input.checked });
      if (group) group.hidden = !input.checked;
      onChange?.(input.checked);
    });
    return {
      nodes: [
        h("label", { class: "ss-toggle", style: "margin-top:16px" }, h("span", { class: "ss-switch" }, input, h("span", {})), t(labelKey)),
        h("div", { class: "ss-desc" }, typeof descKey === "string" ? t(descKey) : descKey),
        ...extra,
        ...group ? [group] : []
      ]
    };
  }
  function createVideoSection() {
    const convert = createToggleSection("videoTranscode", "videoTranscodeLabel", "videoTranscodeDesc", { onChange: () => restartVideo() });
    return createToggleSection("videoEnabled", "videoLabel", "videoDesc", { onChange: () => restartVideo(), children: convert.nodes });
  }
  function scrobbleDescWithLink() {
    const mention = () => h("button", { class: "ss-link", onClick: () => openExternal(`https://${TOKEN_PAGE_TEXT}`) }, TOKEN_PAGE_TEXT);
    const [first2, ...rest] = t("scrobbleDesc").split(TOKEN_PAGE_TEXT);
    return h("span", {}, first2, ...rest.flatMap((tail) => [mention(), tail]));
  }
  function createScrobbleSection() {
    const token = h("input", { type: "password", autocomplete: "off", spellcheck: "false", placeholder: t("scrobbleTokenPlaceholder") });
    token.value = config.listenbrainzToken;
    const status = h("div", { class: "ss-desc" });
    const saveToken = () => {
      const value = token.value.trim();
      if (value === config.listenbrainzToken) return value;
      saveConfig({ listenbrainzToken: value });
      scrobbleConfigChanged();
      return value;
    };
    token.addEventListener("change", saveToken);
    const button = h(
      "button",
      {
        class: "ss-secondary",
        onClick: async () => {
          const value = saveToken();
          if (!value) {
            status.textContent = t("scrobbleNeedToken");
            return;
          }
          button.disabled = true;
          status.textContent = t("scrobbleChecking");
          try {
            const result = await validateToken(value);
            status.textContent = result.valid ? t("scrobbleOk", result.userName) : t("scrobbleInvalid");
          } catch (error) {
            status.textContent = t("scrobbleFailed", error?.message || error);
          } finally {
            button.disabled = false;
          }
        }
      },
      t("scrobbleTest")
    );
    const spotify2 = createToggleSection("scrobbleSpotify", "scrobbleSpotifyLabel", "scrobbleSpotifyDesc", { onChange: () => scrobbleConfigChanged() });
    return createToggleSection("scrobbleEnabled", "scrobbleLabel", scrobbleDescWithLink(), {
      onChange: (on) => {
        scrobbleConfigChanged();
        status.textContent = on && !config.listenbrainzToken ? t("scrobbleNeedToken") : "";
      },
      children: [h("label", { style: "margin-top:12px" }, t("scrobbleTokenLabel")), token, h("div", { class: "ss-buttons" }, button), status, ...spotify2.nodes]
    });
  }
  function createCleanupSection() {
    const button = h(
      "button",
      {
        class: "ss-secondary",
        style: "margin-top:8px",
        // Made from a click, so the folder permission prompt is allowed here
        onClick: async () => {
          button.disabled = true;
          try {
            reportCleanup(await cleanupPlaceholders({ interactive: true }), true);
          } finally {
            button.disabled = false;
          }
        }
      },
      t("cleanupNow")
    );
    return createToggleSection("autoCleanup", "cleanupLabel", "cleanupDesc", { extra: [button] });
  }
  function createImportSection() {
    const button = h("button", { class: "ss-secondary", style: "margin-top:12px", onClick: (event) => {
      event.stopPropagation();
      openImport();
    } }, t("importTitle"));
    return { nodes: [h("div", {}, button)] };
  }
  var createRecommendSection, createHomeSection, createLyricsSection, createEqualizerSection, createCommentsSection, createSpicySection, createRestoreSection, TOKEN_PAGE_TEXT;
  var init_sections = __esm({
    "src/ui/settings/sections.js"() {
      init_card2();
      init_config();
      init_constants();
      init_dom();
      init_i18n();
      init_dialog();
      init_install_check();
      init_curl();
      init_cleanup();
      init_folder();
      init_control();
      init_equalizer();
      init_recommend();
      init_saved();
      init_state();
      init_providers();
      init_probe();
      init_listenbrainz();
      init_scrobbler();
      init_spicy();
      init_view();
      init_card3();
      init_home();
      init_page();
      init_widgets();
      init_util();
      createRecommendSection = () => createToggleSection("autoRecommend", "autoRecommendLabel", "autoRecommendDesc", {
        // The active track started before the switch was on, so nothing has been looked up for it yet.
        onChange: (on) => on && state.status !== "idle" && state.current && prepareRecommendation(state.current)
      });
      createHomeSection = () => createToggleSection("homeRecommend", "homeLabel", "homeDesc", { onChange: () => syncHome() });
      createLyricsSection = () => createToggleSection("lyricsEnabled", "lyricsLabel", "lyricsDesc", {
        onChange: (on) => {
          if (config.spicyLyrics) on ? syncSpicyLyrics() : void clearSpicyLyrics();
          syncLyrics();
        },
        children: createSpicySection().nodes
      });
      createEqualizerSection = () => createToggleSection("equalizerEnabled", "equalizerLabel", "equalizerDesc", { onChange: () => equalizerConfigChanged() });
      createCommentsSection = () => createToggleSection("commentsEnabled", "commentsLabel", "commentsDesc", {
        // The card of the track that is playing appears or disappears right away.
        onChange: () => syncComments(state.status !== "idle" ? state.current : null)
      });
      createSpicySection = () => createToggleSection("spicyLyrics", "spicyLabel", "spicyDesc", {
        onChange: (on) => on ? syncSpicyLyrics() : void clearSpicyLyrics()
      });
      createRestoreSection = () => createToggleSection("restoreOnStart", "restoreLabel", "restoreDesc", {
        // A track that is active right now is remembered from here on.
        onChange: (on) => on ? persistLastPlayed() : clearLastPlayed()
      });
      TOKEN_PAGE_TEXT = "listenbrainz.org/settings";
    }
  });

  // src/ui/settings/index.js
  function openSettings() {
    const wisp = h("textarea", { rows: "3" });
    wisp.value = config.wispServers.join("\n");
    const output = h("pre", { style: "display:none" });
    const log = (line) => {
      recordLog(line.startsWith("[NG]") ? "error" : "info", "test", [line]);
      output.style.display = "block";
      output.textContent += `${line}
`;
      output.scrollTop = output.scrollHeight;
    };
    const copyLogButton = h("button", { class: "ss-secondary", onClick: () => copyText(buildReport()) }, t("copyLog"));
    const parseList = (text, separator) => text.split(separator).map((item) => item.trim()).filter(Boolean);
    const sameList = (a, b) => a.length === b.length && a.every((item, i) => item === b[i]);
    let commitTimer = null;
    function commit(final = false) {
      clearTimeout(commitTimer);
      const wispList = parseList(wisp.value, "\n");
      const badWisp = wispList.filter((url) => !/^wss?:\/\/\S+$/.test(url));
      const patch = {};
      if (wispList.length && !badWisp.length && !sameList(wispList, config.wispServers)) patch.wispServers = wispList;
      if (final) {
        if (badWisp.length) notify(t("wispInvalid", badWisp.join(", ")), true);
        if (!wispList.length || badWisp.length) wisp.value = config.wispServers.join("\n");
      }
      if (!Object.keys(patch).length) return;
      saveConfig(patch);
      if (patch.wispServers) resetNetwork();
    }
    const scheduleCommit = () => {
      clearTimeout(commitTimer);
      commitTimer = setTimeout(commit, 600);
    };
    wisp.addEventListener("input", scheduleCommit);
    wisp.addEventListener("change", () => commit(true));
    const recommendSection = createRecommendSection();
    const homeSection = createHomeSection();
    const equalizerSection = createEqualizerSection();
    const lyricsSection = createLyricsSection();
    const commentsSection = createCommentsSection();
    const videoSection = createVideoSection();
    const restoreSection = createRestoreSection();
    const scrobbleSection = createScrobbleSection();
    const cleanupSection = createCleanupSection();
    const importSection = createImportSection();
    const playbackFeatures = [recommendSection, homeSection, equalizerSection, lyricsSection, commentsSection, videoSection, restoreSection, scrobbleSection, cleanupSection, importSection];
    function showPlaybackFeatures() {
      for (const section of playbackFeatures) {
        for (const node of section.nodes) node.style.display = config.playbackEnabled ? "" : "none";
      }
    }
    const playbackSection = createPlaybackSection(showPlaybackFeatures);
    showPlaybackFeatures();
    const resetButton = createConfirmButton(t("resetSettings"), t("resetConfirm"), async () => {
      await Promise.race([clearSpicyLyrics(), sleep(3e3)]);
      await Promise.race([deleteHandleDb(), sleep(3e3)]);
      if (state.status !== "idle") closeTrack();
      wipeLocalStorage();
      notify(t("resetDone"));
      location.reload();
    });
    const content2 = h(
      "div",
      { class: "ss-settings" },
      ...playbackSection.nodes,
      ...recommendSection.nodes,
      ...homeSection.nodes,
      ...equalizerSection.nodes,
      ...lyricsSection.nodes,
      ...commentsSection.nodes,
      ...videoSection.nodes,
      ...restoreSection.nodes,
      ...scrobbleSection.nodes,
      ...cleanupSection.nodes,
      ...importSection.nodes,
      h("label", {}, t("wispLabel")),
      wisp,
      h(
        "div",
        { class: "ss-buttons" },
        h(
          "button",
          {
            class: "ss-secondary",
            onClick: async (event) => {
              const button = event.currentTarget;
              commit(true);
              output.textContent = "";
              button.disabled = true;
              copyLogButton.classList.remove("ss-accent");
              try {
                await runDiagnostics(log);
              } finally {
                button.disabled = false;
                copyLogButton.classList.add("ss-accent");
              }
            }
          },
          t("test")
        ),
        copyLogButton,
        h(
          "button",
          {
            class: "ss-secondary",
            onClick: () => {
              clearAudioCache();
              notify(t("cacheCleared"));
            }
          },
          t("clearCache")
        ),
        resetButton
      ),
      output,
      h("small", {}, VERSION)
    );
    Spicetify.PopupModal.display({ title: t("settingsTitle"), content: content2, isLarge: true });
  }
  var init_settings = __esm({
    "src/ui/settings/index.js"() {
      init_config();
      init_constants();
      init_diagnostics();
      init_dom();
      init_i18n();
      init_log();
      init_spicy();
      init_audio_cache();
      init_control();
      init_folder();
      init_state();
      init_providers();
      init_reset();
      init_report();
      init_sections();
      init_widgets();
      init_util();
    }
  });

  // src/ui/search/page.js
  function ensureSection2() {
    if (!search.section) {
      search.body = h("div", { class: "ss-body" });
      search.tabs = h(
        "div",
        { class: "ss-tabs", role: "tablist" },
        ...[EVERY, "spotify", ...Object.keys(providers)].map(
          (id) => h(
            "button",
            { class: "ss-tab", role: "tab", "data-tab": id, onClick: () => setTab(id) },
            id === "spotify" ? t("tabSpotify") : serviceOf(id).label
          )
        )
      );
      search.kinds = h(
        "div",
        { class: "ss-tabs ss-kinds", role: "tablist" },
        ...[["all", "kindAll"], ...KIND_IDS.map((kind) => [kind, KINDS[kind].label])].map(([kind, label]) => h("button", { class: "ss-tab ss-kind", role: "tab", "data-kind": kind, onClick: () => setKind(kind) }, t(label)))
      );
      search.section = h(
        "section",
        { class: "ss-section" },
        search.tabs,
        search.kinds,
        search.body
      );
      applyTab();
    }
    return search.section;
  }
  function applyTab() {
    if (!search.section) return;
    const native = search.tab === "spotify";
    search.section.classList.toggle("ss-tab-spotify", native);
    for (const btn of search.tabs.children) btn.setAttribute("aria-selected", String(btn.dataset.tab === search.tab));
    for (const btn of search.kinds.children) btn.setAttribute("aria-selected", String(btn.dataset.kind === search.kind));
    const host = search.section.parentElement;
    if (search.host && search.host !== host) search.host.classList.remove("ss-native-hidden");
    search.host = host;
    host?.classList.toggle("ss-native-hidden", !native);
  }
  function setTab(id) {
    if (search.tab === id) return;
    search.playlist = null;
    search.tab = id;
    if (id !== "spotify") search.service = id;
    applyTab();
    if (id === "spotify") return;
    loadShown();
  }
  function setKind(kind) {
    if (search.kind === kind) {
      if (search.playlist) closePlaylist();
      return;
    }
    search.playlist = null;
    if (search.rawQuery) {
      Spicetify.Platform.History.push(`/search/${search.rawQuery}${kindPath(kind)}`);
    } else {
      search.kind = kind;
      applyTab();
      loadShown();
    }
    search.section?.scrollIntoView({ block: "nearest" });
  }
  function loadShown() {
    const id = shownService();
    let started = false;
    for (const type of search.query ? shownTypes() : []) {
      if (paneOf(id, type).status !== "idle") continue;
      runSearch(id, type);
      started = true;
    }
    if (!started) renderSearch();
    ensureRelated(id);
  }
  async function ensureRelated(id) {
    if (!RELATED_KIND || search.kind !== "all" || search.related[id] || !search.query) return;
    const pane = paneOf(id, RELATED_KIND);
    if (pane.status !== "done") return;
    const anchor = matchKind(RELATED_KIND, pane.results).anchor;
    const request2 = anchor && KINDS[RELATED_KIND].related(serviceOf(id), anchor);
    if (!request2) {
      search.related[id] = { status: "none", list: [] };
      return;
    }
    const { token } = search;
    const entry = search.related[id] = { status: "loading", list: [] };
    try {
      entry.list = await withTimeout(request2, RELATED_TIMEOUT_MS, "related results");
    } catch (error) {
      if (token !== search.token) return;
      logWarn("related results failed", error);
    }
    if (token !== search.token) return;
    entry.status = "done";
    paneOf(id, "songs").mix = null;
    if (id === shownService()) renderSearch();
  }
  function playbackNotice() {
    return h(
      "div",
      { class: "ss-status" },
      h("span", {}, t("playbackOffNotice")),
      h("button", { class: "ss-link", onClick: openSettings }, t("openSettings"))
    );
  }
  function updateFooter(pane) {
    pane.footer ??= h("div", { class: "ss-more" });
    const { footer } = pane;
    if (pane.loadingMore) {
      footer.replaceChildren(h("div", { class: "ss-status" }, t("loadingMore")));
    } else if (pane.moreError) {
      footer.replaceChildren(
        h(
          "div",
          { class: "ss-status" },
          h("span", {}, `${t("loadMoreFailed")} ${pane.moreError}`),
          h("button", { class: "ss-link", onClick: loadMore }, t("retry"))
        )
      );
    } else {
      footer.replaceChildren();
    }
  }
  function armObserver() {
    const pane = activePane();
    if (!search.observer) {
      search.observer = new IntersectionObserver(
        (entries2) => {
          if (entries2.some((entry) => entry.isIntersecting)) loadMore();
        },
        { rootMargin: "0px 0px 400px 0px" }
      );
    }
    search.observer.disconnect();
    if (pane?.footer && pane.hasMore && !pane.moreError) search.observer.observe(pane.footer);
  }
  async function topUpMixed(id, state2, songsPane, token) {
    const reach = state2.rows.length + songsPane.results.length - state2.songsUsed;
    const failed = /* @__PURE__ */ new Set();
    for (let round = 0; round < ALL_PAGE_TOPUP_ROUNDS; round++) {
      refillQueues(state2, foundOf(id));
      const short = MIXED.filter((kind) => {
        const pane = paneOf(id, kind);
        return shownTypes().includes(kind) && !failed.has(kind) && pane.status === "done" && pane.hasMore && !pane.loadingMore && state2.queue[kind].length < mixedNeeded(kind, reach);
      });
      if (!short.length) return;
      await Promise.all(
        short.map(async (kind) => {
          const pane = paneOf(id, kind);
          pane.loadingMore = true;
          try {
            const more = await pane.session.take(config.resultLimit);
            if (token !== search.token) return;
            pane.results.push(...more);
            pane.hasMore = more.length > 0 && pane.session.hasMore;
          } catch (error) {
            failed.add(kind);
            logWarn("loading more results to mix in failed", error);
          } finally {
            if (token === search.token) {
              pane.loadingMore = false;
              updateFooter(pane);
              if (pane === activePane()) armObserver();
            }
          }
        })
      );
      if (token !== search.token) return;
    }
    refillQueues(state2, foundOf(id));
  }
  async function appendAllRows(pane, token) {
    const id = shownService();
    const state2 = pane.mix;
    if (!state2) return;
    await topUpMixed(id, state2, pane, token);
    if (token !== search.token) return;
    if (pane.mix !== state2) {
      renderSearch();
      return;
    }
    const before = state2.rows.length;
    extendAllPage(state2, pane.results, foundOf(id), !pane.hasMore);
    if (search.kind === "all" && !search.playlist && id === shownService()) {
      pane.footer.before(...state2.rows.slice(before).map(({ kind, item }) => KINDS[kind].row(item)));
    }
  }
  async function loadMore() {
    const pane = activePane();
    if (!pane) return;
    const inAll = search.kind === "all" && !search.playlist;
    const build2 = inAll ? null : rowBuilder(search.kind, Boolean(search.playlist));
    const { session: session2 } = pane;
    if (!session2 || pane.loadingMore || !pane.hasMore || pane.status !== "done") return;
    const token = search.token;
    pane.loadingMore = true;
    pane.moreError = null;
    updateFooter(pane);
    try {
      const more = await session2.take(config.resultLimit);
      if (token !== search.token) return;
      const start2 = pane.results.length;
      pane.results.push(...more);
      pane.hasMore = more.length > 0 && session2.hasMore;
      if (inAll) await appendAllRows(pane, token);
      else pane.footer.before(...more.map((row2, i) => build2(row2, start2 + i)));
    } catch (error) {
      if (token !== search.token) return;
      logError("loading more results failed", error);
      pane.moreError = error?.message || String(error);
    } finally {
      if (token === search.token) {
        pane.loadingMore = false;
        updateFooter(pane);
        if (pane === activePane()) armObserver();
      }
    }
  }
  function paneStatus(id, type, pane) {
    const label = serviceOf(id).label;
    if (pane.status === "loading") return h("div", { class: "ss-status" }, t("searching", label));
    if (pane.status === "error") {
      return h(
        "div",
        { class: "ss-status" },
        h("span", {}, `${t("failed", label)} ${pane.error || ""}`),
        h("button", { class: "ss-link", onClick: () => type.startsWith("pl:") ? loadPlaylistPane(search.playlist) : runSearch(id, type) }, t("retry")),
        h("button", { class: "ss-link", onClick: openSettings }, t("openSettings"))
      );
    }
    if (pane.status === "done" && !pane.results.length) {
      const empty = type.startsWith("pl:") ? "playlistEmpty" : KINDS[type].empty;
      return h("div", { class: "ss-status" }, t(empty, label));
    }
    return null;
  }
  function renderSearch() {
    if (!search.body) return;
    const id = shownService();
    const { kind } = search;
    search.observer?.disconnect();
    const children = [];
    if (search.playlist) {
      const { playlist } = search;
      const type = `pl:${playlist.id}`;
      const pane = paneOf(playlist.provider, type);
      children.push(playlistHeader(playlist));
      if (!config.playbackEnabled) children.push(playbackNotice());
      const status = paneStatus(playlist.provider, type, pane);
      if (status) {
        children.push(status);
      } else if (pane.status === "done") {
        updateFooter(pane);
        children.push(songsTable(pane));
      }
    } else if (kind === "all") {
      const types = shownTypes().map((type) => [type, paneOf(id, type)]);
      const related = search.related[id];
      const pending2 = types.find(([, pane]) => pane.status === "loading");
      if (pending2) {
        children.push(paneStatus(id, pending2[0], pending2[1]));
      } else if (related?.status === "loading") {
        children.push(h("div", { class: "ss-status" }, t("searching", serviceOf(id).label)));
      } else {
        for (const [type, pane] of types) {
          if (pane.status === "error") children.push(paneStatus(id, type, pane));
        }
        const found = Object.fromEntries(types.map(([type, pane]) => [type, pane.status === "done" ? pane.results : []]));
        const songsPane = paneOf(id, "songs");
        songsPane.mix ??= startAllPage(found.songs, found, related?.list ?? []);
        extendAllPage(songsPane.mix, found.songs, found, !songsPane.hasMore);
        const page = songsPane.mix;
        if (page.top?.kind === "songs" && !config.playbackEnabled) children.push(playbackNotice());
        if (page.top) children.push(KINDS[page.top.kind].topRow(page.top.item));
        children.push(...page.rows.map(({ kind: rowKind, item }) => KINDS[rowKind].row(item)));
        if (!page.top && !page.rows.length && !children.length) children.push(h("div", { class: "ss-status" }, t("noResults", serviceOf(id).label)));
        if (songsPane.status === "done" && songsPane.hasMore) {
          updateFooter(songsPane);
          children.push(songsPane.footer);
        }
      }
    } else {
      const pane = paneOf(id, kind);
      const status = paneStatus(id, kind, pane);
      if (status) {
        children.push(status);
      } else if (pane.status === "done") {
        updateFooter(pane);
        if (kind === "songs" && !config.playbackEnabled) children.push(playbackNotice());
        children.push(kind === "songs" ? songsTable(pane) : h("div", { class: "ss-artist-grid" }, ...pane.results.map(rowBuilder(kind, false)), pane.footer));
      }
    }
    search.body.classList.toggle("ss-body-wide", Boolean(search.playlist) || kind !== "all");
    search.section?.classList.toggle("ss-in-playlist", Boolean(search.playlist));
    search.body.replaceChildren(...children);
    armObserver();
  }
  function attachSection() {
    if (!search.query || !search.section) return;
    if (!search.section.isConnected) {
      const body = document.querySelector('[data-testid="search-body"]');
      const scroll = body ? null : findScrollNode();
      const host = body || scroll?.firstElementChild || scroll;
      if (!host) return;
      host.prepend(search.section);
    }
    applyTab();
  }
  function detachSection() {
    search.observer?.disconnect();
    search.host?.classList.remove("ss-native-hidden");
    search.host = null;
    search.section?.remove();
  }
  function startQuery(query) {
    search.token++;
    search.query = query;
    search.panes = {};
    search.related = {};
    search.playlist = null;
    ensureSection2();
    loadShown();
  }
  async function runSearch(id, type) {
    const { token, query } = search;
    const pane = paneOf(id, type);
    Object.assign(pane, newPane(), { status: "loading" });
    if (type !== "songs") paneOf(id, "songs").mix = null;
    if (id === shownService()) renderSearch();
    attachSection();
    try {
      const session2 = KINDS[type].supports(serviceOf(id)) ? KINDS[type].search(id, query) : NO_RESULTS;
      const results = await session2.take(type === "songs" ? Math.max(config.resultLimit, ALL_PAGE_ROWS) : config.resultLimit);
      if (token !== search.token) return;
      pane.session = session2;
      pane.results = results;
      pane.hasMore = session2.hasMore;
      pane.status = "done";
      if (type === RELATED_KIND) ensureRelated(id);
    } catch (error) {
      if (token !== search.token) return;
      logError("search failed", error);
      pane.error = error?.message || String(error);
      pane.status = "error";
    }
    if (id === shownService()) renderSearch();
    attachSection();
  }
  function onRoute2(location2) {
    const match = (location2?.pathname || "").match(/^\/search\/([^/]+)(?:\/([^/]+))?/);
    clearTimeout(search.timer);
    if (!match) {
      search.token++;
      search.query = "";
      search.rawQuery = "";
      detachSection();
      return;
    }
    search.rawQuery = match[1];
    const kind = match[2] && kindOfPath(match[2]) || "all";
    const kindChanged = kind !== search.kind;
    if (kindChanged) search.playlist = null;
    search.kind = kind;
    applyTab();
    let query = "";
    try {
      query = decodeURIComponent(match[1]).trim();
    } catch {
      query = match[1];
    }
    if (!query) {
      search.token++;
      search.query = "";
      search.rawQuery = "";
      detachSection();
      return;
    }
    if (query === search.query && shownTypes().every((type) => paneOf(shownService(), type).status !== "error")) {
      attachSection();
      if (kindChanged) loadShown();
      return;
    }
    search.timer = setTimeout(() => startQuery(query), SEARCH_DEBOUNCE_MS);
  }
  function initPage() {
    search.service = Object.keys(providers)[0];
    Spicetify.Platform.History.listen(onRoute2);
    onRoute2(Spicetify.Platform.History.location);
    new MutationObserver((mutations) => {
      if (attachScheduled || !search.query && !isTrackActive()) return;
      if (mutations.every((m) => m.target.closest?.(".ss-own"))) return;
      attachScheduled = true;
      requestAnimationFrame(() => {
        attachScheduled = false;
        attachSection();
        if (isTrackActive()) syncTakeover();
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
  var kindPath, rowBuilder, foundOf, songsTable, attachScheduled;
  var init_page = __esm({
    "src/ui/search/page.js"() {
      init_config();
      init_constants();
      init_dom();
      init_i18n();
      init_providers();
      init_spotify_ui();
      init_shared();
      init_playerbar();
      init_every();
      init_kinds();
      init_mix();
      init_playlist2();
      init_rows();
      init_state2();
      init_util();
      init_settings();
      init_log();
      kindPath = (kind) => kind === "all" ? "" : `/${KINDS[kind].path}`;
      rowBuilder = (kind, inPlaylist) => inPlaylist ? songRow : KINDS[kind].card;
      foundOf = (id) => Object.fromEntries(shownTypes().map((type) => [type, paneOf(id, type).status === "done" ? paneOf(id, type).results : []]));
      songsTable = (pane) => h("div", { class: "ss-songs" }, songsHeader(), ...pane.results.map(songRow), pane.footer);
      attachScheduled = false;
    }
  });

  // src/ui/share.js
  function sourceUrl(uri) {
    const key = keyOfLocalUri(uri);
    const parsed = key && parsePlaceholderTitle(key);
    if (!parsed) return null;
    const known2 = [...placeholderTracks.values(), ...Object.values(savedTracks)].filter((track2) => providers[track2?.provider] && placeholderTitle(track2) === key);
    const track = known2.find((entry) => entry.url) ?? known2[0] ?? { provider: parsed.provider.id, id: parsed.id };
    return parsed.provider.openUrl(track) || null;
  }
  function rewriteShareText(text) {
    const path = typeof text === "string" ? LOCAL_LINK_RE.exec(text)?.[1] : null;
    return path && sourceUrl(`spotify:local:${path.split("/").join(":")}`) || text;
  }
  function rewriteShareItem(item) {
    if (!item?.types?.includes("text/plain")) return item;
    const read = async (type) => {
      const blob = await item.getType(type);
      return type === "text/plain" ? new Blob([rewriteShareText(await blob.text())], { type }) : blob;
    };
    return new ClipboardItem(Object.fromEntries(item.types.map((type) => [type, read(type)])));
  }
  function hookClipboard(target, method, rewrite = rewriteShareText) {
    const original = target?.[method];
    if (typeof original !== "function") return;
    try {
      target[method] = function(data, ...rest) {
        return original.call(this, rewrite(data), ...rest);
      };
    } catch (error) {
      logWarn("could not hook the clipboard", method, error);
    }
  }
  function initShare() {
    hookClipboard(Spicetify.Platform?.ClipboardAPI, "copy");
    hookClipboard(navigator.clipboard, "writeText");
    hookClipboard(navigator.clipboard, "write", (items) => Array.from(items, rewriteShareItem));
    new Spicetify.ContextMenu.Item(
      t("copySourceLink"),
      ([uri]) => {
        const url = sourceUrl(uri);
        if (url) copyText(url);
        else notify(t("noSourceLink"));
      },
      (uris) => uris.length === 1 && Boolean(keyOfLocalUri(uris[0]))
    ).register();
  }
  var LOCAL_LINK_RE;
  var init_share = __esm({
    "src/ui/share.js"() {
      init_i18n();
      init_log();
      init_cleanup();
      init_tags();
      init_saved();
      init_providers();
      init_util();
      LOCAL_LINK_RE = /^https:\/\/open\.spotify\.com\/local\/([^?#]+)/;
    }
  });

  // src/ui/styles.css
  var styles_default;
  var init_styles = __esm({
    "src/ui/styles.css"() {
      styles_default = `	.ss-section { margin: 8px 0 24px; padding: 0 var(--content-spacing, 32px); box-sizing: border-box; }
	.ss-tabs { display: flex; gap: 8px; margin: 8px 0 16px; }
	.ss-tab { appearance: none; border: 0; cursor: pointer; padding: 6px 14px; border-radius: 999px; font-size: 14px; font-weight: 500; font-family: inherit; background: rgba(128, 128, 128, 0.22); color: var(--text-base, #fff); }
	.ss-tab:hover { background: rgba(128, 128, 128, 0.36); }
	.ss-tab[aria-selected="true"] { background: var(--text-base, #fff); color: var(--background-base, #121212); }
	/* While the YouTube Music tab is active, hide everything Spotify rendered next to our section */
	.ss-native-hidden > :not(.ss-section) { display: none !important; }
	.ss-section.ss-tab-spotify > .ss-body, .ss-section.ss-tab-spotify > .ss-kinds { display: none; }
	/* The page buttons sit on the results: a gap to the service tabs above, and the same centered column as the results below */
	.ss-kinds { max-width: 1152px; margin: 40px auto 12px; box-sizing: border-box; }
	.ss-kind { font-size: 14px; padding: 6px 12px; }
	.ss-status { padding: 16px 8px; color: var(--text-subdued, #a7a7a7); font-size: 14px; display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
	.ss-more { min-height: 48px; }
	.ss-row { display: grid; grid-template-columns: 48px minmax(0, 1fr) minmax(0, 0.6fr) auto 48px; gap: 12px; align-items: center; padding: 6px 8px; border-radius: 6px; }
	.ss-row:hover { background: rgba(128, 128, 128, 0.18); }
	.ss-cover-wrap { position: relative; width: 40px; height: 40px; }
	.ss-cover { width: 40px; height: 40px; border-radius: 4px; object-fit: cover; background: rgba(128, 128, 128, 0.3); }
	.ss-cover-play { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; border: 0; border-radius: 4px; background: rgba(0, 0, 0, 0.55); color: #fff; cursor: pointer; }
	.ss-row:hover .ss-cover-play { display: flex; }
	.ss-meta { min-width: 0; }
	.ss-title, .ss-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.ss-title { font-size: 15px; color: var(--text-base, #fff); }
	.ss-sub { font-size: 13px; color: var(--text-subdued, #a7a7a7); }
	.ss-actions { display: flex; gap: 4px; opacity: 0; }
	.ss-row:hover .ss-actions { opacity: 1; }
	.ss-dur { font-size: 13px; color: var(--text-subdued, #a7a7a7); text-align: right; font-variant-numeric: tabular-nums; }
	.ss-btn { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: 0; border-radius: 50%; background: transparent; color: var(--text-subdued, #a7a7a7); cursor: pointer; }
	.ss-btn:hover { color: var(--text-base, #fff); transform: scale(1.08); }
	.ss-link { border: 0; background: transparent; color: var(--text-base, #fff); text-decoration: underline; cursor: pointer; font-size: 13px; padding: 0; }
	@media (max-width: 900px) { .ss-row { grid-template-columns: 48px minmax(0, 1fr) auto 48px; } }

	/* Search results: match the look of Spotify's own search rows (centered column, 64px cover, 16px/14px text) */
	.ss-body { max-width: 1152px; margin-left: auto; margin-right: auto; box-sizing: border-box; }
	.ss-body .ss-row { grid-template-columns: 64px minmax(0, 1fr) 206px 72px; gap: 12px; padding: 8px 4px 8px 12px; border-radius: 4px; }
	.ss-body .ss-row:hover, .ss-body .ss-row:focus-within { background: rgba(255, 255, 255, 0.075); }
	.ss-body .ss-cover-wrap, .ss-body .ss-cover { width: 64px; height: 64px; }
	.ss-body .ss-cover-play { background: rgba(0, 0, 0, 0.5); }
	.ss-body .ss-row:focus-within .ss-cover-play { display: flex; }
	.ss-body .ss-row:focus-within .ss-actions { opacity: 1; }
	.ss-body .ss-title { font-size: 16px; line-height: 24px; }
	.ss-body .ss-sub, .ss-body .ss-dur { font-size: 14px; line-height: 20px; }
	.ss-body .ss-status { padding-left: 12px; padding-right: 12px; }
	/* The kind of a result (Song, Album...) as a small tag, and the right end: "..." (on hover) and "+" in fixed 32px slots */
	.ss-badge { justify-self: start; max-width: 100%; box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 4px; border-radius: 4px; background: rgba(255, 255, 255, 0.1); font-size: 12px; line-height: 16px; font-weight: 700; color: var(--text-subdued, #b3b3b3); }
	.ss-row-end { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
	.ss-btn-slot { width: 32px; height: 32px; }
	.ss-add svg { width: 16px; height: 16px; }
	@media (max-width: 900px) { .ss-body .ss-row { grid-template-columns: 64px minmax(0, 1fr) 72px; } .ss-badge { display: none; } }
	.ss-body .ss-artist-row, .ss-body .ss-playlist-row { cursor: pointer; }
	.ss-body .ss-artist-cover { border-radius: 50%; }
	.ss-body .ss-artist-row .ss-cover-play { border-radius: 50%; }
	.ss-heading { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 24px 0 8px; padding: 0 12px; }
	.ss-heading h2 { margin: 0; font-size: 24px; line-height: 32px; font-weight: 700; color: var(--text-base, #fff); }

	/* Songs page: a table like Spotify's tracklist (header, 56px rows, 40px covers, number turns into a play button) */
	.ss-body.ss-body-wide { max-width: none; }
	.ss-thead, .ss-trow { display: grid; grid-template-columns: 16px minmax(120px, 4fr) minmax(120px, 2fr) minmax(120px, 1fr); gap: 16px; align-items: center; padding: 0 16px; box-sizing: border-box; }
	.ss-thead { height: 36px; margin-bottom: 8px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); color: var(--text-subdued, #a7a7a7); font-size: 14px; }
	.ss-thead .ss-t-end svg { display: block; }
	/* Leave room for the "..." button (32px + 8px gap) so the clock sits over the length, not over the button */
	.ss-thead .ss-t-end { padding-right: 40px; }
	.ss-trow { height: 56px; border-radius: 4px; }
	.ss-t-index { position: relative; display: flex; align-items: center; justify-content: flex-end; width: 16px; font-size: 16px; font-variant-numeric: tabular-nums; color: var(--text-subdued, #a7a7a7); }
	.ss-t-play { position: absolute; right: 0; display: none; align-items: center; justify-content: center; padding: 0; border: 0; background: transparent; color: var(--text-base, #fff); cursor: pointer; }
	.ss-trow:hover .ss-t-play, .ss-trow:focus-within .ss-t-play { display: flex; }
	.ss-t-play svg { width: 14px; height: 14px; }
	.ss-trow:hover .ss-t-num, .ss-trow:focus-within .ss-t-num { visibility: hidden; }
	.ss-t-main { display: flex; align-items: center; gap: 16px; min-width: 0; }
	.ss-t-cover { width: 40px; height: 40px; flex: none; border-radius: 4px; object-fit: cover; background: rgba(128, 128, 128, 0.3); }
	.ss-songs .ss-title { font-size: 16px; line-height: 24px; }
	.ss-songs .ss-sub { font-size: 14px; line-height: 20px; }
	.ss-t-album { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; color: var(--text-subdued, #a7a7a7); }
	.ss-t-end { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
	.ss-songs .ss-dur { font-size: 14px; }
	.ss-trow:hover .ss-actions, .ss-trow:focus-within .ss-actions { opacity: 1; }
	@media (max-width: 900px) { .ss-thead, .ss-trow { grid-template-columns: 16px minmax(120px, 1fr) minmax(80px, auto); } .ss-t-album, .ss-thead > :nth-child(3) { display: none; } }

	/* Artists page: a grid of cards like Spotify's own (columns of at least 180px, 12px padding, rounded square cover, name and kind below) */
	.ss-artist-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); }
	.ss-artist-grid > .ss-more { grid-column: 1 / -1; }
	.ss-acard { position: relative; min-width: 0; box-sizing: border-box; padding: 12px; border-radius: 8px; cursor: pointer; }
	.ss-acard:hover, .ss-acard:focus-visible { background: rgba(255, 255, 255, 0.1); outline: none; }
	.ss-acard-art { position: relative; margin-bottom: 8px; }
	.ss-acard-cover { display: block; width: 100%; aspect-ratio: 1 / 1; border-radius: 8px; object-fit: cover; background: rgba(128, 128, 128, 0.3); }
	.ss-acard-play { position: absolute; right: 8px; bottom: 8px; display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; padding: 0; border: 0; border-radius: 50%; background: var(--essential-bright-accent, #1ed760); color: #000; cursor: pointer; opacity: 0; transform: translateY(8px); transition: opacity 0.2s, transform 0.2s; box-shadow: 0 8px 8px rgba(0, 0, 0, 0.3); }
	.ss-acard:hover .ss-acard-play, .ss-acard:focus-within .ss-acard-play { opacity: 1; transform: translateY(0); }
	.ss-acard:hover .ss-acard-play:hover { transform: scale(1.06); }
	.ss-acard:hover .ss-acard-play:active { transform: scale(1); filter: brightness(0.7); }
	.ss-acard-title { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; font-size: 16px; line-height: 22px; color: var(--text-base, #fff); }
	.ss-acard-sub { margin-top: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; line-height: 20px; color: var(--text-subdued, #a7a7a7); }

	/* Playlists page: the same grid of cards (the credit line may wrap, like Spotify's). An opened playlist has Spotify's own
		page layout: the top tinted with the cover's colour (232px cover, large bold title), then the play bar, then the tracks */
	.ss-acard-by { white-space: normal; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow-wrap: anywhere; }
	.ss-section.ss-in-playlist > .ss-kinds { display: none; }
	.ss-pl-top { --ss-pad: var(--content-spacing, 32px); position: relative; margin: 0 calc(-1 * var(--ss-pad)) 16px; padding: 56px var(--ss-pad) 0; background: linear-gradient(180deg, var(--ss-tint, #535353) 0, var(--ss-tint-dark, #1c1c1c) 100%); }
	.ss-pl-back { position: absolute; top: 16px; left: var(--ss-pad); display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: rgba(0, 0, 0, 0.4); color: var(--text-base, #fff); cursor: pointer; }
	.ss-pl-back:hover, .ss-pl-back:focus-visible { background: rgba(0, 0, 0, 0.6); outline: none; }
	.ss-pl-hero { display: flex; gap: 24px; align-items: flex-end; }
	.ss-pl-cover { width: 232px; height: 232px; flex: none; border-radius: 4px; object-fit: cover; background: rgba(128, 128, 128, 0.3); box-shadow: 0 4px 60px rgba(0, 0, 0, 0.5); }
	.ss-pl-info { min-width: 0; display: flex; flex-direction: column; gap: 8px; }
	.ss-pl-kind { font-size: 14px; line-height: 20px; font-weight: 700; color: var(--text-base, #fff); }
	.ss-pl-title { font-weight: 900; line-height: 1.1; letter-spacing: -0.04em; color: var(--text-base, #fff); overflow: hidden; overflow-wrap: anywhere; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; }
	.ss-pl-meta { font-size: 14px; line-height: 20px; color: var(--text-base, #fff); }
	.ss-pl-meta strong { font-weight: 700; }
	.ss-pl-bar { display: flex; align-items: center; gap: 24px; padding: 24px 0; }
	.ss-pl-play { display: flex; align-items: center; justify-content: center; width: 56px; height: 56px; padding: 0; border: 0; border-radius: 50%; background: var(--essential-bright-accent, #1ed760); color: #000; cursor: pointer; }
	.ss-pl-play svg { width: 24px; height: 24px; }
	.ss-pl-play:hover { transform: scale(1.04); }
	.ss-pl-play:active { transform: scale(1); filter: brightness(0.7); }
	.ss-pl-icon { display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; background: transparent; color: var(--text-subdued, #a7a7a7); cursor: pointer; }
	.ss-pl-icon svg { width: 28px; height: 28px; }
	.ss-pl-icon:hover, .ss-pl-icon:focus-visible { color: var(--text-base, #fff); transform: scale(1.04); outline: none; }
	@media (max-width: 900px) { .ss-pl-cover { width: 128px; height: 128px; } }

	/* Top result: highlighted card like Spotify's own "top result" (72px cover, 24px bold title, green play button) */
	.ss-top { display: grid; grid-template-columns: 72px minmax(0, 1fr); grid-auto-flow: column; grid-auto-columns: auto; gap: 16px; align-items: center; margin: 0 0 24px; padding: 16px; border-radius: 8px; background: rgba(255, 255, 255, 0.1); }
	.ss-top:hover, .ss-top:focus-within { background: rgba(255, 255, 255, 0.2); }
	.ss-top-cover { width: 72px; height: 72px; border-radius: 4px; object-fit: cover; background: rgba(128, 128, 128, 0.3); }
	.ss-top-artist, .ss-top-playlist { cursor: pointer; }
	.ss-top-artist .ss-top-cover { border-radius: 50%; }
	.ss-top-title { font-size: 24px; line-height: 32px; font-weight: 700; color: var(--text-base, #fff); }
	.ss-top-sub { font-size: 14px; line-height: 20px; color: var(--text-subdued, #a7a7a7); }
	.ss-top-title, .ss-top-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.ss-top:hover .ss-actions, .ss-top:focus-within .ss-actions { opacity: 1; }
	.ss-top-play { display: inline-flex; align-items: center; justify-content: center; width: 48px; height: 48px; border: 0; border-radius: 50%; background: var(--essential-bright-accent, #1ed760); color: #000; cursor: pointer; }
	.ss-top-play:hover { transform: scale(1.06); }
	.ss-top-play:active { transform: scale(1); filter: brightness(0.7); }

	.ss-picker { position: fixed; z-index: 10000; width: 280px; max-height: 320px; display: flex; flex-direction: column; border-radius: 8px; background: var(--background-elevated-base, #282828); color: var(--text-base, #fff); box-shadow: 0 16px 24px rgba(0, 0, 0, 0.45); overflow: hidden; font-size: 14px; }
	.ss-picker-head { padding: 10px 12px 6px; font-weight: 700; }
	.ss-picker-list { overflow-y: auto; padding: 4px; }
	.ss-picker-item { display: block; width: 100%; text-align: left; border: 0; background: transparent; color: inherit; padding: 8px 10px; border-radius: 4px; cursor: pointer; font: inherit; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.ss-picker-item:hover, .ss-picker-item:focus-visible { background: rgba(255, 255, 255, 0.1); outline: none; }
	.ss-picker-note { padding: 8px 10px; color: var(--text-subdued, #a7a7a7); }
	.ss-actions.ss-menu-open { opacity: 1; }
	.ss-picker.ss-menu { width: 260px; padding: 4px; }
	.ss-menu-item { display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 12px; border: 0; border-radius: 4px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
	.ss-menu-item:hover, .ss-menu-item:focus-visible { background: rgba(255, 255, 255, 0.1); outline: none; }
	.ss-menu-icon { display: inline-flex; flex: none; color: var(--text-subdued, #a7a7a7); }
	.ss-menu-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }


	.ss-own { display: none; }
	.ss-takeover [data-ss-host] > :not(.ss-own) { display: none !important; }
	.ss-takeover .ss-np { display: flex; align-items: center; gap: 12px; min-width: 0; grid-column: 1 / -1; width: 100%; }
	.ss-np-cover { width: 56px; height: 56px; flex: none; border-radius: 4px; object-fit: cover; background: rgba(128, 128, 128, 0.3); }
	.ss-np-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.ss-np-title { padding: 0; border: 0; background: transparent; color: var(--text-base, #fff); font: inherit; font-size: 14px; text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
	.ss-np-title:hover { text-decoration: underline; }
	.ss-np-add { flex: none; }
	.ss-np-sub { font-size: 12px; color: var(--text-subdued, #a7a7a7); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	/* Gap under the modal title; the Spotify modal adds its own bottom padding, so cancel part of it */
	.ss-settings { padding-top: 16px; margin-bottom: -8px; }
	.ss-settings label { display: block; margin: 12px 0 4px; font-size: 13px; color: var(--text-subdued, #a7a7a7); }
	.ss-settings textarea, .ss-settings input[type="text"], .ss-settings input[type="password"] { width: 100%; box-sizing: border-box; padding: 8px; border-radius: 6px; border: 1px solid rgba(128, 128, 128, 0.5); background: rgba(128, 128, 128, 0.15); color: var(--text-base, #fff); font-family: monospace; font-size: 12px; }
	.ss-settings .ss-buttons { display: flex; gap: 8px; margin-top: 14px; flex-wrap: wrap; }
	.ss-settings button.ss-primary { padding: 8px 16px; border: 0; border-radius: 500px; background: var(--essential-bright-accent, #1ed760); color: #000; font-weight: 700; cursor: pointer; }
	.ss-settings button.ss-secondary { padding: 8px 16px; border: 1px solid rgba(128, 128, 128, 0.6); border-radius: 500px; background: transparent; color: var(--text-base, #fff); cursor: pointer; }
	.ss-settings button.ss-secondary.ss-accent { border-color: var(--essential-bright-accent, #1ed760); background: var(--essential-bright-accent, #1ed760); color: #000; font-weight: 700; }
	.ss-settings button:disabled { opacity: 0.5; cursor: default; }
	.ss-settings pre { margin: 12px 0 0; padding: 10px; max-height: 220px; overflow: auto; border-radius: 6px; background: rgba(0, 0, 0, 0.35); font-size: 11px; white-space: pre-wrap; }
	.ss-settings small { display: block; margin-top: 10px; text-align: right; color: var(--text-subdued, #a7a7a7); }
	.ss-settings label.ss-toggle { display: flex; align-items: center; gap: 12px; margin: 0; font-size: 15px; font-weight: 600; color: var(--text-base, #fff); cursor: pointer; }
	.ss-import-select { max-width: 100%; width: 100%; padding: 6px; border-radius: 6px; border: 1px solid rgba(128, 128, 128, 0.5); background: var(--background-elevated-base, #282828); color: var(--text-base, #fff); }
	.ss-import-list { max-height: 45vh; overflow-y: auto; margin-top: 8px; }
	.ss-import-row { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 10px; align-items: start; padding: 8px 0; font-size: 13px; }
	.ss-import-row em { color: var(--text-subdued, #a7a7a7); }
	.ss-switch { position: relative; width: 40px; height: 22px; flex: none; }
	.ss-switch input { position: absolute; inset: 0; z-index: 1; margin: 0; opacity: 0; cursor: pointer; }
	.ss-switch span { position: absolute; inset: 0; border-radius: 22px; background: rgba(128, 128, 128, 0.6); transition: background 0.15s; }
	.ss-switch span::after { content: ""; position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; transition: transform 0.15s; }
	.ss-switch input:checked + span { background: var(--essential-bright-accent, #1ed760); }
	.ss-switch input:checked + span::after { transform: translateX(18px); }
	.ss-switch.ss-checking input { cursor: progress; }
	.ss-switch.ss-checking span::after { left: 11px; box-sizing: border-box; background: transparent; border: 2px solid #fff; border-top-color: transparent; animation: ss-spin 0.8s linear infinite; }
	/* Both keyframes needed: with only \`to\`, the implicit \`from\` is the knob's underlying transform
	   (translateX(18px) while checked), which does not interpolate as a rotation and makes the spinner slide. */
	@keyframes ss-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
	.ss-settings .ss-desc { margin: 6px 0 0; font-size: 12px; color: var(--text-subdued, #a7a7a7); }
	/* A link inside a description (the ListenBrainz settings page): it keeps the size of the text around it */
	.ss-settings .ss-desc .ss-link { font-size: inherit; }
	/* Settings that depend on the switch above them; the line starts under the middle of that switch */
	.ss-settings .ss-children { margin: 0 0 0 19px; padding-left: 20px; border-left: 2px solid rgba(128, 128, 128, 0.35); }
	.ss-settings .ss-guide { margin-top: 12px; padding: 12px 14px; border-radius: 8px; background: rgba(128, 128, 128, 0.12); font-size: 13px; }
	.ss-settings .ss-guide ol { margin: 8px 0 0; padding-left: 20px; }
	.ss-settings .ss-guide li { margin: 8px 0; }
	.ss-settings .ss-guide pre.ss-cmd { margin: 4px 0 0; max-height: none; cursor: pointer; user-select: all; }
	.ss-settings .ss-guide-status { margin-top: 10px; font-size: 13px; }

	/* Recommendations on Spotify's home page. The cards are the artist cards of the search page. */
	/* The card width follows Spotify's own shelves: --content-max-width divided by --regular-shelf-max-count, the
	   number of cards a shelf fits. Spotify sets the latter on its home content and adjusts it to the window width
	   (9, 10 or 11), and the shelf inherits it from there. The fallbacks are today's values, for the page of all
	   picks, which sits outside that container. */
	/* min-width: 0 keeps the wide row from stretching the page: a flex or grid item is as wide as its content otherwise */
	.ss-home { --ss-card-width: calc(var(--content-max-width, 1955px) / var(--regular-shelf-max-count, 10)); margin: 0 0 24px; box-sizing: border-box; min-width: 0; max-width: 100%; }
	.ss-home-body { min-width: 0; }
	.ss-home-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; margin: 0 0 4px; padding: 0 12px; }
	/* The heading of the shelf lines up with Spotify's, whose covers sit at the content edge (see scrollableRow) */
	.ss-home:not(.ss-home-page) > .ss-home-head { padding: 0 8px 0 0; }
	.ss-home-title { margin: 0; font-size: 24px; font-weight: 700; line-height: 32px; color: var(--text-base, #fff); }
	.ss-home-link { padding: 0; border: 0; background: none; font-size: 14px; font-weight: 700; color: var(--text-subdued, #a7a7a7); cursor: pointer; }
	.ss-home-link:hover, .ss-home-link:focus-visible { color: var(--text-base, #fff); text-decoration: underline; outline: none; }
	.ss-home-actions { display: flex; gap: 16px; }
	.ss-home-actions [hidden] { display: none; }
	/* The shelf: one row of cards that scrolls sideways when it is too narrow for all of them */
	.ss-home-row { min-width: 0; display: grid; grid-auto-flow: column; grid-auto-columns: var(--ss-card-width); overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; }
	.ss-home-row::-webkit-scrollbar { display: none; }
	/* An edge with more cards beyond it is dimmed like on Spotify's own shelves, which lay a 120px gradient of the
	   background at 70% opacity over it. A mask that keeps 30% looks the same and also follows themes and tinted
	   backgrounds. The mask is on the row only, so the arrows stay solid */
	.ss-home-row.ss-home-fade-left, .ss-home-row.ss-home-fade-right { -webkit-mask-image: linear-gradient(to right, rgba(0, 0, 0, 0.3), #000 var(--ss-fade-left, 0px), #000 calc(100% - var(--ss-fade-right, 0px)), rgba(0, 0, 0, 0.3)); mask-image: linear-gradient(to right, rgba(0, 0, 0, 0.3), #000 var(--ss-fade-left, 0px), #000 calc(100% - var(--ss-fade-right, 0px)), rgba(0, 0, 0, 0.3)); }
	.ss-home-row.ss-home-fade-left { --ss-fade-left: 120px; }
	.ss-home-row.ss-home-fade-right { --ss-fade-right: 120px; }
	/* The scroll arrows at the edges of the shelf, like on Spotify's own shelves. They fade in while the shelf is
	   hovered (or an arrow has keyboard focus), and each only shows while there is more to see in its direction */
	.ss-home-shelf { position: relative; min-width: 0; }
	.ss-home-arrow { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%; background: #242424; color: var(--text-base, #fff); cursor: pointer; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3); opacity: 0; pointer-events: none; transition: opacity 0.15s; }
	.ss-home-shelf:hover .ss-home-arrow, .ss-home-arrow:focus-visible { opacity: 1; pointer-events: auto; }
	.ss-home-arrow:hover { background: #2a2a2a; }
	.ss-home-arrow[hidden] { display: none; }
	.ss-home-arrow svg { width: 16px; height: 16px; }
	.ss-home-arrow-left { left: 0; }
	.ss-home-arrow-right { right: 0; }
	/* The page of all picks */
	.ss-home-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--ss-card-width), 1fr)); }
	.ss-home-page { margin: 0; padding: 16px var(--content-spacing, 32px) 24px; }
	.ss-home-page-host > :not(.ss-home-page) { display: none !important; }
	.ss-home-head > .ss-home-title { flex: 1; }
	.ss-home-back { display: flex; align-items: center; justify-content: center; align-self: center; width: 32px; height: 32px; margin-right: 8px; padding: 0; border: 0; border-radius: 50%; background: rgba(0, 0, 0, 0.4); color: var(--text-base, #fff); cursor: pointer; }
	.ss-home-back:hover { background: rgba(255, 255, 255, 0.1); }
	.ss-home-note { padding: 12px; font-size: 14px; color: var(--text-subdued, #a7a7a7); }
	.ss-home-note .ss-home-link { margin-left: 12px; }

	/* Lyrics view: an overlay over Spotify's main view; its colour comes from the cover (--ss-lyrics-accent) */
	.ss-lyrics { position: fixed; z-index: 100; display: flex; flex-direction: column; box-sizing: border-box; overflow: hidden; border-radius: 8px; color: #fff; background: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.8)), var(--ss-lyrics-accent, #535353); }
	.ss-lyrics[hidden] { display: none; }
	.ss-lyrics-head { display: flex; align-items: center; gap: 12px; padding: 16px 24px 0; }
	.ss-lyrics-meta { flex: 1; min-width: 0; }
	.ss-lyrics-title, .ss-lyrics-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.ss-lyrics-title { font-size: 16px; font-weight: 700; line-height: 24px; }
	.ss-lyrics-sub { font-size: 14px; line-height: 20px; color: rgba(255, 255, 255, 0.7); }
	.ss-lyrics-close { color: rgba(255, 255, 255, 0.7); }
	.ss-lyrics-body { position: relative; flex: 1; overflow-y: auto; padding: 24px 32px 40vh; scrollbar-width: none; }
	.ss-lyrics-body::-webkit-scrollbar { display: none; }
	.ss-lyrics-lines { max-width: 900px; margin: 0 auto; }
	.ss-lyric { margin: 0; padding: 8px 0; font-size: clamp(22px, 2.4vw, 34px); font-weight: 700; line-height: 1.3; color: rgba(255, 255, 255, 0.4); cursor: pointer; transition: color 0.25s; }
	.ss-lyric:hover { color: rgba(255, 255, 255, 0.8); }
	.ss-lyric-past { color: rgba(255, 255, 255, 0.65); }
	.ss-lyric.ss-lyric-active { color: #fff; }
	.ss-word { white-space: pre-wrap; transition: color 0.15s; }
	.ss-lyric-active .ss-word { color: rgba(255, 255, 255, 0.4); }
	.ss-lyric-active .ss-word.ss-word-on { color: #fff; }
	.ss-lyric-gap { font-size: clamp(18px, 1.8vw, 26px); }
	.ss-lyric.ss-lyric-plain { padding: 2px 0; font-size: 20px; font-weight: 500; color: rgba(255, 255, 255, 0.92); cursor: default; }
	.ss-lyric-space { height: 20px; margin: 0; }
	.ss-lyrics-status { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 24px 0; font-size: 18px; font-weight: 600; color: rgba(255, 255, 255, 0.8); }
	.ss-lyrics-foot { padding: 8px 24px 12px; font-size: 12px; color: rgba(255, 255, 255, 0.6); }
	.ss-lyrics-source { color: inherit; font-size: 12px; }
	.ss-lyrics-source:hover { color: #fff; }
	.ss-lyrics-btn[hidden] { display: none; }
	.ss-lyrics-btn { display: inline-flex; align-items: center; justify-content: center; }
	.ss-lyrics-btn svg { width: 16px; height: 16px; }
	.ss-lyrics-btn-on { color: var(--essential-bright-accent, #1ed760); }
	.ss-lyrics-btn.ss-lyrics-btn-off { opacity: 0.35; }
	.ss-lyrics-btn.ss-lyrics-btn-none { cursor: default; }
	.ss-lyrics-btn.ss-lyrics-fab { position: fixed; right: 16px; bottom: 96px; z-index: 99; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 50%; background: rgba(40, 40, 40, 0.9); color: var(--text-base, #fff); cursor: pointer; }

	/* Lyrics card: in the Now Playing panel, where Spotify's own lyrics card is; its colour comes from the cover too */
	.ss-comments { display: flex; flex-direction: column; box-sizing: border-box; margin: 0 0 16px; padding: 16px; gap: 12px; border-radius: 8px; flex-shrink: 0; background: var(--background-elevated-base, #1f1f1f); color: var(--text-base, #fff); }
	.ss-comments-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
	.ss-comments-title { font-size: 16px; font-weight: 700; }
	.ss-comments-body { position: relative; max-height: min(480px, 55vh); overflow-y: auto; padding-right: 4px; }
	.ss-comments-body[hidden] { display: none; }
	.ss-comment { display: grid; grid-template-columns: 32px minmax(0, 1fr); gap: 12px; padding: 12px 0; border-top: 1px solid rgba(127, 127, 127, 0.2); }
	.ss-comment:first-child { border-top: 0; padding-top: 0; }
	.ss-comment-avatar { position: relative; display: grid; place-items: center; width: 32px; height: 32px; overflow: hidden; border-radius: 50%; background: rgba(127, 127, 127, 0.3); font-size: 14px; font-weight: 700; }
	.ss-comment-avatar img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.ss-comment-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 4px; }
	.ss-comment-author { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 700; color: var(--text-subdued, #b3b3b3); }
	.ss-comment-text { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5; overflow: hidden; font-size: 14px; line-height: 1.6; overflow-wrap: anywhere; white-space: pre-wrap; cursor: pointer; }
	.ss-comment-text.ss-comment-expanded { display: block; }
	.ss-comment-meta { margin-top: 4px; font-size: 12px; color: var(--text-subdued, #b3b3b3); }
	.ss-comment-time { flex-shrink: 0; padding: 0; border: 0; background: none; cursor: pointer; font-size: 12px; font-variant-numeric: tabular-nums; color: var(--text-bright-accent, #1ed760); }
	.ss-comment-compact { grid-template-columns: 40px minmax(0, 1fr); align-items: baseline; gap: 8px; padding: 4px 8px; border: 0; border-radius: 4px; }
	.ss-comment-compact:first-child { padding-top: 4px; }
	.ss-comment-compact .ss-comment-time { text-align: right; }
	.ss-comment-active { background: rgba(127, 127, 127, 0.25); font-weight: 700; }
	.ss-comments-status { display: flex; flex-wrap: wrap; gap: 12px; font-size: 14px; color: var(--text-subdued, #b3b3b3); }
	.ss-video { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; margin: 0 0 16px; }
	.ss-video[hidden] { display: none; }
	[data-testid="cover-art-slot"]:has(> .ss-video-el) { position: relative; }
	.ss-video-el { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; object-fit: contain; border-radius: 8px; background: #000; cursor: pointer; opacity: 0; pointer-events: none; transition: opacity 0.25s; }
	.ss-video-el.ss-video-ready { opacity: 1; pointer-events: auto; }
	/* Spicy Lyrics fades, dims and lifts every video in the side panel ("aside video"), which let the cover show through. */
	.ss-video-el, .ss-video-el:hover { margin: 0 !important; filter: none !important; -webkit-mask-image: none !important; mask-image: none !important; }
	.ss-video-status { font-size: 14px; color: var(--spice-subtext); }
	/* Spicy Lyrics sees a Synthesis track as a local file and says it has no lyrics: hide its card in the side panel then.
	   Not while the card is expanded, where it is all that the panel shows. */
	body.ss-track-active:not(.SpicyLyrics_NPVCardExpanded) #SpicyLyricsNPVCard:has(.LyricsNotice[data-notice="local-track"]) { display: none; }
	.ss-card { display: flex; flex-direction: column; box-sizing: border-box; max-height: 340px; margin: 0 0 16px; padding: 16px; gap: 12px; border-radius: 8px; overflow: hidden; color: #fff; background: linear-gradient(rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.55)), var(--ss-lyrics-accent, #535353); }
	.ss-card-head { display: flex; align-items: center; gap: 8px; min-height: 24px; }
	.ss-card-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 16px; font-weight: 700; }
	.ss-card-expand { color: rgba(255, 255, 255, 0.8); }
	.ss-card-expand:hover { color: #fff; }
	.ss-card-body { position: relative; flex: 1; min-height: 0; overflow-y: auto; padding: 8px 0 120px; scrollbar-width: none; }
	.ss-card-body::-webkit-scrollbar { display: none; }
	.ss-card-line { margin: 0; padding: 6px 0; font-size: 20px; font-weight: 700; line-height: 1.3; color: rgba(255, 255, 255, 0.4); cursor: pointer; transition: color 0.25s; }
	.ss-card-line:hover { color: rgba(255, 255, 255, 0.8); }
	.ss-card-past { color: rgba(255, 255, 255, 0.65); }
	.ss-card-line.ss-card-active { color: #fff; }
	.ss-card-active .ss-word { color: rgba(255, 255, 255, 0.4); }
	.ss-card-active .ss-word.ss-word-on { color: #fff; }
	.ss-card-gap { font-size: 16px; }
	.ss-card-line.ss-card-plain { padding: 2px 0; font-size: 15px; font-weight: 500; color: rgba(255, 255, 255, 0.92); cursor: default; }
	.ss-card-space { height: 16px; margin: 0; }
	.ss-card-status { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 8px 0; font-size: 14px; font-weight: 600; color: rgba(255, 255, 255, 0.8); }
	.ss-card-foot { font-size: 12px; color: rgba(255, 255, 255, 0.7); }
	.ss-card-foot:empty { display: none; }
`;
    }
  });

  // src/ui/styles.js
  function initStyles() {
    document.head.append(h("style", { id: "synthesis-spicetify-style" }, styles_default));
  }
  var init_styles2 = __esm({
    "src/ui/styles.js"() {
      init_dom();
      init_styles();
    }
  });

  // src/app.js
  var app_exports = {};
  __export(app_exports, {
    start: () => start
  });
  function run(name, fn) {
    try {
      const result = fn();
      if (result && typeof result.catch === "function") {
        result.catch((error) => logError(`${name} failed`, error));
      }
    } catch (error) {
      logError(`${name} failed to start`, error);
    }
  }
  function start() {
    run("error log", initErrorLog);
    run("settings menu", () => new Spicetify.Menu.Item(t("menu"), false, () => openSettings()).register());
    run("media session", initMediaSession);
    run("playback control", initControl);
    run("equalizer", initEqualizer);
    run("sync", initSync);
    run("recommend", initRecommend);
    run("events", initEvents);
    run("lyrics", initLyrics);
    run("video", initVideo);
    run("scrobbler", initScrobbler);
    run("playlist", initPlaylist);
    run("watch", initWatch);
    run("display rewrite", initRewrite);
    run("styles", initStyles);
    run("search page", initPage);
    run("home", initHome);
    run("share menu", initShare);
    (window.requestIdleCallback || ((fn) => setTimeout(fn, 4e3)))(() => {
      for (const provider of Object.values(providers)) {
        Promise.resolve().then(() => provider.warmUp?.()).catch((error) => logWarn(`${provider.label} warm-up failed`, error));
      }
    });
    run(
      "install check",
      () => runInstallCheck({
        probe: probePublicPlayback,
        onEnabled: () => {
          resetNetwork();
          renderSearch();
          syncHome();
          notify(t("playbackOnPublicToast"));
        }
      })
    );
    run("restore last track", restoreLastTrack);
    setTimeout(() => {
      if (!config.autoCleanup || !config.playbackEnabled || !config.placeholderFolder) return;
      run("placeholder cleanup", () => cleanupPlaceholders().then((result) => reportCleanup(result, false)));
    }, 3e4);
    window.SynthesisSpicetify = { version: VERSION, state, get config() {
      return config;
    }, providers, runDiagnostics, restoreLastTrack };
    logInfo(`${VERSION} loaded`);
  }
  var init_app = __esm({
    "src/app.js"() {
      init_config();
      init_constants();
      init_rewrite();
      init_playlist();
      init_install_check();
      init_watch();
      init_control();
      init_equalizer();
      init_view();
      init_card3();
      init_events();
      init_media_session();
      init_recommend();
      init_sync();
      init_home();
      init_page();
      init_share();
      init_styles2();
      init_diagnostics();
      init_restore();
      init_i18n();
      init_cleanup();
      init_state();
      init_providers();
      init_probe();
      init_scrobbler();
      init_settings();
      init_util();
      init_log();
    }
  });

  // src/boot.js
  init_util();
  init_log();
  async function waitForSpicetify() {
    for (let i = 0; i < 150; i++) {
      if (window.Spicetify?.Player?.addEventListener && Spicetify.Platform?.History && Spicetify.Menu && Spicetify.PopupModal && Spicetify.showNotification) {
        break;
      }
      await sleep(200);
    }
    if (!window.Spicetify?.Platform?.History) {
      logError("Spicetify did not become ready, aborting.");
      return false;
    }
    return true;
  }

  // src/main.js
  init_log();
  (async function SynthesisSpicetify() {
    if (window.SynthesisSpicetify || window.__synthesisSpicetifyBooting) {
      console.warn("[Synthesis Spicetify] Already loaded, skipping this copy.");
      return;
    }
    window.__synthesisSpicetifyBooting = true;
    try {
      if (!await waitForSpicetify()) return;
      const { start: start2 } = await Promise.resolve().then(() => (init_app(), app_exports));
      start2();
    } catch (error) {
      logError("Failed to start", error);
    }
  })();
})();
