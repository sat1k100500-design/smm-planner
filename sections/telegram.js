/* Section 6: Telegram Channel Plan */
(function () {
  function openTgForm(item) {
    var md = SMM.getMonthData();
    var isNew = !item;
    var tgTypes = SMM.getList('telegramTypes');
    var statuses = SMM.getList('statuses');
    var tg = item || {
      id: SMM.uid('tg'),
      date: SMM.defaultDate(),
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
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    document.getElementById('tgForm').onsubmit = function (e) {
      e.preventDefault();
      tg.date = this.date.value;
      tg.type = this.type.value;
      tg.title = this.title.value.trim();
      tg.status = this.status.value;
      if (isNew) md.telegram.push(tg);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.telegram = function (container) {
    var md = SMM.getMonthData();
    SMM.setQuickAction('<button class="btn btn-primary" id="addTgBtn">' + SMM.editable('telegramAddBtn') + '</button>');
    document.getElementById('addTgBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openTgForm(null);
    };

    var list = md.telegram.slice().sort(function (a, b) {
      return (a.date || '').localeCompare(b.date || '');
    });

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('telegramTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('telegramSub') + '</p></div></div>' +
      (list.length ? '<div class="card"><div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>' + SMM.editable('telegramColDate') + '</th><th>' + SMM.editable('telegramColPost') + '</th>' +
        '<th>' + SMM.editable('telegramColType') + '</th><th>' + SMM.editable('telegramColStatus') + '</th><th></th></tr></thead><tbody>' +
        list.map(function (tg) {
          return '<tr>' +
            '<td><strong>' + SMM.formatShortDate(tg.date) + '</strong></td>' +
            '<td style="max-width:460px;">' + SMM.esc(tg.title) + '</td>' +
            '<td><span class="badge st-idea">' + SMM.esc(SMM.getListLabel('telegramTypes', tg.type)) + '</span></td>' +
            '<td>' + SMM.statusBadge(tg.status) + '</td>' +
            '<td style="white-space:nowrap;">' +
            '<button class="btn btn-soft btn-xs" data-tgedit="' + tg.id + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button> ' +
            '<button class="btn btn-danger-soft btn-xs" data-tgdel="' + tg.id + '">×</button>' +
            '</td></tr>';
        }).join('') +
        '</tbody></table></div></div>'
        : '<div class="empty-state">' + SMM.editable('telegramEmpty') + '</div>');

    container.querySelectorAll('[data-tgedit]').forEach(function (b) {
      b.onclick = function () {
        var tg = md.telegram.find(function (x) { return x.id === b.getAttribute('data-tgedit'); });
        if (tg) openTgForm(tg);
      };
    });
    container.querySelectorAll('[data-tgdel]').forEach(function (b) {
      b.onclick = function () {
        var tgid = b.getAttribute('data-tgdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.telegram = md.telegram.filter(function (x) { return x.id !== tgid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
