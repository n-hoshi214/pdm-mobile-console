# PDM Mobile Console

<img src="docs/pmc-logo.svg" alt="PMC diamond logo" width="72">

[English](#pdm-mobile-console) | [日本語](#日本語)

A compact, mobile-first companion web UI for **Proxmox Datacenter Manager (PDM)**. It puts the resource selector, navigation and VM/LXC actions at the bottom of a phone screen, and retains a desktop administration layout.

## Screenshots

English mobile interface captured in demo mode. All displayed nodes, guests and task data are synthetic.

### Mobile (one-handed layout)

<img src="docs/screenshots/mobile.png" alt="Mobile dashboard with bottom navigation and action controls" width="320">

## Features
- PDM resource overview, PVE nodes only in Hosts, VM/LXC, storage, separate PBS servers and datastores, and task history (shared PVE storage counted once per remote; per-node registrations retained for status and actions)
- 10-second automatic status refresh in monitoring views while visible; paused during editing, detail dialogs, native console and advanced actions. Data freshness follows PDM's collection/cache interval.
- Guest status, power operations, supported configuration changes, migration and snapshots
- Bottom navigation and action sheets for one-handed use, light/dark themes
- Native PDM consoles: PVE/PBS host shells, LXC terminals, VM noVNC and VM serial consoles
- English and Japanese interface; browser language is detected initially and the chosen language is saved locally
- Categorized API management: bulk guest actions and cross-remote migration, host power, PBS backup metadata, task logs, package updates, Ceph and SDN status, access/permission audit, PDM system status and views
- Existing PDM authentication, user-specific permissions and one-time server-side confirmation bound to the exact operation and parameters
- Full official PDM administration workspace inside PMC for functions not directly exposed by the companion UI

This is an independent companion, not an official Proxmox product. Open **Official PDM workspace** from Actions or Advanced actions for credential-sensitive functions such as user/ACL changes, passwords, remote registration, API tokens, certificate private-key upload, network configuration and other operations not directly exposed. That isolated iframe uses the official PDM UI and its own session; the companion does not forward credentials or implement a general-purpose HTTP proxy. Some native features may require opening the official interface in a separate tab, particularly browser authentication flows. It has been developed against PDM 1.2.1; compatibility with other versions requires validation.

## Language

Choose **English** or **日本語** from the Actions menu at the bottom on mobile, or the language selector in the desktop header. The choice is retained on this device. PDM-provided API descriptions and raw response data are displayed as provided.

## Native consoles (PMC)

The console opens the official PDM viewer inside a full-screen dialog, with an optional separate-tab view. It does not run arbitrary commands itself, proxy a raw shell API, or store SSH keys. PDM's own authentication and `Sys.Console` checks remain in effect. The native PDM UI requires its own sign-in. Tap **Sign in to PDM here** in the terminal dialog, authenticate in the embedded official PDM page, then tap **Return to terminal**. PMC does not read the embedded login form, passwords or native PDM cookies. A QEMU serial console requires a configured serial port; noVNC provides the graphical console.

Set `PDM_UI_URL` to a trusted HTTPS native PDM endpoint, preferably a separate same-site origin accessible only on your private management network. Configure a trusted reverse proxy that supports WebSockets and verifies the PDM upstream certificate. If you embed the viewer, keep the native viewer's frame policy restricted to the PMC origin. No credential is passed in the viewer URL. The application restricts iframe sources to the configured native PDM origin. The demo shows simulated console targets without opening any connection.

## Local development (no live PDM)

Python 3.11+ and Node.js for JS syntax checks. Runtime uses Python standard library and plain HTML/CSS/JS.

```sh
python3 demo.py --bind 127.0.0.1 --port 8080
# open http://127.0.0.1:8080
python3 -m unittest discover -s tests -v
node --check app.js
# Optional offline Chromium/Chrome mobile layout regression:
python3 tests/check_responsive.py
```

The demo intentionally uses synthetic data. It never contacts a PDM server. Do not enter real credentials into the demo. To exercise additional supported operations in the demo, supply PDM's installed API viewer data as a local, untracked file:

```sh
PDM_SCHEMA_FILE=/path/to/apidoc.js python3 demo.py
```

The small test fixture is synthetic. The production operation metadata is loaded at runtime from the installed official PDM API viewer, not from a bundled copy.

## Production layout

Browser -> trusted private HTTPS reverse proxy -> loopback HTTP console -> certificate-validated HTTPS to PDM API.

1. Install Python and ensure the PDM API viewer file (from the installed PDM docs package) is accessible. For remote deployment, obtain the API viewer from the exact PDM version and store outside Git.
2. Copy `deploy/console.env.example` to `/etc/pdm-mobile-console/console.env`, set the public-facing HTTPS origin, PDM DNS/port, trusted CA or pinned self-signed PDM public certificate, and optional native PDM UI URL. Verify certificates and hostnames against the PDM host. Never turn off TLS validation.
3. Place the tested Git release in a versioned directory, link `/opt/pdm-mobile-console/current` to the chosen release, adapt `deploy/pdm-mobile-console.service`, and start it with systemd. Keep the previous release for rollback.
4. Configure your trusted, private HTTPS reverse proxy to forward to the loopback listener (default 19080). Do not publish the management interface to the Internet. Use network/VPN access controls and PDM least-privilege accounts.
5. Verify health, login, actual resource listing, and unauthorized request rejection. Test mutations on a disposable guest only. Roll back by restoring the previous release symlink and restarting just this console service.

No PDM password, certificate private key, personal hostname, API token, or backup content belongs in Git. Login sessions are memory-only; PDM still enforces authorization. Two-factor authentication challenges currently require the official PDM UI. This early project requires security review before wider production use.

## License
MIT. See [LICENSE](LICENSE).

---

## 日本語

**PDM Mobile Console（PMC）** は、Proxmox Datacenter Manager（PDM）をスマートフォンから操作しやすくするための軽量な補助 Web 管理画面です。操作対象の選択、ナビゲーション、VM / LXC の操作ボタンをスマートフォンの画面下部に配置し、片手での操作に適した設計としています。PC ではデスクトップ向けの管理画面を使用できます。

### スクリーンショット

上部のスクリーンショットは、デモモードで撮影した英語版のモバイル画面です。表示されているノード、ゲスト、タスクはすべて模擬データです。

### 主な機能

- PDM のリソース概要、PVE ノードのみのホスト一覧、VM / LXC、ストレージ、独立した PBS サーバー・データストア一覧、タスク履歴の表示（共有 PVE ストレージはリモートごとに1件として集計し、ノードごとの登録は状態確認・操作用に保持）
- 監視画面を表示している間は 10 秒ごとに自動更新。入力中、詳細ダイアログ、ターミナル、詳細操作画面では一時停止します（データの鮮度は PDM 側の収集・キャッシュ間隔に依存します）
- ゲストの状態確認、起動・停止、対応する設定の変更、移行、スナップショット管理
- 片手操作を重視した下部ナビゲーションと操作メニュー、ライト / ダークテーマ
- PDM 標準コンソール：PVE / PBS ホストシェル、LXC ターミナル、VM の noVNC 画面とシリアルコンソール
- 日本語・英語に対応。初回はブラウザの言語を使用し、選択した表示言語を端末に保存
- API 操作のカテゴリ分類：ゲストの一括操作、クラスタ間移行、ホストの電源操作、PBS のバックアップ情報、タスクログ、パッケージの更新情報、Ceph・SDN の状態、アクセス権限の確認、PDM 本体の状態やビュー管理
- 既存の PDM 認証とユーザーごとの権限を使用。変更操作は対象とパラメーターに対応した、サーバー側の一度限りの確認を必要とします
- PMC が直接対応していない機能は、PMC 内に表示する公式 PDM 管理画面から操作可能

PMC は独立した補助ツールであり、Proxmox の公式製品ではありません。ユーザーや ACL の変更、パスワード、リモート登録、API トークン、証明書の秘密鍵アップロード、ネットワーク設定など、認証情報を扱う機能や PMC が直接対応していない機能は「操作」または「詳細操作」から **PMC内で公式PDM** を開いて利用してください。この独立した iframe は公式 PDM の画面と認証セッションを使用し、PMC は認証情報の転送や任意の HTTP プロキシ処理を行いません。ブラウザ認証を伴う機能など、一部の操作には公式画面を別タブで開く必要があります。

PDM 1.2.1 を対象に開発しています。他のバージョンでの互換性は別途検証が必要です。

### 表示言語

モバイル版では画面下部の「操作」メニュー、デスクトップ版ではヘッダーの言語選択から **English** または **日本語** を選択できます。設定は使用中の端末に保存されます。PDM API が返す説明文やデータは、取得した内容をそのまま表示します。

### PMC 内の標準コンソール

公式 PDM のコンソールを全画面ダイアログの中に表示し、必要に応じて別タブでも開くことができます。PMC 自体が任意のコマンドを実行することはなく、シェル用の生 API を中継したり SSH キーを保存したりすることもありません。PDM の認証と `Sys.Console` 権限の確認が引き続き適用されます。

公式 PDM の画面には独自の認証セッションが必要です。ターミナルの「PMC内でPDMにログイン」をタップして、埋め込まれた公式 PDM の画面で認証を行い、「ターミナルに戻る」を選択してください。PMC が埋め込み画面のログインフォーム、パスワード、公式 PDM の Cookie を読み取ることはありません。QEMU のシリアルコンソールを利用するにはゲストにシリアルポートの設定が必要です。GUI 操作には noVNC を使用できます。

`PDM_UI_URL` には、信頼できる公式 PDM の HTTPS エンドポイントを設定してください。管理用のプライベートネットワークからのみアクセスできる、PMC とは別オリジン（できれば同一サイト内）が推奨されます。WebSocket に対応し、接続先 PDM の証明書を検証する信頼できるリバースプロキシを設定してください。ビューアーを埋め込む場合は公式画面のフレーム許可ポリシーを PMC のオリジンに限定してください。コンソール URL に認証情報は含めません。iframe の接続先は設定された公式 PDM のオリジンに限定されます。デモでは模擬コンソールを表示するだけで、実際の接続は行いません。

### ローカル開発（実環境への接続なし）

Python 3.11 以降と、JavaScript の構文チェック用の Node.js を使用します。実行環境は Python 標準ライブラリと HTML / CSS / JavaScript で構成されています。

```sh
python3 demo.py --bind 127.0.0.1 --port 8080
# http://127.0.0.1:8080 を開く
python3 -m unittest discover -s tests -v
node --check app.js
# 任意：Chromium / Chrome を用いたオフラインのモバイル表示テスト
python3 tests/check_responsive.py
```

デモでは模擬データのみを使用し、PDM サーバーには接続しません。実際の認証情報を入力しないでください。デモで追加の対応 API 操作を試す場合は、インストール済み PDM の API ビューアーのデータを、Git の管理対象外としたローカルファイルとして指定します。

```sh
PDM_SCHEMA_FILE=/path/to/apidoc.js python3 demo.py
```

テスト用の小規模な API データは模擬データです。本番では、インストール済みの公式 PDM API ビューアーから実行時に操作情報を読み込みます。API データのコピーを同梱しているわけではありません。

### 本番環境の構成

ブラウザ → 信頼できるプライベート HTTPS リバースプロキシ → ループバックの HTTP で稼働する PMC → 証明書を検証した HTTPS で PDM API に接続。

1. Python をインストールし、PDM のドキュメントパッケージに含まれる API ビューアーのファイルにアクセスできることを確認します。別のホストへ導入する場合は対象の PDM と同一バージョンの API ビューアーを入手し、Git の管理対象外に保存してください。
2. `deploy/console.env.example` を `/etc/pdm-mobile-console/console.env` にコピーして、ブラウザからアクセスする HTTPS オリジン、PDM のホスト名・ポート、信頼する CA または PDM の自己署名公開証明書、必要に応じて公式 PDM の URL を設定します。証明書とホスト名を PDM 側と照合し、TLS の検証は無効にしないでください。
3. テスト済みの Git リリースをバージョンごとのディレクトリに配置し、`/opt/pdm-mobile-console/current` から選択したリリースへシンボリックリンクを作成します。`deploy/pdm-mobile-console.service` を環境に合わせて調整し、systemd で起動します。ロールバック用に直前のリリースを保持してください。
4. 信頼できるプライベート HTTPS リバースプロキシから、ループバックのリスナー（既定ポート 19080）に転送します。管理画面をインターネットへ公開せず、ネットワーク / VPN のアクセス制御と、必要最小限の権限を持つ PDM アカウントを使用してください。
5. 正常性、ログイン、実際のリソース一覧の取得、未認証リクエストの拒否を確認します。変更操作は使い捨てのテスト用ゲストのみで検証してください。ロールバックする場合は直前のリリースへのシンボリックリンクに戻し、PMC のサービスだけを再起動します。

PDM のパスワード、証明書の秘密鍵、個人環境のホスト名、API トークン、バックアップの内容を Git に登録しないでください。ログインセッションはメモリ上でのみ保持し、認可は引き続き PDM が行います。二段階認証のチャレンジには現在、公式 PDM の画面が必要です。このプロジェクトは初期開発段階のため、広く本番利用する前にセキュリティレビューが必要です。

### ライセンス

MIT ライセンス。[LICENSE](LICENSE) を参照してください。

[ページ上部へ戻る](#pdm-mobile-console)
