# トラブルシューティング

[README に戻る](../../README.ja.md)

まず設定の**接続テスト**を実行すると、どのステップで失敗しているかが分かります。

| メッセージ | 考えられる原因と対処 |
| --- | --- |
| エラーは出ないが、音が鳴らず、シークバーが進まず、再生 / 一時停止も効かない(手動でシークしたときだけ音が出る) | Linux で Spotify がローカルファイルをデコードできていません。FFmpeg 4.4(Arch なら `ffmpeg4.4`)を入れて、Spotify を再起動してください。 |
| `LOGIN_REQUIRED: Sign in to confirm you're not a bot` | Wisp プロキシの IP が弾かれています。再生機能をオンにして、ローカル Wisp サーバーを用意してください。 |
| `No usable Wisp server` | 再生機能がオンならローカルサーバーを起動してください。オフなら、ネットワークと公開 Wisp の URL を確認してください。 |
| libcurl のステップが最初で失敗する | Spotify の CSP が WASM や jsDelivr からの import をブロックしている可能性があります。 |
| プレイヤーのステップで `EvalError` / CSP エラー | 一部のストリーム URL の復号に必要な `eval` を Spotify がブロックしています。`visionos` だけを使ってください。 |
| ローカル Wisp で `player request failed: HTTP 400/403` または `LOGIN_REQUIRED` | クライアント定義が古くなっています。[クライアント定義の更新](#クライアント定義の更新)を参照してください。 |

**ローカル Wisp のログ:** Linux は `journalctl --user -u synthesis-spicetify-wisp.service`。macOS は wisp-js ディレクトリの隣の `wisp.log`。Windows にはログファイルがありません(詳細は[ローカル Wisp ランチャー](playback.md#ローカル-wisp-ランチャー)を参照)。

## クライアント定義の更新

YouTube 側の受け付ける内容が変わると、ローカル Wisp でもプレイヤーリクエストが `HTTP 400/403` や `LOGIN_REQUIRED` で失敗するようになります。`src/providers/youtube/audio.js` の `CLIENT_DEFS` を、yt-dlp の `INNERTUBE_CLIENTS` (`yt_dlp/extractor/youtube/_base.py`) に合わせて更新してください。
