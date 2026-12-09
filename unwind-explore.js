/* The projects begin inside the yarn; scrolling reveals and releases them. */
(()=>{
  const labels=document.querySelector('.field-annotations'),preview=document.getElementById('field-preview');
  labels.innerHTML = `<div id="yarn-touch" aria-hidden="true"></div>
    <div class="field-revealed" hidden>
      <p>已解开的作品 <span class="field-grab-hint">轻点或横拖小球</span></p>
      <div class="field-revealed-list">${projects.map(p =>
        `<button class="field-project" data-field-select="${p.id}" aria-label="探索${p.name}" hidden>${p.name}</button>`
      ).join('')}</div>
    </div>`;
  const questions={insta360:'怎样用一张图讲清产品卖点？',tree:'看得见树，能否看见生长？',frog:'旧玩具，如何长出新性格？',wine:'一方风土，如何被记住？',path:'光影，能否照顾每一步？',film:'一枚桃核，能装下多大的世界？'};
  let lastButton=null;
  function close() {
    if (preview.hidden) return;
    preview.hidden = true;
    document.body.classList.remove('field-focus');
    if (lastButton && !lastButton.hidden && !lastButton.closest('[hidden]')) {
      lastButton.focus({preventScroll: true});
    } else if (scrollY < document.getElementById('home').offsetHeight) {
      document.querySelector('.field-work-link').focus({preventScroll: true});
    }
  }
  function select(id){const p=projects.find(p=>p.id===id);if(!p)return;lastButton=labels.querySelector(`[data-field-select="${id}"]`);preview.hidden=false;document.body.classList.add('field-focus');preview.innerHTML=`<button class="field-preview-close" aria-label="关闭项目预览">继续抽线</button><p class="field-preview-meta">${p.category}</p><h2>${p.name}</h2><h3>${questions[id]}</h3><p class="field-preview-description">${p.short}</p><div class="field-preview-actions"><button data-project="${id}">展开设计过程</button><button class="field-next">下一个想法</button></div>`;preview.querySelector('.field-preview-close').addEventListener('click',close);preview.querySelector('.field-next').addEventListener('click',()=>select(projects[(projects.indexOf(p)+1)%projects.length].id));}
  labels.addEventListener('click',e=>{const button=e.target.closest('[data-field-select]');if(button)select(button.dataset.fieldSelect)});
  document.getElementById('field-reset').addEventListener('click',()=>{close();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
  const title = document.querySelector('.intro h1');
  const english = document.querySelector('.hero-sub');
  const note = document.querySelector('.hero-whisper');
  const instruction = document.getElementById('unwind-instruction-text');
  const touchInstruction = document.getElementById('unwind-touch-text');
  const copy = {
    start: ['把想法，<br>慢慢解开。', 'Everything begins<br>with a loose thread.', '', '滚动，抽出一根线', '向上滑，抽出一根线'],
    unwind: ['把想法，<br>慢慢解开。', 'Pull a thread.<br>Let a world unfold.', '不急着定义，<br>让不同的可能，慢慢露出。', '继续滚动，让想法松开', '继续上滑，让想法松开'],
    release: ['原来里面，<br>不止一个世界。', 'A little curiosity.<br>Many different worlds.', '轻点小球，打开作品。<br>也可以拖动它，让它落下。', '继续滚动，解开更多作品', '继续上滑，解开更多作品'],
    thread: ['线的另一端，<br>是新的世界。', 'One thread.<br>Endless possibilities.', '世界有浮力。<br>放松，就会被托举。', '顺着这根线，继续向下', '顺着这根线，继续上滑']
  };
  window.addEventListener('unwind-phase', event => {
    const phase = copy[event.detail];
    if (!phase) return;
    [title.innerHTML, english.innerHTML, note.innerHTML, instruction.textContent, touchInstruction.textContent] = phase;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      [title, english, note].forEach(el => el.animate(
        [{opacity: .15, translate: '0 5px'}, {opacity: 1, translate: '0 0'}],
        {duration: 350, easing: 'ease-out'}
      ));
    }
  });
  window.addEventListener('scroll',()=>{if(scrollY>document.getElementById('home').offsetHeight&&!preview.hidden)close()},{passive:true});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('project-dialog').open)close()});
  window.manmanExplorer={select,close};
})();
