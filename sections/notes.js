/* Personal Workspace: Daily Work Planner, Inline Priorities List & Notes */
(function () {
  var WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  var WEEKDAYS_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
  var MONTHS_GEN = [
    'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
    'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'
  ];

  function localDateStr(d) {
    var dt = d instanceof Date ? d : new Date();
    return dt.getFullYear() + '-' +
      String(dt.getMonth() + 1).padStart(2, '0') + '-' +
      String(dt.getDate()).padStart(2, '0');
  }

  function parseLocalDate(str) {
    var parts = String(str || '').split('-');
    if (parts.length !== 3) return new Date();
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }

  function shiftDate(str, deltaDays) {
    var dt = parseLocalDate(str);
    dt.setDate(dt.getDate() + deltaDays);
    return localDateStr(dt);
  }

  function formatDayHeading(str) {
    var dt = parseLocalDate(str);
    return WEEKDAYS_FULL[dt.getDay()] + ', ' + dt.getDate() + ' ' + MONTHS_GEN[dt.getMonth()];
  }

  function formatShortDayTag(str) {
    var today = localDateStr();
    if (str === today) return 'Сегодня';
    if (str === shiftDate(today, 1)) return 'Завтра';
    if (str === shiftDate(today, -1)) return 'Вчера';
    return '';
  }

  function weekDatesFor(str) {
    var dt = parseLocalDate(str);
    var dow = (dt.getDay() + 6) % 7; // Mon=0..Sun=6
    var mon = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() - dow);
    var arr = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      arr.push({
        key: localDateStr(d),
        wd: WEEKDAYS_SHORT[i],
        dayNum: d.getDate()
      });
    }
    return arr;
  }

  var selectedDate = localDateStr();
  var dayMode = 'day'; // 'day' | 'all'
  var clientFilter = 'all'; // 'all' | 'general' | client.id
  var prioFilter = 'all'; // 'all' | 'active' | 'done'
  var orderMode = 'manual'; // 'manual' | 'priority'
  var focusItemId = null;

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

  function itemDateKey(p, fallbackToday) {
    return p.date || p.due || fallbackToday || localDateStr();
  }

  function priorityRank(prioId) {
    var list = SMM.getList('taskPriorities');
    var idx = list.findIndex(function (x) { return x.id === prioId || x.label === prioId; });
    return idx === -1 ? 99 : idx;
  }

  function priorityPillStyle(prioId) {
    var pm = SMM.getListItem('taskPriorities', prioId);
    var hex = pm && pm.color ? pm.color : '#8C7E75';
    return 'background:' + SMM.hexToSoftBg(hex, 0.16) + ';color:' + SMM.esc(hex) + ';border-color:' + SMM.hexToSoftBg(hex, 0.42) + ';';
  }

  function autoResizeTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.max(26, el.scrollHeight) + 'px';
  }

  function openPriorityModal(item) {
    var notes = SMM.getNotes();
    var isNew = !item;
    var prios = SMM.getList('taskPriorities');
    var p = item || {
      id: SMM.uid('np'),
      date: selectedDate,
      time: '',
      text: '',
      priority: prios[1] ? prios[1].id : (prios[0] ? prios[0].id : 'med'),
      clientId: clientFilter !== 'all' && clientFilter !== 'general' ? clientFilter : '',
      due: selectedDate,
      done: false,
      color: ''
    };

    SMM.openModal(SMM.editable(isNew ? 'notesPrioModalNew' : 'notesPrioModalEdit'),
      '<form id="notePrioForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('notesPrioFieldText') + '</label>' +
      '<textarea class="textarea" name="text" rows="3" required>' + SMM.esc(p.text) + '</textarea></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('notesPrioFieldDue') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(p.date || p.due || selectedDate) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">Время / пометка</label>' +
      '<input class="input" name="time" value="' + SMM.esc(p.time || '') + '" placeholder="10:00, до обеда..." /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('tasksFieldPriority') + '</label>' +
      '<select class="select" name="priority">' + SMM.listSelectOptions('taskPriorities', p.priority) + '</select></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('notesPrioFieldClient') + '</label>' +
      '<select class="select" name="clientId">' + clientSelectOptions(p.clientId) + '</select></div>' +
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
      p.date = this.date.value || selectedDate;
      p.due = p.date;
      p.time = this.time.value.trim();
      p.priority = this.priority.value;
      p.clientId = this.clientId.value || '';
      p.color = this.color ? (this.color.value || '') : '';
      if (isNew) {
        notes.priorities.push(p);
        selectedDate = p.date;
      }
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

  function renderPlanItemRow(p, todayStr, showDateBadge, canReorder, idx, totalCount) {
    var dKey = itemDateKey(p, todayStr);
    var ov = !p.done && dKey < todayStr;
    var accSt = SMM.itemAccentStyle(p.color);
    var itemColorHex = SMM.isHexColor(p.color) ? p.color : '#C87B87';
    var clientObj = findClient(p.clientId);
    var clientDot = clientObj
      ? '<span class="client-dot" style="background:' + SMM.esc(clientObj.accent || '#C87B87') + ';"></span>'
      : '';

    return '<div class="daily-item-row' + (ov ? ' overdue' : '') + (p.done ? ' done' : '') + '" data-item-row="' + SMM.esc(p.id) + '"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
      '<div class="daily-item-left">' +
      '<input type="checkbox" class="task-check" data-npchk="' + SMM.esc(p.id) + '"' + (p.done ? ' checked' : '') + ' />' +
      (canReorder
        ? '<div class="daily-reorder">' +
          '<button type="button" class="daily-ord-btn" data-npmove="' + SMM.esc(p.id) + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + ' title="Выше">↑</button>' +
          '<button type="button" class="daily-ord-btn" data-npmove="' + SMM.esc(p.id) + '" data-dir="1"' + (idx === totalCount - 1 ? ' disabled' : '') + ' title="Ниже">↓</button>' +
          '</div>'
        : '') +
      '</div>' +
      '<div class="daily-item-body">' +
      '<textarea class="daily-item-text" rows="1" data-nptext="' + SMM.esc(p.id) + '" placeholder="Опиши задачу...">' + SMM.esc(p.text || '') + '</textarea>' +
      '<div class="daily-item-meta">' +
      '<select class="daily-pill-select daily-prio-select" data-npprio="' + SMM.esc(p.id) + '" style="' + priorityPillStyle(p.priority) + '" title="Приоритет">' +
      SMM.listSelectOptions('taskPriorities', p.priority) +
      '</select>' +
      '<span class="daily-client-wrap">' + clientDot +
      '<select class="daily-pill-select daily-client-select" data-npclient="' + SMM.esc(p.id) + '" title="Клиент">' +
      clientSelectOptions(p.clientId) +
      '</select></span>' +
      '<input type="text" class="daily-time-input" data-nptime="' + SMM.esc(p.id) + '" value="' + SMM.esc(p.time || '') + '" placeholder="Время / заметка" />' +
      (showDateBadge
        ? '<button type="button" class="badge ' + (ov ? 'st-overdue' : 'st-idea') + ' daily-date-jump" data-jumpday="' + SMM.esc(dKey) + '">' +
          SMM.formatShortDate(dKey) + (ov ? ' · ' + SMM.esc(SMM.t('homeOverdueTag')) : '') + '</button>'
        : '') +
      '<div class="daily-item-actions">' +
      '<label class="daily-mini-btn slide-color-label" title="Цвет пункта"><span>🎨</span>' +
      '<input type="color" data-npcolor="' + SMM.esc(p.id) + '" value="' + SMM.esc(itemColorHex) + '" /></label>' +
      (SMM.isHexColor(p.color) ? '<button type="button" class="daily-mini-btn" data-npcolorclear="' + SMM.esc(p.id) + '" title="Сбросить цвет">↺</button>' : '') +
      '<button type="button" class="daily-mini-btn" data-npnextday="' + SMM.esc(p.id) + '" title="Перенести на следующий день">→ +1д</button>' +
      '<button type="button" class="daily-mini-btn" data-npedit="' + SMM.esc(p.id) + '" title="Изменить дату / детали">✎</button>' +
      '<button type="button" class="daily-mini-btn danger" data-npdel="' + SMM.esc(p.id) + '" title="Удалить">×</button>' +
      '</div></div></div></div>';
  }

  SMM.sections.notes = function (container) {
    var notes = SMM.getNotes();
    if (!notes.dailyNotes || typeof notes.dailyNotes !== 'object') notes.dailyNotes = {};
    var todayStr = localDateStr();

    if (clientFilter !== 'all' && clientFilter !== 'general' && !findClient(clientFilter)) {
      clientFilter = 'all';
    }

    (notes.priorities || []).forEach(function (p) {
      if (!p.date) p.date = p.due || todayStr;
      if (typeof p.time !== 'string') p.time = '';
    });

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
      '<div class="weeks-strip" style="margin-bottom:12px;">' +
      '<button class="week-chip' + (clientFilter === 'all' ? ' active' : '') + '" data-ncf="all">' + SMM.editable('notesFilterAll') + '</button>' +
      '<button class="week-chip' + (clientFilter === 'general' ? ' active' : '') + '" data-ncf="general">' + SMM.editable('notesFilterGeneral') + '</button>' +
      (SMM.state.clients || []).map(function (c) {
        return '<button class="week-chip' + (clientFilter === c.id ? ' active' : '') + '" data-ncf="' + SMM.esc(c.id) + '">' +
          '<span class="client-dot" style="background:' + SMM.esc(c.accent) + ';display:inline-block;margin-right:6px;vertical-align:middle;"></span>' +
          SMM.esc(c.name) + '</button>';
      }).join('') +
      '</div>';

    /* Unfinished items from past days */
    var overdueItems = (notes.priorities || []).filter(function (p) {
      return !p.done && itemDateKey(p, todayStr) < todayStr && matchesClient(p);
    });

    /* 7-day strip for selectedDate's week */
    var weekDays = weekDatesFor(selectedDate);
    var weekStripHtml = '<div class="daily-week-strip">' + weekDays.map(function (d) {
      var dayItems = (notes.priorities || []).filter(function (p) {
        return itemDateKey(p, todayStr) === d.key && matchesClient(p);
      });
      var activeCnt = dayItems.filter(function (p) { return !p.done; }).length;
      var totalCnt = dayItems.length;
      var hasNote = !!(notes.dailyNotes[d.key] && notes.dailyNotes[d.key].text && notes.dailyNotes[d.key].text.trim());
      var isSel = dayMode === 'day' && d.key === selectedDate;
      var isToday = d.key === todayStr;
      var statusBadge = activeCnt > 0
        ? '<span class="daily-day-badge">' + activeCnt + '</span>'
        : (totalCnt > 0 ? '<span class="daily-day-badge done">✓</span>' : (hasNote ? '<span class="daily-day-dot"></span>' : ''));
      return '<button type="button" class="daily-day-chip' + (isSel ? ' active' : '') + (isToday ? ' is-today' : '') + '" data-pickday="' + d.key + '">' +
        '<span class="daily-day-wd">' + d.wd + '</span>' +
        '<span class="daily-day-num">' + d.dayNum + '</span>' +
        statusBadge +
        '</button>';
    }).join('') + '</div>';

    /* Day switcher bar */
    var dayTag = formatShortDayTag(selectedDate);
    var dayNavHtml =
      '<div class="card daily-nav-card">' +
      '<div class="row-between" style="gap:10px;">' +
      '<div class="row-gap">' +
      '<button type="button" class="btn btn-soft btn-sm" id="dailyPrevBtn" title="Предыдущий день">←</button>' +
      '<div class="daily-date-display">' +
      '<strong>' + SMM.esc(formatDayHeading(selectedDate)) + '</strong>' +
      (dayTag ? '<span class="badge st-ready">' + SMM.esc(dayTag) + '</span>' : '') +
      '<input type="date" class="daily-date-picker" id="dailyDateInput" value="' + SMM.esc(selectedDate) + '" title="Выбрать любую дату" />' +
      '</div>' +
      '<button type="button" class="btn btn-soft btn-sm" id="dailyNextBtn" title="Следующий день">→</button>' +
      (selectedDate !== todayStr || dayMode !== 'day'
        ? '<button type="button" class="btn btn-soft btn-sm" id="dailyTodayBtn">' + SMM.editable('notesTodayBtn') + '</button>'
        : '') +
      '</div>' +
      '<div class="type-pills">' +
      '<button type="button" class="type-pill' + (dayMode === 'day' ? ' active' : '') + '" data-dmode="day">' + SMM.editable('notesDayModeDay') + '</button>' +
      '<button type="button" class="type-pill' + (dayMode === 'all' ? ' active' : '') + '" data-dmode="all">' + SMM.editable('notesDayModeAll') + '</button>' +
      '</div>' +
      '</div>' +
      weekStripHtml +
      (overdueItems.length
        ? '<div class="daily-overdue-bar">' +
          '<span>⏳ Незакрытые дела за прошлые дни: <strong>' + overdueItems.length + '</strong></span>' +
          '<button type="button" class="btn btn-soft btn-xs" id="carryOverTodayBtn">Перенести на сегодня</button>' +
          '</div>'
        : '') +
      '</div>';

    /* Scoped plan items */
    var allScopedPrios = (notes.priorities || []).filter(function (p) {
      if (!matchesClient(p)) return false;
      if (dayMode === 'day') return itemDateKey(p, todayStr) === selectedDate;
      return true;
    });
    var activeCount = allScopedPrios.filter(function (p) { return !p.done; }).length;
    var doneCount = allScopedPrios.filter(function (p) { return p.done; }).length;

    var visiblePrios = allScopedPrios.filter(function (p) {
      if (prioFilter === 'active') return !p.done;
      if (prioFilter === 'done') return p.done;
      return true;
    });

    if (orderMode === 'priority') {
      visiblePrios = visiblePrios.slice().sort(function (a, b) {
        if (a.done !== b.done) return a.done ? 1 : -1;
        var ra = priorityRank(a.priority);
        var rb = priorityRank(b.priority);
        if (ra !== rb) return ra - rb;
        return itemDateKey(a, todayStr).localeCompare(itemDateKey(b, todayStr));
      });
    }

    var listHtml = '';
    if (!visiblePrios.length) {
      listHtml = '<div class="empty-state small">' + SMM.editable('notesPrioEmpty') + '</div>';
    } else if (dayMode === 'all') {
      var groups = {};
      visiblePrios.forEach(function (p) {
        var dk = itemDateKey(p, todayStr);
        if (!groups[dk]) groups[dk] = [];
        groups[dk].push(p);
      });
      var sortedDays = Object.keys(groups).sort(function (a, b) { return a.localeCompare(b); });
      listHtml = sortedDays.map(function (dk) {
        var tag = formatShortDayTag(dk);
        return '<div class="daily-all-group">' +
          '<div class="daily-all-group-head">' +
          '<button type="button" class="daily-group-link" data-jumpday="' + dk + '">' +
          '<strong>' + SMM.esc(formatDayHeading(dk)) + '</strong>' +
          (tag ? ' <span class="badge st-ready">' + SMM.esc(tag) + '</span>' : '') +
          '</button>' +
          '<span class="small muted">' + groups[dk].length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span>' +
          '</div>' +
          groups[dk].map(function (p, i) {
            return renderPlanItemRow(p, todayStr, false, false, i, groups[dk].length);
          }).join('') +
          '</div>';
      }).join('');
    } else {
      var canReorder = orderMode === 'manual' && prioFilter === 'all' && clientFilter === 'all';
      listHtml = visiblePrios.map(function (p, i) {
        return renderPlanItemRow(p, todayStr, false, canReorder, i, visiblePrios.length);
      }).join('');
    }

    /* Daily note for selectedDate */
    var dayNoteObj = notes.dailyNotes[selectedDate] || { text: '', color: '' };
    var dayNoteStyle = SMM.itemAccentStyle(dayNoteObj.color);
    var dayNoteHex = SMM.isHexColor(dayNoteObj.color) ? dayNoteObj.color : '#FAF7F2';

    /* General scratchpad */
    var padStyle = SMM.itemAccentStyle(notes.scratchpadColor);
    var padHex = SMM.isHexColor(notes.scratchpadColor) ? notes.scratchpadColor : '#FAF7F2';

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

    var defaultQuickClient = clientFilter !== 'all' && clientFilter !== 'general' ? clientFilter : '';
    var priosList = SMM.getList('taskPriorities');
    var defaultPrioId = priosList[1] ? priosList[1].id : (priosList[0] ? priosList[0].id : 'med');

    container.innerHTML =
      '<div class="section-header"><div>' +
      '<h2 class="section-title">' + SMM.editable('notesTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('notesSub') + '</p>' +
      '</div></div>' +

      clientChips +
      dayNavHtml +

      '<div class="notes-top-grid mt-12">' +
      /* Left: Daily Interactive Checklist & Multi-Line List Composer */
      '<div class="card">' +
      '<div class="row-between" style="margin-bottom:12px;gap:8px;">' +
      '<div class="row-gap">' +
      '<strong style="font-size:16px;">' + SMM.editable('notesPrioTitle') + '</strong>' +
      (allScopedPrios.length
        ? '<span class="badge st-idea">' + doneCount + ' / ' + allScopedPrios.length + '</span>'
        : '') +
      '</div>' +
      '<div class="row-gap">' +
      '<div class="type-pills">' +
      '<button type="button" class="type-pill' + (orderMode === 'manual' ? ' active' : '') + '" data-ord="manual">' + SMM.editable('notesOrderManual') + '</button>' +
      '<button type="button" class="type-pill' + (orderMode === 'priority' ? ' active' : '') + '" data-ord="priority">' + SMM.editable('notesOrderPriority') + '</button>' +
      '</div>' +
      '<div class="type-pills">' +
      '<button type="button" class="type-pill' + (prioFilter === 'all' ? ' active' : '') + '" data-npf="all">' + SMM.esc(SMM.t('notesPrioAll')) + ' (' + allScopedPrios.length + ')</button>' +
      '<button type="button" class="type-pill' + (prioFilter === 'active' ? ' active' : '') + '" data-npf="active">' + SMM.esc(SMM.t('notesPrioActive')) + ' (' + activeCount + ')</button>' +
      '<button type="button" class="type-pill' + (prioFilter === 'done' ? ' active' : '') + '" data-npf="done">' + SMM.esc(SMM.t('notesPrioDone')) + ' (' + doneCount + ')</button>' +
      '</div>' +
      '</div></div>' +

      '<div class="daily-list">' + listHtml + '</div>' +

      /* Multi-line list composer — NOT a cramped 1-line bar */
      '<form class="daily-composer" id="dailyListComposer">' +
      '<textarea class="textarea daily-composer-area" name="lines" rows="4" placeholder="' + SMM.esc(SMM.t('notesPrioPlaceholder')) + '"></textarea>' +
      '<div class="daily-composer-bar">' +
      '<div class="row-gap">' +
      '<select class="select daily-comp-select" name="priority" title="Приоритет по умолчанию">' + SMM.listSelectOptions('taskPriorities', defaultPrioId) + '</select>' +
      '<select class="select daily-comp-select" name="clientId" title="Клиент по умолчанию">' + clientSelectOptions(defaultQuickClient) + '</select>' +
      '</div>' +
      '<div class="row-gap">' +
      '<button type="button" class="btn btn-soft btn-sm" id="dailyAddBlankRowBtn">' + SMM.editable('notesAddRowBtn') + '</button>' +
      '<button type="submit" class="btn btn-primary btn-sm">' + SMM.editable('notesAddListBtn') + '</button>' +
      '</div>' +
      '</div>' +
      '</form>' +
      '</div>' +

      /* Right: Daily Note + Persistent General Scratchpad */
      '<div class="notes-right-col">' +
      '<div class="card notes-pad-card" id="dailyNoteCard"' + (dayNoteStyle ? ' style="' + dayNoteStyle + '"' : '') + '>' +
      '<div class="row-between" style="margin-bottom:8px;">' +
      '<div><strong style="font-size:15px;">' + SMM.editable('notesDailyNoteTitle') + '</strong> ' +
      '<span class="small muted" id="dailyNoteStatus">' + SMM.formatShortDate(selectedDate) + '</span></div>' +
      '<div class="row-gap">' +
      '<label class="btn btn-soft btn-xs slide-color-label" title="' + SMM.esc(SMM.t('fieldItemColor')) + '">' +
      '<span>🎨</span><input type="color" id="dailyNoteColorInp" value="' + SMM.esc(dayNoteHex) + '" /></label>' +
      (SMM.isHexColor(dayNoteObj.color) ? '<button class="btn btn-soft btn-xs" id="dailyNoteColorClear" title="Сбросить цвет">↺</button>' : '') +
      '</div></div>' +
      '<textarea class="textarea notes-day-textarea" id="dailyNoteArea" placeholder="' + SMM.esc(SMM.t('notesDailyNotePlaceholder')) + '">' +
      SMM.esc(dayNoteObj.text || '') + '</textarea>' +
      '</div>' +

      '<div class="card notes-pad-card" id="notesPadCard"' + (padStyle ? ' style="' + padStyle + '"' : '') + '>' +
      '<div class="row-between" style="margin-bottom:8px;">' +
      '<div><strong style="font-size:15px;">' + SMM.editable('notesPadTitle') + '</strong> ' +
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
      '</div>' +

      /* Bottom: Sticky Note Cards */
      '<div class="row-between mt-16" style="margin-bottom:12px;">' +
      '<h3 style="margin:0;font-size:17px;">' + SMM.editable('notesCardsTitle') + '</h3>' +
      '<button class="btn btn-soft btn-sm" id="notesAddCardInlineBtn">' + SMM.editable('notesAddCardBtn') + '</button>' +
      '</div>' +
      cardsHtml;

    /* Auto-resize all inline task textareas & focus newly added blank item */
    container.querySelectorAll('.daily-item-text').forEach(function (ta) {
      autoResizeTextarea(ta);
      if (focusItemId && ta.getAttribute('data-nptext') === focusItemId) {
        ta.focus();
        focusItemId = null;
      }
    });

    /* Events: Day navigation */
    document.getElementById('dailyPrevBtn').onclick = function () {
      dayMode = 'day';
      selectedDate = shiftDate(selectedDate, -1);
      SMM.render();
    };
    document.getElementById('dailyNextBtn').onclick = function () {
      dayMode = 'day';
      selectedDate = shiftDate(selectedDate, 1);
      SMM.render();
    };
    document.getElementById('dailyDateInput').onchange = function () {
      if (this.value) {
        dayMode = 'day';
        selectedDate = this.value;
        SMM.render();
      }
    };
    var todayBtn = document.getElementById('dailyTodayBtn');
    if (todayBtn) {
      todayBtn.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        dayMode = 'day';
        selectedDate = todayStr;
        SMM.render();
      };
    }
    container.querySelectorAll('[data-pickday]').forEach(function (b) {
      b.onclick = function () {
        dayMode = 'day';
        selectedDate = b.getAttribute('data-pickday');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-jumpday]').forEach(function (b) {
      b.onclick = function () {
        dayMode = 'day';
        selectedDate = b.getAttribute('data-jumpday');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-dmode]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        dayMode = b.getAttribute('data-dmode');
        SMM.render();
      };
    });
    var carryBtn = document.getElementById('carryOverTodayBtn');
    if (carryBtn) {
      carryBtn.onclick = function () {
        overdueItems.forEach(function (p) {
          p.date = todayStr;
          p.due = todayStr;
        });
        selectedDate = todayStr;
        dayMode = 'day';
        SMM.save();
        SMM.render();
      };
    }

    /* Events: Client filter, order & status filter */
    container.querySelectorAll('[data-ncf]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        clientFilter = b.getAttribute('data-ncf');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-ord]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        orderMode = b.getAttribute('data-ord');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-npf]').forEach(function (b) {
      b.onclick = function () {
        prioFilter = b.getAttribute('data-npf');
        SMM.render();
      };
    });

    /* Events: Multi-line list composer */
    var composerForm = document.getElementById('dailyListComposer');
    composerForm.onsubmit = function (e) {
      e.preventDefault();
      var raw = this.lines.value || '';
      var lines = raw.split(/\r?\n/).map(function (ln) {
        return ln.replace(/^\s*(?:[-•*–—]|\d+[.)])\s*/, '').trim();
      }).filter(Boolean);
      if (!lines.length) {
        this.lines.focus();
        return;
      }
      var defPrio = this.priority.value;
      var defClient = this.clientId.value || '';
      var targetDate = selectedDate;
      lines.forEach(function (lineText) {
        notes.priorities.push({
          id: SMM.uid('np'),
          date: targetDate,
          due: targetDate,
          time: '',
          text: lineText,
          priority: defPrio,
          clientId: defClient,
          done: false,
          color: ''
        });
      });
      SMM.save();
      SMM.render();
    };

    document.getElementById('dailyAddBlankRowBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      var newItem = {
        id: SMM.uid('np'),
        date: selectedDate,
        due: selectedDate,
        time: '',
        text: '',
        priority: composerForm.priority.value,
        clientId: composerForm.clientId.value || '',
        done: false,
        color: ''
      };
      notes.priorities.push(newItem);
      dayMode = 'day';
      if (prioFilter === 'done') prioFilter = 'all';
      focusItemId = newItem.id;
      SMM.save();
      SMM.render();
    };

    /* Events: Inline editing directly inside the list */
    container.querySelectorAll('[data-nptext]').forEach(function (ta) {
      ta.oninput = function () {
        autoResizeTextarea(this);
        var pid = this.getAttribute('data-nptext');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) {
          item.text = this.value;
          SMM.save();
        }
      };
    });
    container.querySelectorAll('[data-nptime]').forEach(function (inp) {
      inp.oninput = function () {
        var pid = this.getAttribute('data-nptime');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) {
          item.time = this.value;
          SMM.save();
        }
      };
    });
    container.querySelectorAll('[data-npprio]').forEach(function (sel) {
      sel.onchange = function () {
        var pid = this.getAttribute('data-npprio');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) {
          item.priority = this.value;
          SMM.save();
          if (orderMode === 'priority') {
            SMM.render();
          } else {
            this.setAttribute('style', priorityPillStyle(item.priority));
          }
        }
      };
    });
    container.querySelectorAll('[data-npclient]').forEach(function (sel) {
      sel.onchange = function () {
        var pid = this.getAttribute('data-npclient');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) {
          item.clientId = this.value || '';
          SMM.save();
          SMM.render();
        }
      };
    });
    container.querySelectorAll('[data-npchk]').forEach(function (chk) {
      chk.onchange = function () {
        var pid = chk.getAttribute('data-npchk');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) { item.done = chk.checked; SMM.save(); SMM.render(); }
      };
    });
    container.querySelectorAll('[data-npcolor]').forEach(function (inp) {
      inp.oninput = function () {
        var pid = this.getAttribute('data-npcolor');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) {
          item.color = this.value;
          var rowEl = container.querySelector('[data-item-row="' + pid + '"]');
          if (rowEl) rowEl.setAttribute('style', SMM.itemAccentStyle(this.value));
          SMM.save();
        }
      };
      inp.onchange = function () { SMM.render(); };
    });
    container.querySelectorAll('[data-npcolorclear]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-npcolorclear');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) { item.color = ''; SMM.save(); SMM.render(); }
      };
    });
    container.querySelectorAll('[data-npnextday]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-npnextday');
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item) {
          var nextD = shiftDate(itemDateKey(item, todayStr), 1);
          item.date = nextD;
          item.due = nextD;
          SMM.save();
          SMM.render();
        }
      };
    });
    container.querySelectorAll('[data-npmove]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-npmove');
        var dir = Number(b.getAttribute('data-dir')) || 0;
        var dayIndices = [];
        notes.priorities.forEach(function (p, idx) {
          if (itemDateKey(p, todayStr) === selectedDate) dayIndices.push(idx);
        });
        var pos = dayIndices.findIndex(function (idx) { return notes.priorities[idx].id === pid; });
        var swapPos = pos + dir;
        if (pos !== -1 && swapPos >= 0 && swapPos < dayIndices.length) {
          var iA = dayIndices[pos];
          var iB = dayIndices[swapPos];
          var tmp = notes.priorities[iA];
          notes.priorities[iA] = notes.priorities[iB];
          notes.priorities[iB] = tmp;
          SMM.save();
          SMM.render();
        }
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
        var item = notes.priorities.find(function (x) { return x.id === pid; });
        if (item && !String(item.text || '').trim()) {
          notes.priorities = notes.priorities.filter(function (x) { return x.id !== pid; });
          SMM.save();
          SMM.render();
          return;
        }
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          notes.priorities = notes.priorities.filter(function (x) { return x.id !== pid; });
          SMM.save();
          SMM.render();
        });
      };
    });

    /* Events: Daily Note auto-save & color */
    var dayArea = document.getElementById('dailyNoteArea');
    var dayStatus = document.getElementById('dailyNoteStatus');
    var dayTimer = null;
    dayArea.oninput = function () {
      if (!notes.dailyNotes[selectedDate]) notes.dailyNotes[selectedDate] = { text: '', color: '' };
      notes.dailyNotes[selectedDate].text = this.value;
      SMM.save();
      if (dayStatus) {
        dayStatus.textContent = '✓ сохранено';
        clearTimeout(dayTimer);
        dayTimer = setTimeout(function () {
          dayStatus.textContent = SMM.formatShortDate(selectedDate);
        }, 1200);
      }
    };
    var dayColorInp = document.getElementById('dailyNoteColorInp');
    if (dayColorInp) {
      dayColorInp.oninput = function () {
        if (!notes.dailyNotes[selectedDate]) notes.dailyNotes[selectedDate] = { text: '', color: '' };
        notes.dailyNotes[selectedDate].color = this.value;
        var cardEl = document.getElementById('dailyNoteCard');
        if (cardEl) cardEl.setAttribute('style', SMM.itemAccentStyle(this.value));
        SMM.save();
      };
      dayColorInp.onchange = function () { SMM.render(); };
    }
    var dayClearBtn = document.getElementById('dailyNoteColorClear');
    if (dayClearBtn) {
      dayClearBtn.onclick = function () {
        if (notes.dailyNotes[selectedDate]) notes.dailyNotes[selectedDate].color = '';
        SMM.save();
        SMM.render();
      };
    }

    /* Events: General Scratchpad auto-save & color */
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

    /* Events: Sticky Note cards */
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
