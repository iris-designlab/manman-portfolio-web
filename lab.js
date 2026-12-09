(() => {
  const panel = document.getElementById('lab-index');
  const toggles = document.querySelectorAll('.lab-index-toggle');
  const closeButton = panel.querySelector('.lab-index-close');
  const list = document.getElementById('lab-project-list');
  const previewImage = panel.querySelector('.lab-index-preview img');
  const widePanel = matchMedia('(min-width: 801px)');
  const tags = {
    insta360: ['visual'],
    wine: ['visual'],
    tree: ['visual', 'interaction'],
    frog: ['visual'],
    path: ['interaction'],
    film: ['film']
  };
  let opener = null;
  let activeProject = null;

  function syncPreview() {
    if (panel.hidden || !widePanel.matches || !activeProject) return;
    const source = `assets/${activeProject.image}.jpg`;
    if (previewImage.getAttribute('src') !== source) previewImage.src = source;
  }

  function highlight(id) {
    activeProject = projects.find(project => project.id === id);
    for (const button of list.querySelectorAll('[data-project]')) {
      button.classList.toggle('is-previewed', button.dataset.project === id);
    }
    syncPreview();
  }

  function render(filter = 'all') {
    const shown = projects.filter(project => filter === 'all' || tags[project.id].includes(filter));
    list.innerHTML = shown.map(project => `
      <li>
        <button type="button" class="lab-project" data-project="${project.id}">
          <span class="lab-project-label"><strong>${project.name}</strong><small>${project.category}</small></span>
          <span class="lab-project-arrow" aria-hidden="true">↗</span>
        </button>
      </li>`).join('');
    const selected = shown.find(project => project.id === activeProject?.id) ?? shown[0];
    highlight(selected.id);
  }

  function setOpen(open) {
    panel.hidden = !open;
    for (const toggle of toggles) toggle.setAttribute('aria-expanded', String(open));
  }

  function dismiss() {
    setOpen(false);
    opener?.focus({ preventScroll: true });
  }

  for (const toggle of toggles) {
    toggle.addEventListener('click', () => {
      if (!panel.hidden) {
        dismiss();
        return;
      }
      opener = toggle;
      setOpen(true);
      syncPreview();
      closeButton.focus();
    });
  }
  closeButton.addEventListener('click', dismiss);
  widePanel.addEventListener('change', syncPreview);

  list.addEventListener('pointerover', event => {
    const project = event.target.closest('[data-project]');
    if (project && event.pointerType !== 'touch') highlight(project.dataset.project);
  });
  list.addEventListener('focusin', event => {
    const project = event.target.closest('[data-project]');
    if (project) highlight(project.dataset.project);
  });
  panel.addEventListener('click', event => {
    const filter = event.target.closest('[data-filter]');
    if (filter) {
      for (const button of panel.querySelectorAll('[data-filter]')) {
        button.setAttribute('aria-pressed', String(button === filter));
      }
      render(filter.dataset.filter);
    }
    const selected = event.target.closest('[data-project]');
    if (selected) {
      event.stopPropagation();
      setOpen(false);
      openProject(selected.dataset.project, opener);
    }
    if (event.target.closest('.lab-index-contact')) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden || document.getElementById('project-dialog').open) return;
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  }, { capture: true });
  document.addEventListener('click', event => {
    if (!panel.hidden && !panel.contains(event.target) && !event.target.closest('.lab-index-toggle')) {
      setOpen(false);
    }
  });

  const layoutButtons = document.querySelectorAll('[data-layout]');
  for (const button of layoutButtons) {
    button.addEventListener('click', () => {
      for (const option of layoutButtons) option.setAttribute('aria-pressed', String(option === button));
      window.dispatchEvent(new CustomEvent('lab-layout', { detail: button.dataset.layout }));
    });
  }
  render();
})();
