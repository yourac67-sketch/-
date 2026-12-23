/* Firebase の設定 (Googleアカウントでのログインとクラウド同期に使います)
   Firebaseコンソール → プロジェクトの設定 → マイアプリ(ウェブ) → 「SDKの設定と構成」の firebaseConfig を、下の null の代わりに貼り付けてください。
   例:
   window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "あなたのプロジェクト.firebaseapp.com", projectId: "...", appId: "..." };
   設定しない場合(null)は、Googleログインは表示されません。 */
window.FIREBASE_CONFIG = null;
