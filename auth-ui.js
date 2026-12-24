/* STARDUST LAB Firebase Authentication UI
   Uses the original script.js onGoogle() and googleLogin() handlers. */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const showError = e => {
    const code=e&&e.code||'';
    const map={
      'auth/invalid-email':'メールアドレスの形式を確認してね。',
      'auth/missing-password':'パスワードを入力してね。',
      'auth/weak-password':'パスワードは6文字以上にしてね。',
      'auth/email-already-in-use':'このメールアドレスは登録済みだよ。ログインを試してね。',
      'auth/user-not-found':'アカウントが見つからなかったよ。',
      'auth/wrong-password':'パスワードが違うみたい。',
      'auth/invalid-credential':'メールアドレスまたはパスワードを確認してね。',
      'auth/operation-not-allowed':'Firebase Authenticationで該当プロバイダを有効にしてね。',
      'auth/unauthorized-domain':'yourac67-sketch.github.io をFirebaseの承認済みドメインに追加してね。',
      'auth/network-request-failed':'通信に失敗したよ。ネットワークを確認してね。'
    };
    const el=$('#auth-error');
    if(el) el.textContent=(map[code]||e?.message||'認証に失敗しました')+' ['+(code||'no-error-code')+']';
    console.error('Firebase Authentication error:',e);
  };
  function openMenu(){
    const user=FBA?.currentUser;
    const status=user?(user.isAnonymous?'ゲスト':(user.email||user.displayName||'ログイン中')):'未ログイン';
    modal(
      '<h3>✦ STARDUST LAB アカウント</h3>'+
      '<p><small>ログイン方法を選択してね。</small></p>'+
      '<div class="box"><b>現在：</b>'+esc(status)+'</div>'+
      '<div class="ql">'+
      '<button class="it ok" id="auth-email"><span class="ic">✉️</span><span class="tx"><b>メールアドレス・パスワード</b><small>新規登録またはログイン</small></span></button>'+
      '<button class="it ok" id="auth-google"><span class="ic">🌐</span><span class="tx"><b>Google</b><small>Googleアカウントでログイン</small></span></button>'+
      '<button class="it ok" id="auth-guest"><span class="ic">👤</span><span class="tx"><b>ゲスト</b><small>Firebase匿名認証</small></span></button>'+
      '<button class="it" disabled style="opacity:.55"><span class="ic">🎮</span><span class="tx"><b>Game Center</b><small>iOSアプリ版限定（Web版では利用できません）</small></span></button>'+
      '</div><p id="auth-error" role="status" aria-live="polite"></p>'+
      '<button class="it" id="auth-local"><span class="tx"><b>従来のローカルアカウント</b><small>このブラウザ内の既存アカウント</small></span></button>'+
      '<button class="it" id="auth-signout"><span class="tx"><b>ログアウト</b></span></button>'
    );
    $('#auth-email').onclick=()=>emailForm(false);
    // Keep the original click handler: it already handles iOS redirect and popup fallback.
    $('#auth-google').onclick=()=>{ $('#modal').hidden=true; googleLogin(); };
    $('#auth-guest').onclick=guest;
    $('#auth-local').onclick=()=>quick();
    $('#auth-signout').onclick=async()=>{
      try{if(FBA?.currentUser)await FBA.signOut();$('#modal').hidden=true;}
      catch(e){showError(e);}
    };
  }
  function emailForm(create){
    modal(
      '<h3>✉️ メールアドレスで'+(create?'新規登録':'ログイン')+'</h3>'+
      '<input id="auth-email-value" type="email" autocomplete="email" placeholder="メールアドレス">'+
      '<input id="auth-password" type="password" autocomplete="'+(create?'new-password':'current-password')+'" placeholder="パスワード（6文字以上）">'+
      '<p id="auth-error" role="status" aria-live="polite"></p>'+
      '<div class="row"><button class="big ok" id="auth-submit">'+(create?'新規登録':'ログイン')+'</button>'+
      '<button class="big" id="auth-mode">'+(create?'ログインへ':'新規登録へ')+'</button></div>'+
      '<button class="it" id="auth-back">戻る</button>'
    );
    $('#auth-submit').onclick=async()=>{
      const email=$('#auth-email-value').value.trim(),password=$('#auth-password').value;
      if(!email||!password){$('#auth-error').textContent='メールアドレスとパスワードを入力してね。';return;}
      try{
        if(!FBA)throw Object.assign(new Error('Firebaseを準備中です'),{code:'auth/not-initialized'});
        const user=FBA.currentUser,cred=firebase.auth.EmailAuthProvider.credential(email,password);
        if(user?.isAnonymous)await user.linkWithCredential(cred);
        else if(create)await FBA.createUserWithEmailAndPassword(email,password);
        else await FBA.signInWithEmailAndPassword(email,password);
        $('#modal').hidden=true;
      }catch(e){showError(e);}
    };
    $('#auth-mode').onclick=()=>emailForm(!create);
    $('#auth-back').onclick=openMenu;
  }
  async function guest(){
    try{
      if(!FBA)throw Object.assign(new Error('Firebaseを準備中です'),{code:'auth/not-initialized'});
      if(FBA.currentUser?.isAnonymous){$('#modal').hidden=true;return;}
      if(FBA.currentUser)await FBA.signOut();
      await FBA.signInAnonymously();
      $('#modal').hidden=true;
    }catch(e){showError(e);}
  }
  $('#who').onclick=openMenu;
})();