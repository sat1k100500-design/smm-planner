/* Section 2: Instagram Reels */
(function () {
  var selectedWeek = 0;

  function openReelForm(reel) {
    var md = SMM.getMonthData();
    var isNew = !reel;
    var statuses = SMM.getList('statuses');
    var r = reel || {
      id: SMM.uid('r'),
      date: SMM.defaultDate(),
      idea: '',
      hook: '',
      script: '',
      sound: '',
      status: statuses[0] ? statuses[0].id : 'idea',
      cover: SMM.GRADIENTS[(md.reels.length + 2) % SMM.GRADIENTS.length]
    };

    SMM.openModal(SMM.editable(isNew ? 'reelsModalNew' : 'reelsModalEdit'),
      '<form id="reelForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('reelsFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(r.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('reelsFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(r.status) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('reelsFieldIdea') + '</label>' +
      '<input class="input" name="idea" value="' + SMM.esc(r.idea) + '" required /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('reelsFieldHook') + '</label>' +
      '<input class="input" name="hook" value="' + SMM.esc(r.hook) + '" /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('reelsFieldScript') + '</label>' +
      '<textarea class="textarea" name="script" rows="4">' + SMM.esc(r.script) + '</textarea></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('reelsFieldSound') + '</label>' +
      '<input class="input" name="sound" value="' + SMM.esc(r.sound) + '" /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('reelsFieldCover') + '</label>' +
      '<input type="file" accept="image/*" class="input" id="reelCoverFile" /></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'reelsSubmitNew' : 'btnSave')) + '</button></div></form>'
    );

    var uploaded = null;
    document.getElementById('reelCoverFile').onchange = function (e) {
      if (e.target.files[0]) SMM.readFileAsDataUrl(e.target.files[0], function (u) { uploaded = u; });
    };

    document.getElementById('reelForm').onsubmit = function (e) {
      e.preventDefault();
      r.date = this.date.value;
      r.status = this.status.value;
      r.idea = this.idea.value.trim();
      r.hook = this.hook.value.trim();
      r.script = this.script.value.trim();
      r.sound = this.sound.value.trim();
      if (uploaded) r.cover = uploaded;
      if (isNew) md.reels.push(r);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.reels = function (container) {
    var md = SMM.getMonthData();
    var weeks = SMM.getWeeksOfMonth();

    SMM.setQuickAction('<button class="btn btn-primary" id="addReelBtn">' + SMM.editable('reelsAddBtn') + '</button>');
    document.getElementById('addReelBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openReelForm(null);
    };

    var chips = '<div class="weeks-strip">' +
      '<button class="week-chip' + (selectedWeek === 0 ? ' active' : '') + '" data-rwk="0">' + SMM.editable('allWeeks') + '</button>' +
      weeks.map(function (w) {
        return '<button class="week-chip' + (selectedWeek === w.num ? ' active' : '') +
          '" data-rwk="' + w.num + '">' + SMM.esc(w.label) + ' (' + w.range + ')</button>';
      }).join('') + '</div>';

    var list = md.reels.filter(function (r) {
      return selectedWeek === 0 || SMM.weekForDate(r.date) === selectedWeek;
    }).sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); });

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('reelsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('reelsSub') + '</p></div></div>' +
      chips +
      (list.length ? '<div class="grid-2">' + list.map(function (r, idx) {
        return '<div class="content-item">' +
          '<div class="thumb-45" style="' + SMM.coverStyle(r.cover, idx + 2) + '"></div>' +
          '<div class="item-main">' +
          '<div class="item-top"><span class="badge st-idea">' + SMM.formatShortDate(r.date) + '</span>' +
          SMM.statusBadge(r.status) + '</div>' +
          '<h4 class="item-title">' + SMM.esc(r.idea) + '</h4>' +
          (r.hook ? '<div class="small" style="margin-bottom:4px;"><strong>' + SMM.editable('reelsFieldHook') + ':</strong> ' + SMM.esc(r.hook) + '</div>' : '') +
          (r.script ? '<p class="item-desc">' + SMM.esc(r.script) + '</p>' : '') +
          (r.sound ? '<div class="small muted mt-12">♪ ' + SMM.esc(r.sound) + '</div>' : '') +
          '<div class="item-actions">' +
          '<button class="btn btn-soft btn-xs" data-redit="' + r.id + '">' + SMM.esc(SMM.t('btnEdit')) + '</button>' +
          '<button class="btn btn-danger-soft btn-xs" data-rdel="' + r.id + '">' + SMM.esc(SMM.t('btnDelete')) + '</button>' +
          '</div></div></div>';
      }).join('') + '</div>'
        : '<div class="empty-state">' + SMM.editable('reelsEmpty') + '</div>');

    container.querySelectorAll('[data-rwk]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        selectedWeek = Number(b.getAttribute('data-rwk'));
        SMM.render();
      };
    });
    container.querySelectorAll('[data-redit]').forEach(function (b) {
      b.onclick = function () {
        var r = md.reels.find(function (x) { return x.id === b.getAttribute('data-redit'); });
        if (r) openReelForm(r);
      };
    });
    container.querySelectorAll('[data-rdel]').forEach(function (b) {
      b.onclick = function () {
        var rid = b.getAttribute('data-rdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.reels = md.reels.filter(function (x) { return x.id !== rid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
