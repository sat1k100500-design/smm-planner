/* Reels Form Modal (used inside unified Posts & Reels tab) */
(function () {
  function openReelForm(reel, origMk, presetMk) {
    var baseMk = origMk || presetMk || SMM.monthKey();
    var md = SMM.getMonthData(baseMk);
    var isNew = !reel;
    var statuses = SMM.getList('statuses');
    var r = reel || {
      id: SMM.uid('r'),
      date: SMM.defaultDate(baseMk),
      idea: '',
      hook: '',
      script: '',
      sound: '',
      status: statuses[0] ? statuses[0].id : 'idea',
      cover: SMM.GRADIENTS[(md.reels.length + 2) % SMM.GRADIENTS.length]
    };

    var initCoverHex = SMM.isHexColor(r.cover) ? r.cover : '';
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
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldCoverColor') + '</label>' +
      SMM.colorPickerField('coverColor', initCoverHex, { autoLabel: 'Фото / градиент' }) + '</div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', r.color) + '</div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'reelsSubmitNew' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('reelForm');
    SMM.bindColorPickers(form);

    var uploaded = null;
    document.getElementById('reelCoverFile').onchange = function (e) {
      if (e.target.files[0]) SMM.readFileAsDataUrl(e.target.files[0], function (u) { uploaded = u; });
    };

    form.onsubmit = function (e) {
      e.preventDefault();
      r.date = this.date.value;
      r.status = this.status.value;
      r.idea = this.idea.value.trim();
      r.hook = this.hook.value.trim();
      r.script = this.script.value.trim();
      r.sound = this.sound.value.trim();
      r.color = this.color ? (this.color.value || '') : '';
      var covHex = this.coverColor ? this.coverColor.value : '';
      if (uploaded) r.cover = uploaded;
      else if (SMM.isHexColor(covHex)) r.cover = covHex;
      else if (initCoverHex && !covHex) r.cover = SMM.GRADIENTS[(md.reels.length + 2) % SMM.GRADIENTS.length];
      SMM.upsertMonthItem('reels', r, 'date', isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.openReelForm = openReelForm;
  SMM.sections.reels = function (container) {
    if (SMM.sections.posts) SMM.sections.posts(container);
  };
})();
