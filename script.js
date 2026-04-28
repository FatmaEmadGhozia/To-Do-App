

/* ── SVG ICONS ── */
const I = {
    starFull: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    starEmpty: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>`,
    undo: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 00-4-4H4"/></svg>`,
    edit: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
    drag: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="8" y1="6" x2="8" y2="6"/><line x1="8" y1="12" x2="8" y2="12"/><line x1="8" y1="18" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="6"/><line x1="16" y1="12" x2="16" y2="12"/><line x1="16" y1="18" x2="16" y2="18"/></svg>`,
    cal: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
    sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`
};


let tasks = JSON.parse(localStorage.getItem('tdl_v4') || '[]');
let filter = 'all';
let search = '';
let theme = localStorage.getItem('tdl_theme') || 'dark';
let dragId = null;

document.documentElement.setAttribute('data-theme', theme);

const save = () => localStorage.setItem('tdl_v4', JSON.stringify(tasks));
const saveTheme = () => localStorage.setItem('tdl_theme', theme);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── DUE DATE HELPERS ── */
function dueStatus(due) {
    if (!due) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const d = new Date(due + 'T00:00:00');
    const diff = Math.round((d - today) / 86400000);
    if (diff < 0) return { cls: 'overdue', label: 'Overdue by ' + Math.abs(diff) + 'd' };
    if (diff === 0) return { cls: 'near', label: 'Due today' };
    if (diff === 1) return { cls: 'near', label: 'Due tomorrow' };
    if (diff <= 3) return { cls: 'near', label: 'Due in ' + diff + ' days' };
    return { cls: 'ok', label: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) };
}

/* ── RENDER ── */
function getVisible() {
    let list = [...tasks.filter(t => t.starred), ...tasks.filter(t => !t.starred)];
    if (search) list = list.filter(t => t.text.toLowerCase().includes(search.toLowerCase()));
    if (filter === 'active') list = list.filter(t => !t.done);
    if (filter === 'done') list = list.filter(t => t.done);
    if (filter === 'starred') list = list.filter(t => t.starred);
    if (filter === 'overdue') list = list.filter(t => { const s = dueStatus(t.due); return s && s.cls === 'overdue'; });
    return list;
}

function render() {
    const total = tasks.length;
    const done = tasks.filter(t => t.done).length;
    document.getElementById('s-total').textContent = total;
    document.getElementById('s-done').textContent = done;
    document.getElementById('s-left').textContent = total - done;
    document.getElementById('progress').style.width = total ? Math.round(done / total * 100) + '%' : '0%';

    const clearBtn = document.getElementById('clear-done-btn');
    clearBtn.classList.toggle('hidden', done === 0);

    const visible = getVisible();
    const list = document.getElementById('task-list');

    if (!visible.length) {
        list.innerHTML = '<div class="empty">No tasks to show ✦</div>';
        return;
    }

    list.innerHTML = visible.map(t => {
        const ds = dueStatus(t.due);
        const isOverdue = ds && ds.cls === 'overdue' && !t.done;
        return `
    <div class="task-card${t.starred ? ' starred' : ''}${t.done ? ' done' : ''}${isOverdue ? ' overdue' : ''}"
         data-id="${t.id}" draggable="true">
      <div class="drag-handle" title="Drag to reorder">${I.drag}</div>
      <button class="btn-star" data-a="star">${t.starred ? I.starFull : I.starEmpty}</button>
      <div class="task-body">
        <div class="task-title" data-field="title">${esc(t.text)}</div>
        ${ds ? `<div class="task-due ${ds.cls}">${I.cal} ${ds.label}</div>` : ''}
      </div>
      <div class="actions">
        <button class="btn-action btn-edit"   data-a="edit"   title="Edit">${I.edit}</button>
        <div class="sep"></div>
        <button class="btn-action btn-delete" data-a="del"    title="Delete">${I.trash}</button>
        <div class="sep"></div>
        <button class="btn-action btn-toggle" data-a="tog"    title="${t.done ? 'Undo' : 'Done'}">${t.done ? I.undo : I.check}</button>
      </div>
    </div>`;
    }).join('');

    bindDrag();
}

