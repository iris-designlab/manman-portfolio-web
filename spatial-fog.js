/* Vapor uses precomputed textures and compositor transforms, with no drawing loop. */
(()=>{
 const layers=[document.getElementById('fog-far'),document.getElementById('fog-near')];
 if(layers.some(x=>!x))return;
 layers[0].innerHTML='<i class="vapor vapor-a"></i><i class="vapor vapor-b"></i>';
 layers[1].innerHTML='<i class="vapor vapor-c"></i>';
 const dialog=document.getElementById('project-dialog'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 function pause(){document.body.classList.toggle('fog-paused',document.hidden||dialog.open||reduce.matches)}
 document.addEventListener('visibilitychange',pause);reduce.addEventListener('change',pause);
 new MutationObserver(pause).observe(dialog,{attributes:true,attributeFilter:['open']});
 window.addEventListener('pagehide',()=>document.body.classList.add('fog-paused'));window.addEventListener('pageshow',pause);pause();
})();
