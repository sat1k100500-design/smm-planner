/* Section 5: Threads + Monthly Sorting */
(function () {
  var sortMode = 'date_asc';

  function openThreadForm(item, origMk, presetMk) {
    var baseMk = origMk || presetMk || SMM.monthKey();
    var isNew = !item;
    var statuses = SMM.getList('statuses');
    var th = item || {
      id: SMM.uid('th'),
      date: SMM.defaultDate(baseMk),
      text: '',
      status: statuses[0] ? statuses[0].id : 'idea'
    };

    SMM.openModal(SMM.editable(isNew ? 'threadsModalNew' : 'threadsModalEdit'),
      '<form id="threadForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('threadsFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(th.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('threadsFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(th.status) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', th.color) + '</div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('threadsFieldText') + '</label>' +
      '<textarea class="textarea" name="text" id="thTextArea" rows="5" maxlength="500" required>' +
      SMM.esc(th.text) + '</textarea>' +
      '<span class="small muted" id="thCharCount">' + (th.text || '').length + ' / 500</span></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('threadForm');
    SMM.bindColorPickers(form);
    var ta = document.getElementById('thTextArea');
    var cnt = document.getElementById('thCharCount');
    ta.oninput = function () { cnt.textContent = ta.value.length + ' / 500'; };

    form.onsubmit = function (e) {
      e.preventDefault();
      th.date = this.date.value;
      th.status = this.status.value;
      th.color = this.color ? (this.color.value || '') : '';
      th.text = this.text.value.trim();
      SMM.upsertMonthItem('threads', th, 'date', isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function renderThreadCard(th, mk) {
    var accSt = SMM.itemAccentStyle(th.color);
    return '<div class="card"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
      '<div class="row-between" style="margin-bottom:10px;">' +
      '<span class="badge st-idea">' + SMM.formatShortDate(th.date) + '</span>' +
      SMM.statusBadge(th.status) + '</div>' +
      '<p style="margin:0 0 12px;white-space:pre-line;line-height:1.55;">' + SMM.esc(th.text) + '</p>' +
      '<div class="row-between">' +
      '<span class="small muted">' + (th.text || '').length + ' ' + SMM.esc(SMM.t('threadsCharsUnit')) + '</span>' +
      '<div class="row-gap">' +
      '<button class="btn btn-soft btn-xs" data-thedit="' + th.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnEdit')) + '</button>' +
      '<button class="btn btn-danger-soft btn-xs" data-thdel="' + th.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnDelete')) + '</button>' +
      '</div></div></div>';
  }

  SMM.sections.threads = function (container) {
    var curMk = SMM.monthKey();
    var md = SMM.getMonthData();
    var byMonth = sortMode === 'month_asc' || sortMode === 'month_desc';
    var isDesc = sortMode === 'date_desc' || sortMode === 'month_desc';

    SMM.setQuickAction('<button class="btn btn-primary" id="addThreadBtn">' + SMM.editable('threadsAddBtn') + '</button>');
    document.getElementById('addThreadBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openThreadForm(null);
    };

    var bodyHtml = '';
    if (byMonth) {
      var months = SMM.getAllMonths(sortMode === 'month_desc' ? 'desc' : 'asc');
      bodyHtml = months.map(function (m) {
        var list = (m.data.threads || []).slice().sort(function (a, b) {
          var c = (a.date || '').localeCompare(b.date || '');
          return isDesc ? -c : c;
        });
        return '<div class="month-group">' +
          '<div class="month-heading">' +
          '<div class="month-heading-title"><h3>' + SMM.esc(m.label) + '</h3>' +
          '<span class="month-meta-pill">' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-thadd-mk="' + m.mk + '">+ ' + SMM.esc(SMM.t('btnAdd')) + '</button>' +
          '<button class="btn btn-soft btn-xs" data-jump-mk="' + m.mk + '">' + SMM.esc(SMM.t('monthOpenBtn')) + '</button>' +
          '</div></div>' +
          (list.length ? '<div class="grid-2">' + list.map(function (th) { return renderThreadCard(th, m.mk); }).join('') + '</div>'
            : '<div class="empty-state small">' + SMM.editable('monthEmpty') + '</div>') +
          '</div>';
      }).join('');
    } else {
      var list = md.threads.slice().sort(function (a, b) {
        var c = (a.date || '').localeCompare(b.date || '');
        return isDesc ? -c : c;
      });
      bodyHtml = list.length
        ? '<div class="grid-2">' + list.map(function (th) { return renderThreadCard(th, curMk); }).join('') + '</div>'
        : '<div class="empty-state">' + SMM.editable('threadsEmpty') + '</div>';
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('threadsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('threadsSub') + '</p></div>' +
      SMM.sortSelectHtml('threadsSortSelect', sortMode) + '</div>' +
      bodyHtml;

    var sortEl = document.getElementById('threadsSortSelect');
    if (sortEl) sortEl.onchange = function () { sortMode = this.value; SMM.render(); };

    container.querySelectorAll('[data-jump-mk]').forEach(function (b) {
      b.onclick = function () { sortMode = 'date_asc'; SMM.jumpToMonthKey(b.getAttribute('data-jump-mk')); };
    });
    container.querySelectorAll('[data-thadd-mk]').forEach(function (b) {
      b.onclick = function () { openThreadForm(null, null, b.getAttribute('data-thadd-mk')); };
    });
    container.querySelectorAll('[data-thedit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('threads', b.getAttribute('data-thedit'), b.getAttribute('data-mk'));
        if (hit) openThreadForm(hit.item, hit.mk);
      };
    });
    container.querySelectorAll('[data-thdel]').forEach(function (b) {
      b.onclick = function () {
        var thid = b.getAttribute('data-thdel');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('threads', thid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
