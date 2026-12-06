/* Section 3: Instagram Stories by Days of Week */
(function () {
  var DAY_KEYS = [
    'storiesDayMon', 'storiesDayTue', 'storiesDayWed', 'storiesDayThu',
    'storiesDayFri', 'storiesDaySat', 'storiesDaySun'
  ];
  var activeWeekNum = 1;

  function openStoryForm(story, presetDate) {
    var md = SMM.getMonthData();
    var isNew = !story;
    var statuses = SMM.getList('statuses');
    var s = story || {
      id: SMM.uid('st'),
      date: presetDate || SMM.defaultDate(),
      series: '',
      status: statuses[0] ? statuses[0].id : 'idea'
    };

    SMM.openModal(SMM.editable(isNew ? 'storiesModalNew' : 'storiesModalEdit'),
      '<form id="storyForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('storiesFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(s.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('storiesFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(s.status) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('storiesFieldSeries') + '</label>' +
      '<textarea class="textarea" name="series" rows="4" required>' +
      SMM.esc(s.series) + '</textarea></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    document.getElementById('storyForm').onsubmit = function (e) {
      e.preventDefault();
      s.date = this.date.value;
      s.status = this.status.value;
      s.series = this.series.value.trim();
      if (isNew) md.stories.push(s);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.stories = function (container) {
    var md = SMM.getMonthData();
    var weeks = SMM.getWeeksOfMonth();
    if (activeWeekNum > weeks.length) activeWeekNum = 1;
    var curWeek = weeks[activeWeekNum - 1];

    SMM.setQuickAction('<button class="btn btn-primary" id="addStoryBtn">' + SMM.editable('storiesAddBtn') + '</button>');
    document.getElementById('addStoryBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openStoryForm(null);
    };

    var chips = '<div class="weeks-strip">' +
      weeks.map(function (w) {
        return '<button class="week-chip' + (activeWeekNum === w.num ? ' active' : '') +
          '" data-swk="' + w.num + '">' + SMM.esc(w.label) + ' (' + w.range + ')</button>';
      }).join('') + '</div>';

    var cols = [];
    for (var d = curWeek.startDay; d <= curWeek.endDay; d++) {
      var dt = new Date(SMM.state.year, SMM.state.month, d);
      var dow = (dt.getDay() + 6) % 7;
      var iso = SMM.monthKey() + '-' + String(d).padStart(2, '0');
      var dayStories = md.stories.filter(function (s) { return s.date === iso; });

      cols.push(
        '<div class="story-day-col">' +
        '<div class="story-day-head"><span>' + SMM.editable(DAY_KEYS[dow]) + ', ' + String(d).padStart(2, '0') + '.' +
        String(SMM.state.month + 1).padStart(2, '0') + '</span>' +
        '<button class="btn btn-soft btn-xs" data-sadd="' + iso + '">+</button></div>' +
        (dayStories.length ? dayStories.map(function (s) {
          return '<div class="story-card">' +
            '<div style="margin-bottom:6px;">' + SMM.statusBadge(s.status) + '</div>' +
            '<div style="margin-bottom:8px;line-height:1.4;">' + SMM.esc(s.series) + '</div>' +
            '<div class="row-gap">' +
            '<button class="btn btn-soft btn-xs" data-sedit="' + s.id + '">✎</button>' +
            '<button class="btn btn-danger-soft btn-xs" data-sdel="' + s.id + '">×</button>' +
            '</div></div>';
        }).join('') : '<span class="small muted" style="opacity:0.65;">' + SMM.esc(SMM.t('storiesFreeDay')) + '</span>') +
        '</div>'
      );
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('storiesTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('storiesSub') + ' · ' + SMM.esc(curWeek.label) + ' (' + curWeek.range + ')</p></div></div>' +
      chips +
      '<div class="stories-days">' + cols.join('') + '</div>';

    container.querySelectorAll('[data-swk]').forEach(function (b) {
      b.onclick = function () { activeWeekNum = Number(b.getAttribute('data-swk')); SMM.render(); };
    });
    container.querySelectorAll('[data-sadd]').forEach(function (b) {
      b.onclick = function () { openStoryForm(null, b.getAttribute('data-sadd')); };
    });
    container.querySelectorAll('[data-sedit]').forEach(function (b) {
      b.onclick = function () {
        var s = md.stories.find(function (x) { return x.id === b.getAttribute('data-sedit'); });
        if (s) openStoryForm(s);
      };
    });
    container.querySelectorAll('[data-sdel]').forEach(function (b) {
      b.onclick = function () {
        var sid = b.getAttribute('data-sdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.stories = md.stories.filter(function (x) { return x.id !== sid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
