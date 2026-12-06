/* Section 4: Important Tasks & Reminders + Monthly Sorting */
(function () {
  var filter = 'all';
  var sortMode = 'date_asc';

  function openTaskForm(task, origMk, presetMk) {
    var baseMk = origMk || presetMk || SMM.monthKey();
    var isNew = !task;
    var prios = SMM.getList('taskPriorities');
    var t = task || {
      id: SMM.uid('t'),
      title: '',
      due: SMM.defaultDate(baseMk),
      priority: prios[1] ? prios[1].id : (prios[0] ? prios[0].id : 'med'),
      done: false
    };

    SMM.openModal(SMM.editable(isNew ? 'tasksModalNew' : 'tasksModalEdit'),
      '<form id="taskForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('tasksFieldTitle') + '</label>' +
      '<input class="input" name="title" value="' + SMM.esc(t.title) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('tasksFieldDue') + '</label>' +
      '<input type="date" class="input" name="due" value="' + SMM.esc(t.due) + '" /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('tasksFieldPriority') + '</label>' +
      '<select class="select" name="priority">' + SMM.listSelectOptions('taskPriorities', t.priority) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', t.color) + '</div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('taskForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      t.title = this.title.value.trim();
      t.due = this.due.value;
      t.priority = this.priority.value;
      t.color = this.color ? (this.color.value || '') : '';
      SMM.upsertMonthItem('tasks', t, 'due', isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function filterAndSort(tasks, todayStr, isDesc) {
    return tasks.filter(function (t) {
      if (filter === 'active') return !t.done;
      if (filter === 'done') return t.done;
      if (filter === 'overdue') return !t.done && t.due && t.due < todayStr;
      return true;
    }).sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      var cmp = (a.due || '9999').localeCompare(b.due || '9999');
      return isDesc ? -cmp : cmp;
    });
  }

  function renderTaskRow(t, mk, todayStr) {
    var ov = !t.done && t.due && t.due < todayStr;
    var pm = SMM.getListItem('taskPriorities', t.priority);
    var accSt = SMM.itemAccentStyle(t.color);
    return '<div class="task-row' + (ov ? ' overdue' : '') + (t.done ? ' done' : '') + '"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
      '<input type="checkbox" class="task-check" data-tchk="' + t.id + '" data-mk="' + mk + '"' + (t.done ? ' checked' : '') + ' />' +
      '<div class="item-main">' +
      '<div class="row-gap" style="margin-bottom:4px;">' +
      SMM.badgeHtml(pm.label, pm.color) +
      '<span class="badge ' + (ov ? 'st-overdue' : 'st-idea') + '">' + SMM.esc(SMM.t('tasksDuePrefix')) + ' ' +
      SMM.formatShortDate(t.due) + (ov ? ' · ' + SMM.esc(SMM.t('homeOverdueTag')) : '') + '</span>' +
      '</div>' +
      '<div class="task-text"><strong>' + SMM.esc(t.title) + '</strong></div>' +
      '</div>' +
      '<div class="row-gap">' +
      '<button class="btn btn-soft btn-xs" data-tedit="' + t.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button>' +
      '<button class="btn btn-danger-soft btn-xs" data-tdel="' + t.id + '" data-mk="' + mk + '">×</button>' +
      '</div></div>';
  }

  SMM.sections.tasks = function (container) {
    var curMk = SMM.monthKey();
    var md = SMM.getMonthData();
    var todayStr = new Date().toISOString().slice(0, 10);
    var byMonth = sortMode === 'month_asc' || sortMode === 'month_desc';
    var isDesc = sortMode === 'date_desc' || sortMode === 'month_desc';

    SMM.setQuickAction('<button class="btn btn-primary" id="addTaskBtn">' + SMM.editable('tasksAddBtn') + '</button>');
    document.getElementById('addTaskBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openTaskForm(null);
    };

    var allMonths = SMM.getAllMonths(sortMode === 'month_desc' ? 'desc' : 'asc');
    var scopeTasks = [];
    if (byMonth) {
      allMonths.forEach(function (m) { scopeTasks = scopeTasks.concat(m.data.tasks || []); });
    } else {
      scopeTasks = md.tasks || [];
    }

    var overdueCount = scopeTasks.filter(function (t) { return !t.done && t.due && t.due < todayStr; }).length;
    var activeCount = scopeTasks.filter(function (t) { return !t.done; }).length;

    var filters = [
      { id: 'all', key: 'tasksFilterAll', count: ' (' + scopeTasks.length + ')' },
      { id: 'active', key: 'tasksFilterActive', count: ' (' + activeCount + ')' },
      { id: 'overdue', key: 'tasksFilterOverdue', count: ' (' + overdueCount + ')' },
      { id: 'done', key: 'tasksFilterDone', count: '' }
    ];

    var bodyHtml = '';
    if (byMonth) {
      bodyHtml = allMonths.map(function (m) {
        var list = filterAndSort(m.data.tasks || [], todayStr, isDesc);
        return '<div class="month-group">' +
          '<div class="month-heading">' +
          '<div class="month-heading-title"><h3>' + SMM.esc(m.label) + '</h3>' +
          '<span class="month-meta-pill">' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-tadd-mk="' + m.mk + '">+ ' + SMM.esc(SMM.t('btnAdd')) + '</button>' +
          '<button class="btn btn-soft btn-xs" data-jump-mk="' + m.mk + '">' + SMM.esc(SMM.t('monthOpenBtn')) + '</button>' +
          '</div></div>' +
          (list.length ? list.map(function (t) { return renderTaskRow(t, m.mk, todayStr); }).join('')
            : '<div class="empty-state small">' + SMM.editable('tasksEmpty') + '</div>') +
          '</div>';
      }).join('');
    } else {
      var list = filterAndSort(md.tasks || [], todayStr, isDesc);
      bodyHtml = list.length
        ? list.map(function (t) { return renderTaskRow(t, curMk, todayStr); }).join('')
        : '<div class="empty-state">' + SMM.editable('tasksEmpty') + '</div>';
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('tasksTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('tasksSub') + '</p></div>' +
      SMM.sortSelectHtml('tasksSortSelect', sortMode) + '</div>' +
      '<div class="weeks-strip">' +
      filters.map(function (f) {
        return '<button class="week-chip' + (filter === f.id ? ' active' : '') +
          '" data-tf="' + f.id + '">' + SMM.editable(f.key) + f.count + '</button>';
      }).join('') + '</div>' +
      bodyHtml;

    var sortEl = document.getElementById('tasksSortSelect');
    if (sortEl) sortEl.onchange = function () { sortMode = this.value; SMM.render(); };

    container.querySelectorAll('[data-tf]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        filter = b.getAttribute('data-tf');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-jump-mk]').forEach(function (b) {
      b.onclick = function () { sortMode = 'date_asc'; SMM.jumpToMonthKey(b.getAttribute('data-jump-mk')); };
    });
    container.querySelectorAll('[data-tadd-mk]').forEach(function (b) {
      b.onclick = function () { openTaskForm(null, null, b.getAttribute('data-tadd-mk')); };
    });
    container.querySelectorAll('[data-tchk]').forEach(function (chk) {
      chk.onchange = function () {
        var hit = SMM.findMonthItem('tasks', chk.getAttribute('data-tchk'), chk.getAttribute('data-mk'));
        if (hit) { hit.item.done = chk.checked; SMM.save(); SMM.render(); }
      };
    });
    container.querySelectorAll('[data-tedit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('tasks', b.getAttribute('data-tedit'), b.getAttribute('data-mk'));
        if (hit) openTaskForm(hit.item, hit.mk);
      };
    });
    container.querySelectorAll('[data-tdel]').forEach(function (b) {
      b.onclick = function () {
        var tid = b.getAttribute('data-tdel');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('tasks', tid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
