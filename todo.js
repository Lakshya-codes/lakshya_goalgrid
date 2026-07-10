function makeId() {
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 9);
  }

  let tasks = [
    { id: makeId(), text: 'Aiming to complete daily goals', done: true },
    { id: makeId(), text: 'Thanking God for this beautiful life', done: false },
    { id: makeId(), text: 'Found this platform helpful !!', done: false },
  ];
  let filter = 'all';

  const listEl = document.getElementById('list');
  const addBtn = document.getElementById('addBtn');
  const input = document.getElementById('taskInput');
  const emptyState = document.getElementById('emptyState');
  const emptyMessage = document.getElementById('emptyMessage');
  const countLabel = document.getElementById('countLabel');
  const ringFill = document.getElementById('ringFill');
  const ringLabel = document.getElementById('ringLabel');
  const clearDoneBtn = document.getElementById('clearDone');
  const filtersEl = document.getElementById('filters');
  const dateLabel = document.getElementById('dateLabel');

  const RING_CIRC = 188.5;

  // ----- Date header -----
  dateLabel.textContent = new Date().toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric'
  });

  // ----- Rendering -----
  function render() {
    const visible = tasks.filter(t => {
      if (filter === 'active') return !t.done;
      if (filter === 'done') return t.done;
      return true;
    });

    listEl.innerHTML = '';

    if (visible.length === 0) {
      emptyState.style.display = 'block';
      emptyMessage.textContent = tasks.length === 0
        ? 'Nothing here yet. Add your first task.'
        : filter === 'done'
          ? 'No completed tasks yet.'
          : 'All caught up. Nice work.';
    } else {
      emptyState.style.display = 'none';
    }

    visible.forEach(task => {
      const li = document.createElement('li');
      li.className = 'task' + (task.done ? ' done' : '');
      li.dataset.id = task.id;

      li.innerHTML = `
        <span class="check" role="checkbox" aria-checked="${task.done}" tabindex="0">
          <svg viewBox="0 0 24 24"><polyline points="4 12 10 18 20 6"></polyline></svg>
        </span>
        <div class="task-body">
          <div class="task-text" contenteditable="true" spellcheck="false">${escapeHtml(task.text)}</div>
        </div>
        <button class="task-delete" aria-label="Delete task">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M4 6h16"/><path d="M9 6V4h6v2"/><path d="M6 6l1 14h10l1-14"/>
          </svg>
        </button>
      `;

      listEl.appendChild(li);
    });

    updateSummary();
  }

  function updateSummary() {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    const remaining = total - done;

    countLabel.textContent = total === 0
      ? '0 tasks'
      : `${remaining} of ${total} remaining`;

    ringLabel.textContent = `${done}/${total}`;
    const pct = total === 0 ? 0 : done / total;
    ringFill.setAttribute('stroke-dashoffset', RING_CIRC * (1 - pct));
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ----- Actions -----
  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    tasks.unshift({ id: makeId(), text: trimmed, done: false });
    render();
  }

  function toggleTask(id) {
    const t = tasks.find(t => t.id === id);
    if (t) t.done = !t.done;
    render();
  }

  function deleteTask(id) {
    const li = listEl.querySelector(`[data-id="${id}"]`);
    if (li) {
      li.style.transition = 'opacity 0.18s ease, transform 0.18s ease';
      li.style.opacity = '0';
      li.style.transform = 'translateX(8px)';
      setTimeout(() => {
        tasks = tasks.filter(t => t.id !== id);
        render();
      }, 160);
    } else {
      tasks = tasks.filter(t => t.id !== id);
      render();
    }
  }

  function editTask(id, newText) {
    const t = tasks.find(t => t.id === id);
    if (!t) return;
    const trimmed = newText.trim();
    if (trimmed) {
      t.text = trimmed;
    } else {
      deleteTask(id);
      return;
    }
    updateSummary();
  }

  // ----- Event listeners -----
  function handleAdd() {
    addTask(input.value);
    input.value = '';
    input.focus();
  }

  addBtn.addEventListener('click', handleAdd);

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  });

  listEl.addEventListener('click', e => {
    const li = e.target.closest('.task');
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.closest('.check')) {
      toggleTask(id);
    } else if (e.target.closest('.task-delete')) {
      deleteTask(id);
    }
  });

  listEl.addEventListener('keydown', e => {
    if (e.target.classList.contains('check') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      const li = e.target.closest('.task');
      toggleTask(li.dataset.id);
    }
    if (e.target.classList.contains('task-text') && e.key === 'Enter') {
      e.preventDefault();
      e.target.blur();
    }
  });

  listEl.addEventListener('focusout', e => {
    if (e.target.classList.contains('task-text')) {
      const li = e.target.closest('.task');
      editTask(li.dataset.id, e.target.textContent);
    }
  });

  filtersEl.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    filter = btn.dataset.filter;
    [...filtersEl.children].forEach(b => b.classList.toggle('active', b === btn));
    render();
  });

  clearDoneBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    render();
  });

  render();