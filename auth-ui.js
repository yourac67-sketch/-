/* STARDUST LAB Firebase Authentication UI */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const waitForAuth = async () => {
    for (let i=0;i<80;i++) { if (typeof FBA !== 'undefined' && FBA) return FBA; await new Promise(r=>setTimeout(r,150)); }
    throw new Error('Firebaseの準備が完了していません。設定と通信を確認してね。');
  };
  const showError = (e) => {
    const code=e&&e.code||'';
    const map={
      'auth/invalid-email':'メールアドレスの形式を確認してね。',
      'auth/missing-password':'パスワードを入力してね。',
      'auth/weak-password':'パスワードは6文字以上にしてね。',
      'auth/email-already-in-use':'このメールアドレスは登録済みだよ。ログインを試してね。',
      'auth/user-not-found':'アカウントが見つからなかったよ。',
      'auth/wrong-password':'パスワードが違うみたい。',
      'auth/invalid-credential':'メールアドレスまたはパスワードを確認してね。',
      'auth/operation-not-allowed':'Firebase Authenticationでこのログイン方法を有効にしてね。',
      'auth/unauthorized-domain':'yourac67-sketch.github.io をFirebaseの承認済みドメインに追加してね。',
      'auth/network-request-failed':'通信に失敗したよ。ネットワークを確認してね。',
      'auth/credential-already-in-use':'この認証方法は別のアカウントで使われているよ。既存アカウントへログインしてね。',
      'auth/account-exists-with-different-credential':'このメールアドレスは別のログイン方法で登録済みだよ。'
    };
    const el=$('#auth-error'); if(el) el.textContent=map[code]||(e&&e.message)||'ログインに失敗しました。設定と通信状態を確認してね。';
    console.error('Firebase Authentication error:',e);
  };

  // Preserve compatibility with existing UID-based Firestore save paths.
  onGoogle = function(user) {
    if (!user) {
      if (cur.startsWith('google:')) { switchTo(''); render(true); ui(); }
      return;
    }
    const n='google:'+user.uid;
    const name=user.isAnonymous?'ゲスト':(user.displayName||user.email||'アカウント');
    if(cur===n) {
      AC[n]=AC[n]||{s:'',h:''}; AC[n].name=name; saveAcc(); watchCloud();
      $('#who').textContent='👤 '+name; return;
    }
    const previous=JSON.stringify(S);
    const oldKey=cur?KEY+':'+cur:KEY;
    try { localStorage.setItem(oldKey,previous); } catch (_) {}
    const exists=!!LS(KEY+':'+n);
    AC[n]=AC[n]||{s:'',h:'',name}; AC[n].name=name; saveAcc(); setCur(n);
    if(exists) S=load();
    else { try{S=norm(JSON.parse(previous));}catch(_){S=def();} try{localStorage.setItem(KEY+':'+n,JSON.stringify(S));}catch(_){} freshLocal=true; }
    msInit(); boostEnd=0; combo=0;
    log(user.isAnonymous?'👤 ゲストとしてログインしました':'👤 「'+name+'」でログインしました');
    render(true); ui();
  };

  function openMenu() {
    const u=(typeof FBA!=='undefined'&&FBA&&FBA.currentUser)?(FBA.currentUser.isAnonymous?'ゲスト':(FBA.currentUser.email||FBA.currentUser.displayName||'ログイン中')):'未ログイン';
    modal(
      '<h3>✦ STARDUST LAB アカウント</h3>'+
      '<p><small>ログイン方法を選択してね。ログインするとFirebaseにセーブを同期できるよ。</small></p>'+
      '<div class="box"><b>現在の状態：</b>'+esc(u)+'</div>'+
      '<div class="ql">'+
      '<button class="it ok" id="auth-email"><span class="ic">✉️</span><span class="tx"><b>メールアドレス・パスワード</b><small>新規登録またはログイン</small></span></button>'+
      '<button class="it ok" id="auth-google"><span class="ic">🌐</span><span class="tx"><b>Google</b><small>Googleアカウントでログイン</small></span></button>'+
      '<button class="it ok" id="auth-guest"><span class="ic">👤</span><span class="tx"><b>ゲスト</b><small>登録不要・匿名認証でセーブ</small></span></button>'+
      '<button class="it" disabled style="opacity:.55"><span class="ic">🎮</span><span class="tx"><b>Game Center</b><small>iOSアプリ版限定（Web版では利用できません）</small></span></button>'+
      '</div><p id="auth-error" role="status" aria-live="polite"></p>'+
      '<button class="it" id="auth-signout"><span class="tx"><b>ログアウト</b></span></button>'+
      '<p><small>既存のローカル進行状況は、初めてFirebaseログインしたときに引き継ぐよ。</small></p>'
    );
    $('#auth-email').onclick=()=>emailForm(false);
    $('#auth-google').onclick=google;
    $('#auth-guest').onclick=guest;
    $('#auth-signout').onclick=signout;
  }

  function emailForm(create) {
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
      const email=$('#auth-email-value').value.trim(), password=$('#auth-password').value;
      if(!email||!password){$('#auth-error').textContent='メールアドレスとパスワードを入力してね。';return;}
      try {
        const auth=await waitForAuth(), current=auth.currentUser;
        const credential=firebase.auth.EmailAuthProvider.credential(email,password);
        if(create) {
          if(current&&current.isAnonymous) await current.linkWithCredential(credential);
          else await auth.createUserWithEmailAndPassword(email,password);
        } else {
          if(current&&current.isAnonymous) await current.linkWithCredential(credential);
          else await auth.signInWithEmailAndPassword(email,password);
        }
        $('#modal').hidden=true;
      } catch(e){showError(e);}
    };
    $('#auth-mode').onclick=()=>emailForm(!create);
    $('#auth-back').onclick=openMenu;
  }

  async function google() {
    try {
      const auth=await waitForAuth(), provider=new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({prompt:'select_account'});
      const user=auth.currentUser;
      if(user&&user.isAnonymous) {
        if(matchMedia('(pointer:coarse)').matches) await user.linkWithRedirect(provider);
        else await user.linkWithPopup(provider);
      } else if(matchMedia('(pointer:coarse)').matches) await auth.signInWithRedirect(provider);
      else {
        try{await auth.signInWithPopup(provider);}
        catch(e){if(e&&e.code==='auth/popup-blocked') await auth.signInWithRedirect(provider); else throw e;}
      }
      $('#modal').hidden=true;
    } catch(e){showError(e);}
  }
  async function guest() {
    try {
      const auth=await waitForAuth();
      if(auth.currentUser&&auth.currentUser.isAnonymous){$('#modal').hidden=true;return;}
      if(auth.currentUser) await auth.signOut();
      await auth.signInAnonymously();
      $('#modal').hidden=true;
    } catch(e){showError(e);}
  }
  async function signout() {
    try {const auth=await waitForAuth();if(auth.currentUser)await auth.signOut();$('#modal').hidden=true;}
    catch(e){showError(e);}
  }
  $('#who').onclick=openMenu;
})();
