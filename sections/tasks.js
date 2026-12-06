/* Section 4: Important Tasks & Reminders */
(function () {
  var filter = 'all';

  function openTaskForm(task) {
    var md = SMM.getMonthData();
    var isNew = !task;
    var prios = SMM.getList('taskPriorities');
    var t = task || {
      id: SMM.uid('t'),
      title: '',
      due: SMM.defaultDate(),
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
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    document.getElementById('taskForm').onsubmit = function (e) {
      e.preventDefault();
      t.title = this.title.value.trim();
      t.due = this.due.value;
      t.priority = this.priority.value;
      if (isNew) md.tasks.push(t);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.tasks = function (container) {
    var md = SMM.getMonthData();
    var todayStr = new Date().toISOString().slice(0, 10);

    SMM.setQuickAction('<button class="btn btn-primary" id="addTaskBtn">' + SMM.editable('tasksAddBtn') + '</button>');
    document.getElementById('addTaskBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openTaskForm(null);
    };

    var overdueCount = md.tasks.filter(function (t) { return !t.done && t.due && t.due < todayStr; }).length;
    var activeCount = md.tasks.filter(function (t) { return !t.done; }).length;

    var list = md.tasks.filter(function (t) {
      if (filter === 'active') return !t.done;
      if (filter === 'done') return t.done;
      if (filter === 'overdue') return !t.done && t.due && t.due < todayStr;
      return true;
    }).sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return (a.due || '9999').localeCompare(b.due || '9999');
    });

    var filters = [
      { id: 'all', key: 'tasksFilterAll', count: ' (' + md.tasks.length + ')' },
      { id: 'active', key: 'tasksFilterActive', count: ' (' + activeCount + ')' },
      { id: 'overdue', key: 'tasksFilterOverdue', count: ' (' + overdueCount + ')' },
      { id: 'done', key: 'tasksFilterDone', count: '' }
    ];

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('tasksTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('tasksSub') + '</p></div></div>' +
      '<div class="weeks-strip">' +
      filters.map(function (f) {
        return '<button class="week-chip' + (filter === f.id ? ' active' : '') +
          '" data-tf="' + f.id + '">' + SMM.editable(f.key) + f.count + '</button>';
      }).join('') + '</div>' +
      (list.length ? list.map(function (t) {
        var ov = !t.done && t.due && t.due < todayStr;
        var pm = SMM.getListItem('taskPriorities', t.priority);
        return '<div class="task-row' + (ov ? ' overdue' : '') + (t.done ? ' done' : '') + '">' +
          '<input type="checkbox" class="task-check" data-tchk="' + t.id + '"' + (t.done ? ' checked' : '') + ' />' +
          '<div class="item-main">' +
          '<div class="row-gap" style="margin-bottom:4px;">' +
          SMM.badgeHtml(pm.label, pm.color) +
          '<span class="badge ' + (ov ? 'st-overdue' : 'st-idea') + '">' + SMM.esc(SMM.t('tasksDuePrefix')) + ' ' +
          SMM.formatShortDate(t.due) + (ov ? ' · ' + SMM.esc(SMM.t('homeOverdueTag')) : '') + '</span>' +
          '</div>' +
          '<div class="task-text"><strong>' + SMM.esc(t.title) + '</strong></div>' +
          '</div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-tedit="' + t.id + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button>' +
          '<button class="btn btn-danger-soft btn-xs" data-tdel="' + t.id + '">×</button>' +
          '</div></div>';
      }).join('') : '<div class="empty-state">' + SMM.editable('tasksEmpty') + '</div>');

    container.querySelectorAll('[data-tf]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        filter = b.getAttribute('data-tf');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-tchk]').forEach(function (chk) {
      chk.onchange = function () {
        var t = md.tasks.find(function (x) { return x.id === chk.getAttribute('data-tchk'); });
        if (t) { t.done = chk.checked; SMM.save(); SMM.render(); }
      };
    });
    container.querySelectorAll('[data-tedit]').forEach(function (b) {
      b.onclick = function () {
        var t = md.tasks.find(function (x) { return x.id === b.getAttribute('data-tedit'); });
        if (t) openTaskForm(t);
      };
    });
    container.querySelectorAll('[data-tdel]').forEach(function (b) {
      b.onclick = function () {
        var tid = b.getAttribute('data-tdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.tasks = md.tasks.filter(function (x) { return x.id !== tid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
