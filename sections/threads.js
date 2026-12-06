/* Section 5: Threads */
(function () {
  function openThreadForm(item) {
    var md = SMM.getMonthData();
    var isNew = !item;
    var statuses = SMM.getList('statuses');
    var th = item || {
      id: SMM.uid('th'),
      date: SMM.defaultDate(),
      text: '',
      status: statuses[0] ? statuses[0].id : 'idea'
    };

    SMM.openModal(SMM.editable(isNew ? 'threadsModalNew' : 'threadsModalEdit'),
      '<form id="threadForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('threadsFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(th.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('threadsFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(th.status) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('threadsFieldText') + '</label>' +
      '<textarea class="textarea" name="text" id="thTextArea" rows="5" maxlength="500" required>' +
      SMM.esc(th.text) + '</textarea>' +
      '<span class="small muted" id="thCharCount">' + (th.text || '').length + ' / 500</span></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var ta = document.getElementById('thTextArea');
    var cnt = document.getElementById('thCharCount');
    ta.oninput = function () { cnt.textContent = ta.value.length + ' / 500'; };

    document.getElementById('threadForm').onsubmit = function (e) {
      e.preventDefault();
      th.date = this.date.value;
      th.status = this.status.value;
      th.text = this.text.value.trim();
      if (isNew) md.threads.push(th);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.threads = function (container) {
    var md = SMM.getMonthData();
    SMM.setQuickAction('<button class="btn btn-primary" id="addThreadBtn">' + SMM.editable('threadsAddBtn') + '</button>');
    document.getElementById('addThreadBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openThreadForm(null);
    };

    var list = md.threads.slice().sort(function (a, b) {
      return (a.date || '').localeCompare(b.date || '');
    });

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('threadsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('threadsSub') + '</p></div></div>' +
      (list.length ? '<div class="grid-2">' + list.map(function (th) {
        return '<div class="card">' +
          '<div class="row-between" style="margin-bottom:10px;">' +
          '<span class="badge st-idea">' + SMM.formatShortDate(th.date) + '</span>' +
          SMM.statusBadge(th.status) + '</div>' +
          '<p style="margin:0 0 12px;white-space:pre-line;line-height:1.55;">' + SMM.esc(th.text) + '</p>' +
          '<div class="row-between">' +
          '<span class="small muted">' + (th.text || '').length + ' ' + SMM.esc(SMM.t('threadsCharsUnit')) + '</span>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-thedit="' + th.id + '">' + SMM.esc(SMM.t('btnEdit')) + '</button>' +
          '<button class="btn btn-danger-soft btn-xs" data-thdel="' + th.id + '">' + SMM.esc(SMM.t('btnDelete')) + '</button>' +
          '</div></div></div>';
      }).join('') + '</div>'
        : '<div class="empty-state">' + SMM.editable('threadsEmpty') + '</div>');

    container.querySelectorAll('[data-thedit]').forEach(function (b) {
      b.onclick = function () {
        var th = md.threads.find(function (x) { return x.id === b.getAttribute('data-thedit'); });
        if (th) openThreadForm(th);
      };
    });
    container.querySelectorAll('[data-thdel]').forEach(function (b) {
      b.onclick = function () {
        var thid = b.getAttribute('data-thdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.threads = md.threads.filter(function (x) { return x.id !== thid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
