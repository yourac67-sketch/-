# 修正内容 / STARDUST LAB

## 今回の修正

- Firebaseウェブアプリ設定を `firebase-config.js` に設定。
- Firebase初期化時に必須設定値を検証し、失敗時に原因確認用のログを表示。
- Googleログインのポップアップがブロックされた場合、リダイレクト方式へフォールバック。
- Googleログインの承認済みドメイン不足・Googleプロバイダ無効などを通知。
- Firestoreの読み込み・保存権限エラーを画面に通知。
- 初回起動時にローカルセーブが存在しない場合、初期データでクラウドの既存セーブを上書きしないよう修正。
- Google認証状態の復元時、ローカルアカウント情報が欠けていても例外にならないよう修正。
- Firebase利用時に旧式アカウント用 `/acc/` を誤って照会しないよう修正。
- iOS/iPadOSの画面高に `dvh` / `svh` を適用。
- READMEにFirebaseの設定方法、Firestoreルール、HTTPS公開の必要性を追記。

## Firebaseを使う前の確認

1. Firebase AuthenticationでGoogleプロバイダを有効にする。
2. Cloud Firestoreを作成する。
3. FirestoreルールにREADME記載の `/gsaves/{uid}` ルールを公開する。
4. Authenticationの承認済みドメインに公開サイトのホスト名を追加する。
5. GitHub Pages / Firebase HostingなどHTTPSで公開したURLからゲームを開く。

## テスト

- `script.js` 構文チェック: OK
- `assets.js` 構文チェック: OK
- `i18n.js` 構文チェック: OK
- `minigames.js` 構文チェック: OK
- `firebase-config.js` 構文チェック: OK
- `index.html` が参照するローカルファイル: 欠落なし

注: Firebaseの実アカウントへのログインやFirestoreへの実通信は、公開ドメイン・Authentication設定・Firestoreルールが必要なため、この環境では実アカウントを使ったE2Eテストは行っていません。
