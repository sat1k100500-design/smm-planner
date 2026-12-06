/* Section 6: Telegram Channel Plan + Monthly Sorting */
(function () {
  var sortMode = 'date_asc';

  function openTgForm(item, origMk, presetMk) {
    var baseMk = origMk || presetMk || SMM.monthKey();
    var isNew = !item;
    var tgTypes = SMM.getList('telegramTypes');
    var statuses = SMM.getList('statuses');
    var tg = item || {
      id: SMM.uid('tg'),
      date: SMM.defaultDate(baseMk),
      title: '',
      type: tgTypes[0] ? tgTypes[0].id : '',
      status: statuses[0] ? statuses[0].id : 'idea'
    };

    SMM.openModal(SMM.editable(isNew ? 'telegramModalNew' : 'telegramModalEdit'),
      '<form id="tgForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('telegramFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(tg.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('telegramFieldType') + '</label>' +
      '<select class="select" name="type">' + SMM.listSelectOptions('telegramTypes', tg.type) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('telegramFieldTitle') + '</label>' +
      '<textarea class="textarea" name="title" rows="4" required>' +
      SMM.esc(tg.title) + '</textarea></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('telegramFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(tg.status) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', tg.color) + '</div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('tgForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      tg.date = this.date.value;
      tg.type = this.type.value;
      tg.title = this.title.value.trim();
      tg.status = this.status.value;
      tg.color = this.color ? (this.color.value || '') : '';
      SMM.upsertMonthItem('telegram', tg, 'date', isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function renderTgTable(list, mk) {
    return '<div class="card"><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>' + SMM.editable('telegramColDate') + '</th><th>' + SMM.editable('telegramColPost') + '</th>' +
      '<th>' + SMM.editable('telegramColType') + '</th><th>' + SMM.editable('telegramColStatus') + '</th><th></th></tr></thead><tbody>' +
      list.map(function (tg) {
        var hasCol = SMM.isHexColor(tg.color);
        var trSt = hasCol ? ' style="background:' + SMM.hexToSoftBg(tg.color, 0.11) + ';"' : '';
        var tdFirstSt = hasCol ? ' style="border-left:4px solid ' + SMM.esc(tg.color) + ';"' : '';
        return '<tr' + trSt + '>' +
          '<td' + tdFirstSt + '><strong>' + SMM.formatShortDate(tg.date) + '</strong></td>' +
          '<td style="max-width:460px;">' + SMM.esc(tg.title) + '</td>' +
          '<td>' + SMM.listBadge('telegramTypes', tg.type) + '</td>' +
          '<td>' + SMM.statusBadge(tg.status) + '</td>' +
          '<td style="white-space:nowrap;">' +
          '<button class="btn btn-soft btn-xs" data-tgedit="' + tg.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button> ' +
          '<button class="btn btn-danger-soft btn-xs" data-tgdel="' + tg.id + '" data-mk="' + mk + '">×</button>' +
          '</td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
  }

  SMM.sections.telegram = function (container) {
    var curMk = SMM.monthKey();
    var md = SMM.getMonthData();
    var byMonth = sortMode === 'month_asc' || sortMode === 'month_desc';
    var isDesc = sortMode === 'date_desc' || sortMode === 'month_desc';

    SMM.setQuickAction('<button class="btn btn-primary" id="addTgBtn">' + SMM.editable('telegramAddBtn') + '</button>');
    document.getElementById('addTgBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openTgForm(null);
    };

    var bodyHtml = '';
    if (byMonth) {
      var months = SMM.getAllMonths(sortMode === 'month_desc' ? 'desc' : 'asc');
      bodyHtml = months.map(function (m) {
        var list = (m.data.telegram || []).slice().sort(function (a, b) {
          var c = (a.date || '').localeCompare(b.date || '');
          return isDesc ? -c : c;
        });
        return '<div class="month-group">' +
          '<div class="month-heading">' +
          '<div class="month-heading-title"><h3>' + SMM.esc(m.label) + '</h3>' +
          '<span class="month-meta-pill">' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-tgadd-mk="' + m.mk + '">+ ' + SMM.esc(SMM.t('btnAdd')) + '</button>' +
          '<button class="btn btn-soft btn-xs" data-jump-mk="' + m.mk + '">' + SMM.esc(SMM.t('monthOpenBtn')) + '</button>' +
          '</div></div>' +
          (list.length ? renderTgTable(list, m.mk) : '<div class="empty-state small">' + SMM.editable('monthEmpty') + '</div>') +
          '</div>';
      }).join('');
    } else {
      var list = md.telegram.slice().sort(function (a, b) {
        var c = (a.date || '').localeCompare(b.date || '');
        return isDesc ? -c : c;
      });
      bodyHtml = list.length ? renderTgTable(list, curMk) : '<div class="empty-state">' + SMM.editable('telegramEmpty') + '</div>';
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('telegramTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('telegramSub') + '</p></div>' +
      SMM.sortSelectHtml('tgSortSelect', sortMode) + '</div>' +
      bodyHtml;

    var sortEl = document.getElementById('tgSortSelect');
    if (sortEl) sortEl.onchange = function () { sortMode = this.value; SMM.render(); };

    container.querySelectorAll('[data-jump-mk]').forEach(function (b) {
      b.onclick = function () { sortMode = 'date_asc'; SMM.jumpToMonthKey(b.getAttribute('data-jump-mk')); };
    });
    container.querySelectorAll('[data-tgadd-mk]').forEach(function (b) {
      b.onclick = function () { openTgForm(null, null, b.getAttribute('data-tgadd-mk')); };
    });
    container.querySelectorAll('[data-tgedit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('telegram', b.getAttribute('data-tgedit'), b.getAttribute('data-mk'));
        if (hit) openTgForm(hit.item, hit.mk);
      };
    });
    container.querySelectorAll('[data-tgdel]').forEach(function (b) {
      b.onclick = function () {
        var tgid = b.getAttribute('data-tgdel');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('telegram', tgid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