/* ── TASK CARD ACTIONS ── */
document.getElementById('task-list').addEventListener('click', e => {
    const btn = e.target.closest('[data-a]');
    if (!btn) return;
    const card = btn.closest('[data-id]');
    const id = +card.dataset.id;
    const t = tasks.find(t => t.id === id);
    const a = btn.dataset.a;

    if (a === 'del') { tasks = tasks.filter(t => t.id !== id); save(); render(); return; }
    if (a === 'star') { t.starred = !t.starred; save(); render(); return; }
    if (a === 'tog') { t.done = !t.done; save(); render(); return; }

    if (a === 'edit') {
        const titleEl = card.querySelector('[data-field="title"]');
        if (card.querySelector('.edit-input')) return; // already editing
        const inp = document.createElement('input');
        inp.className = 'edit-input';
        inp.value = t.text;
        titleEl.replaceWith(inp);
        inp.focus();
        inp.select();

        const finish = () => {
            const val = inp.value.trim();
            if (val) t.text = val;
            save(); render();
        };
        inp.addEventListener('blur', finish);
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); if (e.key === 'Escape') { render(); } });
    }
});

/* ── ADD TASK ── */
function addTask() {
    const inp = document.getElementById('task-input');
    const due = document.getElementById('due-input').value;
    const text = inp.value.trim();
    if (!text) {
        inp.style.outline = '1px solid var(--danger)';
        setTimeout(() => inp.style.outline = '', 500);
        return;
    }
    tasks.push({ id: Date.now(), text, done: false, starred: false, due: due || null });
    save(); render();
    inp.value = '';
    document.getElementById('due-input').value = '';
    inp.focus();
}

document.getElementById('btn-add').addEventListener('click', addTask);
document.getElementById('task-input').addEventListener('keydown', e => { if (e.key === 'Enter') addTask(); });

/* ── SEARCH ── */
document.getElementById('search-input').addEventListener('input', e => {
    search = e.target.value;
    render();
});

/* ── FILTERS ── */
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filter = btn.dataset.filter;
        render();
    });
});

document.getElementById('clear-done-btn').addEventListener('click', () => {
    tasks = tasks.filter(t => !t.done);
    save(); render();
});

/* ── THEME ── */
document.getElementById('theme-btn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', theme);
    document.getElementById('theme-icon').innerHTML = theme === 'dark' ? I.moon.slice(I.moon.indexOf('>') + 1, I.moon.lastIndexOf('<')) : I.sun.slice(I.sun.indexOf('>') + 1, I.sun.lastIndexOf('<'));
    saveTheme();
});

// Set correct icon on load
(function () {
    const icon = document.getElementById('theme-icon');
    icon.outerHTML = theme === 'dark' ? I.moon : I.sun;
    // re-assign id
    document.querySelector('#theme-btn svg') && document.querySelector('#theme-btn svg').setAttribute('id', 'theme-icon');
})();

/* ── DRAG & DROP ── */
function bindDrag() {
    const cards = document.querySelectorAll('.task-card');
    cards.forEach(card => {
        card.addEventListener('dragstart', e => {
            dragId = +card.dataset.id;
            setTimeout(() => card.classList.add('dragging'), 0);
            e.dataTransfer.effectAllowed = 'move';
        });
        card.addEventListener('dragend', () => {
            card.classList.remove('dragging');
            document.querySelectorAll('.task-card').forEach(c => c.classList.remove('drag-over'));
        });
        card.addEventListener('dragover', e => {
            e.preventDefault();
            document.querySelectorAll('.task-card').forEach(c => c.classList.remove('drag-over'));
            card.classList.add('drag-over');
        });
        card.addEventListener('drop', e => {
            e.preventDefault();
            card.classList.remove('drag-over');
            const dropId = +card.dataset.id;
            if (dragId === dropId) return;
            const fromIdx = tasks.findIndex(t => t.id === dragId);
            const toIdx = tasks.findIndex(t => t.id === dropId);
            const [moved] = tasks.splice(fromIdx, 1);
            tasks.splice(toIdx, 0, moved);
            // dragged item loses star priority position — keep user's manual order
            save(); render();
        });
    });
}

render();
