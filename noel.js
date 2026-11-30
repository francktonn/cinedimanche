/* Skin Noël du Cinédimanche — activable / désactivable par chaque visiteur (bouton 🎄 dans la barre).
   Ce fichier est chargé dans le <head> pour que le thème soit appliqué AVANT l'affichage (pas de clignotement).

   Réglage par défaut (quand le visiteur n'a encore rien choisi) :
     'auto' : activé du 1er décembre au 6 janvier, désactivé le reste de l'année
     'on'   : toujours activé par défaut
     'off'  : toujours désactivé par défaut (seul le bouton l'active)
   Le choix du visiteur est mémorisé dans son navigateur (localStorage, clé « cine_noel »).
*/
(function(){
  var DEFAUT='auto';
  var KEY='cine_noel';
  var root=document.documentElement;

  function saison(){var d=new Date(),m=d.getMonth(),j=d.getDate();return m===11||(m===0&&j<=6)}
  function lire(){
    try{var v=localStorage.getItem(KEY);if(v==='1')return true;if(v==='0')return false}catch(e){}
    return DEFAUT==='on'?true:DEFAUT==='off'?false:saison();
  }
  function ecrire(on){try{localStorage.setItem(KEY,on?'1':'0')}catch(e){}}

  var reduit=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var btn=null,lights=null,snow=null,raf=0,flakes=[],W=0,H=0,dpr=1;

  /* ---------- neige ---------- */
  function nbFlocons(){return Math.max(40,Math.min(130,Math.round(W/14)))}
  function flocon(top){
    var r=.8+Math.random()*2.6;
    return{x:Math.random()*W,y:top?-10-Math.random()*H*.2:Math.random()*H,r:r,
      v:.35+r*.32+Math.random()*.4,a:Math.random()*6.28,s:.004+Math.random()*.012,d:6+Math.random()*16,o:.35+Math.random()*.55};
  }
  function tailler(){
    if(!snow)return;
    dpr=Math.min(2,window.devicePixelRatio||1);
    W=window.innerWidth;H=window.innerHeight;
    snow.width=Math.round(W*dpr);snow.height=Math.round(H*dpr);
    snow.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
    var n=nbFlocons();
    while(flakes.length<n)flakes.push(flocon(false));
    flakes.length=n;
  }
  function pas(){
    raf=0;
    if(!snow||document.hidden)return;
    var c=snow.getContext('2d');
    c.clearRect(0,0,W,H);
    c.fillStyle='#fff';
    for(var i=0;i<flakes.length;i++){
      var f=flakes[i];
      f.y+=f.v;f.a+=f.s;
      var x=f.x+Math.sin(f.a)*f.d;
      if(f.y>H+10){flakes[i]=f=flocon(true)}
      c.globalAlpha=f.o;
      c.beginPath();c.arc(x,f.y,f.r,0,6.2832);c.fill();
    }
    c.globalAlpha=1;
    raf=requestAnimationFrame(pas);
  }
  function lancerNeige(){
    if(reduit||snow)return;
    snow=document.createElement('canvas');snow.id='noel-snow';snow.setAttribute('aria-hidden','true');
    document.body.appendChild(snow);
    tailler();raf=requestAnimationFrame(pas);
  }
  function stopperNeige(){
    if(raf){cancelAnimationFrame(raf);raf=0}
    if(snow){snow.remove();snow=null}
    flakes=[];
  }
  function onVis(){if(!document.hidden&&snow&&!raf)raf=requestAnimationFrame(pas)}

  /* ---------- guirlande ---------- */
  function poserGuirlande(){
    if(lights)return;
    lights=document.createElement('div');lights.id='noel-lights';lights.setAttribute('aria-hidden','true');
    lights.innerHTML='<i class="l1"></i><i class="l2"></i>';
    document.body.appendChild(lights);
  }
  function retirerGuirlande(){if(lights){lights.remove();lights=null}}

  /* ---------- bouton ---------- */
  function majBouton(on){
    if(!btn)return;
    btn.setAttribute('aria-pressed',on?'true':'false');
    var t=on?'Désactiver le thème Noël':'Activer le thème Noël';
    btn.title=t;btn.setAttribute('aria-label',t);
  }
  function creerBouton(){
    if(btn||!document.body)return;
    btn=document.createElement('button');
    btn.id='noelbtn';btn.type='button';btn.className='soft';
    btn.innerHTML='<span class="nb-i" aria-hidden="true">🎄</span>';
    btn.addEventListener('click',function(){appliquer(!root.classList.contains('noel'),true)});
    var nav=document.querySelector('nav'),adm=document.getElementById('adminbtn');
    if(nav&&adm)nav.insertBefore(btn,adm);
    else if(nav)nav.appendChild(btn);
    else{btn.style.cssText='position:fixed;left:12px;bottom:12px;z-index:30';document.body.appendChild(btn)}
    majBouton(root.classList.contains('noel'));
  }

  /* ---------- activation ---------- */
  function appliquer(on,memoriser){
    root.classList.toggle('noel',on);
    if(memoriser)ecrire(on);
    if(document.body){
      if(on){poserGuirlande();lancerNeige()}else{retirerGuirlande();stopperNeige()}
    }
    majBouton(on);
    try{window.dispatchEvent(new Event('noelchange'))}catch(e){}
  }

  /* classe posée tout de suite (avant le premier affichage) */
  if(lire())root.classList.add('noel');

  function init(){
    creerBouton();
    if(root.classList.contains('noel')){poserGuirlande();lancerNeige()}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

  window.addEventListener('resize',function(){if(snow)tailler()});
  document.addEventListener('visibilitychange',onVis);
  /* le choix se synchronise entre onglets ouverts */
  window.addEventListener('storage',function(e){
    if(e.key===KEY){var on=lire();if(on!==root.classList.contains('noel'))appliquer(on,false)}
  });
  /* utilisable depuis la console : cineNoel(true) / cineNoel(false) */
  window.cineNoel=function(on){appliquer(!!on,true)};
})();
