/* Personal Workspace: Notes, Priorities & Scratchpad (right in the Client Tabs bar) */
(function () {
  var clientFilter = 'all'; // 'all' | 'general' | client.id
  var prioFilter = 'active'; // 'active' | 'all' | 'done'

  function findClient(cid) {
    if (!cid) return null;
    return (SMM.state.clients || []).find(function (c) { return c.id === cid; }) || null;
  }

  function clientSelectOptions(curId) {
    var opts = '<option value=""' + (!curId ? ' selected' : '') + '>' + SMM.esc(SMM.t('notesFilterGeneral')) + '</option>';
    (SMM.state.clients || []).forEach(function (c) {
      opts += '<option value="' + SMM.esc(c.id) + '"' + (curId === c.id ? ' selected' : '') + '>' + SMM.esc(c.name) + '</option>';
    });
    return opts;
  }

  function clientPillHtml(cid) {
    var c = findClient(cid);
    if (!c) return '';
    return '<span class="note-client-pill">' +
      '<span class="client-dot" style="background:' + SMM.esc(c.accent || '#C87B87') + ';"></span>' +
      SMM.esc(c.name) + '</span>';
  }

  function matchesClient(item) {
    if (clientFilter === 'all') return true;
    if (clientFilter === 'general') return !item.clientId || !findClient(item.clientId);
    return item.clientId === clientFilter;
  }

  function priorityRank(prioId) {
    var list = SMM.getList('taskPriorities');
    var idx = list.findIndex(function (x) { return x.id === prioId || x.label === prioId; });
    return idx === -1 ? 99 : idx;
  }

  function openPriorityModal(item) {
    var notes = SMM.getNotes();
    var isNew = !item;
    var prios = SMM.getList('taskPriorities');
    var p = item || {
      id: SMM.uid('np'),
      text: '',
      priority: prios[0] ? prios[0].id : 'high',
      clientId: clientFilter !== 'all' && clientFilter !== 'general' ? clientFilter : '',
      due: '',
      done: false,
      color: ''
    };

    SMM.openModal(SMM.editable(isNew ? 'notesPrioModalNew' : 'notesPrioModalEdit'),
      '<form id="notePrioForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('notesPrioFieldText') + '</label>' +
      '<input class="input" name="text" value="' + SMM.esc(p.text) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('tasksFieldPriority') + '</label>' +
      '<select class="select" name="priority">' + SMM.listSelectOptions('taskPriorities', p.priority) + '</select></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('notesPrioFieldClient') + '</label>' +
      '<select class="select" name="clientId">' + clientSelectOptions(p.clientId) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('notesPrioFieldDue') + '</label>' +
      '<input type="date" class="input" name="due" value="' + SMM.esc(p.due || '') + '" /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', p.color) + '</div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('notePrioForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      p.text = this.text.value.trim();
      if (!p.text) return;
      p.priority = this.priority.value;
      p.clientId = this.clientId.value || '';
      p.due = this.due.value || '';
      p.color = this.color ? (this.color.value || '') : '';
      if (isNew) notes.priorities.unshift(p);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function openNoteCardModal(card) {
    var notes = SMM.getNotes();
    var isNew = !card;
    var c = card || {
      id: SMM.uid('nc'),
      title: '',
      tag: '',
      clientId: clientFilter !== 'all' && clientFilter !== 'general' ? clientFilter : '',
      pinned: false,
      color: '',
      body: ''
    };

    SMM.openModal(SMM.editable(isNew ? 'notesCardModalNew' : 'notesCardModalEdit'),
      '<form id="noteCardForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('notesCardFieldTitle') + '</label>' +
      '<input class="input" name="title" value="' + SMM.esc(c.title) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('notesCardFieldTag') + '</label>' +
      '<input class="input" name="tag" value="' + SMM.esc(c.tag || '') + '" placeholder="Фокус, Идеи, Ссылки..." /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('notesCardFieldClient') + '</label>' +
      '<select class="select" name="clientId">' + clientSelectOptions(c.clientId) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', c.color) + '</div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('notesCardFieldBody') + '</label>' +
      '<textarea class="textarea" name="body" rows="6">' + SMM.esc(c.body || '') + '</textarea></div>' +
      '<div class="form-field full"><label class="row-gap small" style="cursor:pointer;">' +
      '<input type="checkbox" name="pinned"' + (c.pinned ? ' checked' : '') + ' /> ' +
      SMM.editable('notesCardFieldPin') + '</label></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('noteCardForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      c.title = this.title.value.trim();
      if (!c.title) return;
      c.tag = this.tag.value.trim();
      c.clientId = this.clientId.value || '';
      c.color = this.color ? (this.color.value || '') : '';
      c.body = this.body.value.trim();
      c.pinned = !!this.pinned.checked;
      if (isNew) notes.cards.unshift(c);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.notes = function (container) {
    var notes = SMM.getNotes();
    var todayStr = new Date().toISOString().slice(0, 10);

    if (clientFilter !== 'all' && clientFilter !== 'general' && !findClient(clientFilter)) {
      clientFilter = 'all';
    }

    SMM.setQuickAction(
      '<div class="row-gap">' +
      '<button class="btn btn-soft btn-sm" id="notesQuickPrioBtn">' + SMM.editable('notesAddPrioBtn') + '</button>' +
      '<button class="btn btn-primary" id="notesQuickCardBtn">' + SMM.editable('notesAddCardBtn') + '</button>' +
      '</div>'
    );
    document.getElementById('notesQuickPrioBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openPriorityModal(null);
    };
    document.getElementById('notesQuickCardBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openNoteCardModal(null);
    };

    /* Client filter chips */
    var clientChips =
      '<div class="weeks-strip">' +
      '<button class="week-chip' + (clientFilter === 'all' ? ' active' : '') + '" data-ncf="all">' + SMM.editable('notesFilterAll') + '</button>' +
      '<button class="week-chip' + (clientFilter === 'general' ? ' active' : '') + '" data-ncf="general">' + SMM.editable('notesFilterGeneral') + '</button>' +
      (SMM.state.clients || []).map(function (c) {
        return '<button class="week-chip' + (clientFilter === c.id ? ' active' : '') + '" data-ncf="' + SMM.esc(c.id) + '">' +
          '<span class="client-dot" style="background:' + SMM.esc(c.accent) + ';display:inline-block;margin-right:6px;vertical-align:middle;"></span>' +
          SMM.esc(c.name) + '</button>';
      }).join('') +
      '</div>';

    /* Priorities list */
    var allScopedPrios = (notes.priorities || []).filter(matchesClient);
    var activeCount = allScopedPrios.filter(function (p) { return !p.done; }).length;
    var doneCount = allScopedPrios.filter(function (p) { return p.done; }).length;

    var visiblePrios = allScopedPrios.filter(function (p) {
      if (prioFilter === 'active') return !p.done;
      if (prioFilter === 'done') return p.done;
      return true;
    }).sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      var ra = priorityRank(a.priority);
      var rb = priorityRank(b.priority);
      if (ra !== rb) return ra - rb;
      return (a.due || '9999').localeCompare(b.due || '9999');
    });

    var priosHtml = visiblePrios.length ? visiblePrios.map(function (p) {
      var pm = SMM.getListItem('taskPriorities', p.priority);
      var ov = !p.done && p.due && p.due < todayStr;
      var accSt = SMM.itemAccentStyle(p.color);
      return '<div class="task-row' + (ov ? ' overdue' : '') + (p.done ? ' done' : '') + '"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
        '<input type="checkbox" class="task-check" data-npchk="' + SMM.esc(p.id) + '"' + (p.done ? ' checked' : '') + ' />' +
        '<div class="item-main">' +
        '<div class="row-gap" style="margin-bottom:4px;">' +
        SMM.badgeHtml(pm.label, pm.color) +
        clientPillHtml(p.clientId) +
        (p.due ? '<span class="badge ' + (ov ? 'st-overdue' : 'st-idea') + '">' + SMM.formatShortDate(p.due) +
          (ov ? ' · ' + SMM.esc(SMM.t('homeOverdueTag')) : '') + '</span>' : '') +
        '</div>' +
        '<div class="task-text"><strong>' + SMM.esc(p.text) + '</strong></div>' +
        '</div>' +
        '<div class="row-gap">' +
        '<button class="btn btn-soft btn-xs" data-npedit="' + SMM.esc(p.id) + '">✎</button>' +
        '<button class="btn btn-danger-soft btn-xs" data-npdel="' + SMM.esc(p.id) + '">×</button>' +
        '</div></div>';
    }).join('') : '<div class="empty-state small">' + SMM.editable('notesPrioEmpty') + '</div>';

    /* Sticky Note Cards */
    var visibleCards = (notes.cards || []).filter(matchesClient).slice().sort(function (a, b) {
      return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
    });

    var cardsHtml = visibleCards.length ? '<div class="notes-cards-grid">' + visibleCards.map(function (c) {
      var accSt = SMM.itemAccentStyle(c.color);
      return '<div class="card note-card' + (c.pinned ? ' is-pinned' : '') + '"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
        '<div class="row-between" style="margin-bottom:8px;">' +
        '<div class="row-gap">' +
        (c.tag ? '<span class="badge st-idea">' + SMM.esc(c.tag) + '</span>' : '') +
        clientPillHtml(c.clientId) +
        '</div>' +
        '<div class="row-gap">' +
        '<button class="btn btn-soft btn-xs note-pin-btn' + (c.pinned ? ' pinned' : '') + '" data-ncpin="' + SMM.esc(c.id) + '" title="' + SMM.esc(SMM.t('notesCardFieldPin')) + '">📌</button>' +
        '<button class="btn btn-soft btn-xs" data-ncedit="' + SMM.esc(c.id) + '">✎</button>' +
        '<button class="btn btn-danger-soft btn-xs" data-ncdel="' + SMM.esc(c.id) + '">×</button>' +
        '</div></div>' +
        '<h4 class="note-card-title" data-ncedit="' + SMM.esc(c.id) + '">' + SMM.esc(c.title) + '</h4>' +
        '<div class="note-card-body">' + SMM.esc(c.body || '') + '</div>' +
        '</div>';
    }).join('') + '</div>' : '<div class="empty-state">' + SMM.editable('notesCardsEmpty') + '</div>';

    var padStyle = SMM.itemAccentStyle(notes.scratchpadColor);
    var padHex = SMM.isHexColor(notes.scratchpadColor) ? notes.scratchpadColor : '#FAF7F2';
    var defaultQuickClient = clientFilter !== 'all' && clientFilter !== 'general' ? clientFilter : '';

    container.innerHTML =
      '<div class="section-header"><div>' +
      '<h2 class="section-title">' + SMM.editable('notesTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('notesSub') + '</p>' +
      '</div></div>' +

      clientChips +

      '<div class="notes-top-grid">' +
      /* Left: Priorities & Work Plan */
      '<div class="card">' +
      '<div class="row-between" style="margin-bottom:12px;">' +
      '<strong style="font-size:16px;">' + SMM.editable('notesPrioTitle') + '</strong>' +
      '<div class="type-pills">' +
      '<button class="type-pill' + (prioFilter === 'active' ? ' active' : '') + '" data-npf="active">' + SMM.esc(SMM.t('notesPrioActive')) + ' (' + activeCount + ')</button>' +
      '<button class="type-pill' + (prioFilter === 'all' ? ' active' : '') + '" data-npf="all">' + SMM.esc(SMM.t('notesPrioAll')) + ' (' + allScopedPrios.length + ')</button>' +
      '<button class="type-pill' + (prioFilter === 'done' ? ' active' : '') + '" data-npf="done">' + SMM.esc(SMM.t('notesPrioDone')) + ' (' + doneCount + ')</button>' +
      '</div></div>' +

      '<form class="notes-quick-add" id="quickPrioForm">' +
      '<input class="input" name="text" placeholder="' + SMM.esc(SMM.t('notesPrioPlaceholder')) + '" required />' +
      '<select class="select" name="priority">' + SMM.listSelectOptions('taskPriorities') + '</select>' +
      '<select class="select" name="clientId">' + clientSelectOptions(defaultQuickClient) + '</select>' +
      '<button type="submit" class="btn btn-primary btn-sm">+</button>' +
      '</form>' +

      '<div class="mt-12">' + priosHtml + '</div>' +
      '</div>' +

      /* Right: Instant Scratchpad */
      '<div class="card notes-pad-card" id="notesPadCard"' + (padStyle ? ' style="' + padStyle + '"' : '') + '>' +
      '<div class="row-between" style="margin-bottom:10px;">' +
      '<div><strong style="font-size:16px;">' + SMM.editable('notesPadTitle') + '</strong> ' +
      '<span class="small muted" id="notesPadStatus">' + SMM.esc(SMM.t('notesPadHint')) + '</span></div>' +
      '<div class="row-gap">' +
      '<label class="btn btn-soft btn-xs slide-color-label" title="' + SMM.esc(SMM.t('fieldItemColor')) + '">' +
      '<span>🎨</span><input type="color" id="notesPadColorInp" value="' + SMM.esc(padHex) + '" /></label>' +
      (SMM.isHexColor(notes.scratchpadColor) ? '<button class="btn btn-soft btn-xs" id="notesPadColorClear" title="Сбросить цвет">↺</button>' : '') +
      '</div></div>' +
      '<textarea class="textarea notes-pad-textarea" id="notesScratchpad" placeholder="' + SMM.esc(SMM.t('notesPadPlaceholder')) + '">' +
      SMM.esc(notes.scratchpad || '') + '</textarea>' +
      '</div>' +
      '</div>' +

      /* Bottom: Sticky Note Cards */
      '<div class="row-between mt-16" style="margin-bottom:12px;">' +
      '<h3 style="margin:0;font-size:17px;">' + SMM.editable('notesCardsTitle') + '</h3>' +
      '<button class="btn btn-soft btn-sm" id="notesAddCardInlineBtn">' + SMM.editable('notesAddCardBtn') + '</button>' +
      '</div>' +
      cardsHtml;

    /* Events: Client filter */
    container.querySelectorAll('[data-ncf]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        clientFilter = b.getAttribute('data-ncf');
        SMM.render();
      };
    });

    /* Events: Priority filter */
    container.querySelectorAll('[data-npf]').forEach(function (b) {
      b.onclick = function () {
        prioFilter = b.getAttribute('data-npf');
        SMM.render();
      };
    });

    /* Events: Quick-add priority */
    document.getElementById('quickPrioForm').onsubmit = function (e) {
      e.preventDefault();
      var txt = this.text.value.trim();
      if (!txt) return;
      notes.priorities.unshift({
        id: SMM.uid('np'),
        text: txt,
        priority: this.priority.value,
        clientId: this.clientId.value || '',
        due: '',
        done: false,
        color: ''
      });
      SMM.save();
      SMM.render();
    };

    /* Events: Priority row controls */
    container.querySelectorAll('[data-npchk]').forEach(function (chk) {
      chk.onchange = function () {
        var pid = chk.getAttribute('data-npchk');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) { item.done = chk.checked; SMM.save(); SMM.render(); }
      };
    });
    container.querySelectorAll('[data-npedit]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-npedit');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) openPriorityModal(item);
      };
    });
    container.querySelectorAll('[data-npdel]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-npdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          notes.priorities = notes.priorities.filter(function (x) { return x.id !== pid; });
          SMM.save();
          SMM.render();
        });
      };
    });

    /* Events: Scratchpad auto-save & color */
    var padArea = document.getElementById('notesScratchpad');
    var padStatus = document.getElementById('notesPadStatus');
    var padTimer = null;
    padArea.oninput = function () {
      notes.scratchpad = this.value;
      SMM.save();
      if (padStatus) {
        padStatus.textContent = '✓ сохранено';
        clearTimeout(padTimer);
        padTimer = setTimeout(function () {
          padStatus.textContent = SMM.t('notesPadHint');
        }, 1400);
      }
    };
    var padColorInp = document.getElementById('notesPadColorInp');
    if (padColorInp) {
      padColorInp.oninput = function () {
        notes.scratchpadColor = this.value;
        var cardEl = document.getElementById('notesPadCard');
        if (cardEl) cardEl.setAttribute('style', SMM.itemAccentStyle(this.value));
        SMM.save();
      };
      padColorInp.onchange = function () { SMM.render(); };
    }
    var padClearBtn = document.getElementById('notesPadColorClear');
    if (padClearBtn) {
      padClearBtn.onclick = function () {
        notes.scratchpadColor = '';
        SMM.save();
        SMM.render();
      };
    }

    /* Events: Note cards */
    document.getElementById('notesAddCardInlineBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openNoteCardModal(null);
    };
    container.querySelectorAll('[data-ncpin]').forEach(function (b) {
      b.onclick = function () {
        var cid = b.getAttribute('data-ncpin');
        var card = notes.cards.find(function (x) { return x.id === cid; });
        if (card) { card.pinned = !card.pinned; SMM.save(); SMM.render(); }
      };
    });
    container.querySelectorAll('[data-ncedit]').forEach(function (b) {
      b.onclick = function () {
        var cid = b.getAttribute('data-ncedit');
        var card = notes.cards.find(function (x) { return x.id === cid; });
        if (card) openNoteCardModal(card);
      };
    });
    container.querySelectorAll('[data-ncdel]').forEach(function (b) {
      b.onclick = function () {
        var cid = b.getAttribute('data-ncdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          notes.cards = notes.cards.filter(function (x) { return x.id !== cid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
