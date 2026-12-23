# 星屑ラボ ✦ STARDUST LAB

星屑を集めて宇宙を育てる、放置系クリッカーゲームです。HTML・CSS・JavaScriptだけで作られていて、ビルドやインストールは必要ありません。スマホとPCの両方で遊べます。

## 遊び方

1. ✦をタップ(押しっぱなしでもOK)して星屑を集めます。
2. 施設を買うと、星屑が自動で増えていきます。
3. 強化・研究・自動購入で成長を加速させます。
4. **転生**すると施設はリセットされますが、「ダークマター」を獲得して永続的に強くなります。
5. ときどき出る**宝箱**をタップすると、星屑やボーナスタイム、まれに虹の鉱石が手に入ります。

### クリア条件

次の4つをすべて達成すると「星屑ラボは宇宙になる」エンディングです。クリア後も遊び続けられます。

- 累計星屑 1Qa
- 転生 2回
- 研究をすべて完了
- 実績を15個解除

## 主な機能

- 8種類の施設と、強化・研究・実績・ミッション
- レア度が4段階ある宝箱と、虹の鉱石ショップ
- ミニゲーム
- オープニングとエンディングのムービー
- BGMと効果音、テーマ変更
- アカウント切り替えと、移行コードによるセーブの引き継ぎ

## 操作方法(キーボード)

| キー | 動作 |
|---|---|
| `Space` | クリック(押しっぱなしで連打) |
| `1`〜`9`, `0` | タブ切り替え |
| `B` | 開いているタブで、買えるものを全て購入 |
| `Z` `X` `C` `V` | 購入数 ×1 / ×10 / ×100 / MAX |
| `M` | 効果音 ON/OFF |
| `F` | 全画面表示 |
| `?` | ショートカット一覧 |
| `Esc` | 閉じる・ムービーをスキップ |

## 起動方法

通常のゲーム部分だけなら、`index.html` をブラウザで開いて遊べます。

**Googleログイン・Firebaseクラウドセーブを使う場合は `file://` では動きません。** HTTPSで公開したサイト、または `http://localhost` から開いてください。GitHub Pages / Firebase Hosting などが利用できます。

ローカルサーバーで動かす場合は、フォルダ内で次のコマンドを実行し、`http://localhost:8000` を開きます。

```sh
python -m http.server 8000
```

## ファイル構成

| ファイル | 内容 |
|---|---|
| `index.html` | 画面の土台 |
| `style.css` | 見た目 |
| `script.js` | ゲーム本体 |
| `assets.js` | 音の再生、宝箱の絵、ムービーの描画 |
| `minigames.js` | 旧版のミニゲーム実装（現在は未使用。ミニゲーム本体は `script.js` に含まれています） |
| `manifest.webmanifest` | ホーム画面に追加するための設定 |
| `icon.svg`, `apple-touch-icon.png` | アイコン |

### 音声ファイル

| ファイル | 鳴る場面 |
|---|---|
| `bgm_main.m4a` | プレイ中(設定でBGMをONにしたとき) |
| `bgm_opening.m4a` | オープニング |
| `bgm_ending.m4a` | エンディング |
| `sfx_click.wav` | ✦のタップ |
| `sfx_buy.wav` | 購入 |
| `sfx_levelup.wav` | レベルアップ |
| `sfx_chest_common.wav` / `rare` / `epic` / `legendary` | 宝箱(レア度別) |
| `jingle_clear.wav` | クリア画面 |

効果音をOFFにすると、BGMとムービーの曲も止まります。ブラウザの自動再生制限により、画面をタップするまで音が鳴らないことがあります。

## Firebase / Googleログインの設定

1. Firebaseコンソールの **Authentication → ログイン方法** で「Google」を有効にします。
2. **Firestore Database** を作成します（Realtime Databaseではありません）。
3. Firestoreの「ルール」に次のルールを設定して公開します。

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /gsaves/{uid} {
      allow read, write: if request.auth != null
                         && request.auth.uid == uid;
    }
  }
}
```

4. `firebase-config.js` には、共有してくれたFirebaseウェブアプリの設定を入力済みです。別のFirebaseプロジェクトを使う場合だけ、プロジェクトの設定 → マイアプリ → ウェブアプリの `firebaseConfig` で置き換えてください。
5. Authentication → 設定 → 承認済みドメインに、ゲームを公開するホスト名を追加します（例: `yourname.github.io`）。

Firebaseのウェブ設定に含まれる `apiKey` はクライアント用の識別子です。秘密鍵やサービスアカウント鍵は絶対にHTML/JavaScriptへ貼らないでください。データ保護はFirestoreセキュリティルールで行います。

## セーブデータについて

セーブはまずブラウザ内に保存され、Googleログイン中はFirestoreにも同期されます。ブラウザのデータを消す前に「設定 → データ → エクスポート」でバックアップしてください。クラウドセーブの読み書きに失敗した場合は、画面にエラー通知が表示されます。

## クレジット

Created with Claude
