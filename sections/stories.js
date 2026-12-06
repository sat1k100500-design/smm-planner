/* Section 3: Instagram Stories by Days of Week + Monthly Sorting */
(function () {
  var DAY_KEYS = [
    'storiesDayMon', 'storiesDayTue', 'storiesDayWed', 'storiesDayThu',
    'storiesDayFri', 'storiesDaySat', 'storiesDaySun'
  ];
  var activeWeekNum = 1;
  var sortMode = 'date_asc';

  function openStoryForm(story, presetDate, origMk) {
    var baseMk = origMk || (presetDate ? SMM.monthKeyFromDate(presetDate) : SMM.monthKey());
    var isNew = !story;
    var statuses = SMM.getList('statuses');
    var s = story || {
      id: SMM.uid('st'),
      date: presetDate || SMM.defaultDate(baseMk),
      series: '',
      status: statuses[0] ? statuses[0].id : 'idea'
    };

    SMM.openModal(SMM.editable(isNew ? 'storiesModalNew' : 'storiesModalEdit'),
      '<form id="storyForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('storiesFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(s.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('storiesFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(s.status) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', s.color) + '</div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('storiesFieldSeries') + '</label>' +
      '<textarea class="textarea" name="series" rows="4" required>' +
      SMM.esc(s.series) + '</textarea></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('storyForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      s.date = this.date.value;
      s.status = this.status.value;
      s.color = this.color ? (this.color.value || '') : '';
      s.series = this.series.value.trim();
      SMM.upsertMonthItem('stories', s, 'date', isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.stories = function (container) {
    var curMk = SMM.monthKey();
    var md = SMM.getMonthData();
    var weeks = SMM.getWeeksOfMonth();
    if (activeWeekNum > weeks.length) activeWeekNum = 1;
    var curWeek = weeks[activeWeekNum - 1];
    var byMonth = sortMode === 'month_asc' || sortMode === 'month_desc';
    var isDesc = sortMode === 'date_desc' || sortMode === 'month_desc';

    SMM.setQuickAction('<button class="btn btn-primary" id="addStoryBtn">' + SMM.editable('storiesAddBtn') + '</button>');
    document.getElementById('addStoryBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openStoryForm(null);
    };

    var bodyHtml = '';
    if (byMonth) {
      var months = SMM.getAllMonths(sortMode === 'month_desc' ? 'desc' : 'asc');
      bodyHtml = months.map(function (m) {
        var list = (m.data.stories || []).slice().sort(function (a, b) {
          var c = (a.date || '').localeCompare(b.date || '');
          return isDesc ? -c : c;
        });
        return '<div class="month-group">' +
          '<div class="month-heading">' +
          '<div class="month-heading-title"><h3>' + SMM.esc(m.label) + '</h3>' +
          '<span class="month-meta-pill">' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-sadd="' + SMM.defaultDate(m.mk) + '">+ ' + SMM.esc(SMM.t('btnAdd')) + '</button>' +
          '<button class="btn btn-soft btn-xs" data-jump-mk="' + m.mk + '">' + SMM.esc(SMM.t('monthOpenBtn')) + '</button>' +
          '</div></div>' +
          (list.length ? '<div class="grid-3">' + list.map(function (s) {
            return '<div class="card" style="padding:14px;' + SMM.itemAccentStyle(s.color) + '">' +
              '<div class="row-between" style="margin-bottom:8px;">' +
              '<span class="badge st-idea">' + SMM.formatShortDate(s.date) + '</span>' +
              SMM.statusBadge(s.status) + '</div>' +
              '<div style="margin-bottom:10px;line-height:1.45;">' + SMM.esc(s.series) + '</div>' +
              '<div class="row-gap">' +
              '<button class="btn btn-soft btn-xs" data-sedit="' + s.id + '" data-mk="' + m.mk + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button>' +
              '<button class="btn btn-danger-soft btn-xs" data-sdel="' + s.id + '" data-mk="' + m.mk + '">×</button>' +
              '</div></div>';
          }).join('') + '</div>'
            : '<div class="empty-state small">' + SMM.editable('monthEmpty') + '</div>') +
          '</div>';
      }).join('');
    } else {
      var chips = '<div class="weeks-strip">' +
        weeks.map(function (w) {
          return '<button class="week-chip' + (activeWeekNum === w.num ? ' active' : '') +
            '" data-swk="' + w.num + '">' + SMM.esc(w.label) + ' (' + w.range + ')</button>';
        }).join('') + '</div>';

      var days = [];
      for (var d = curWeek.startDay; d <= curWeek.endDay; d++) days.push(d);
      if (isDesc) days.reverse();

      var cols = days.map(function (dayNum) {
        var dt = new Date(SMM.state.year, SMM.state.month, dayNum);
        var dow = (dt.getDay() + 6) % 7;
        var iso = curMk + '-' + String(dayNum).padStart(2, '0');
        var dayStories = md.stories.filter(function (s) { return s.date === iso; });

        return '<div class="story-day-col">' +
          '<div class="story-day-head"><span>' + SMM.editable(DAY_KEYS[dow]) + ', ' + String(dayNum).padStart(2, '0') + '.' +
          String(SMM.state.month + 1).padStart(2, '0') + '</span>' +
          '<button class="btn btn-soft btn-xs" data-sadd="' + iso + '">+</button></div>' +
          (dayStories.length ? dayStories.map(function (s) {
            var stStyle = SMM.itemAccentStyle(s.color);
            return '<div class="story-card"' + (stStyle ? ' style="' + stStyle + '"' : '') + '>' +
              '<div style="margin-bottom:6px;">' + SMM.statusBadge(s.status) + '</div>' +
              '<div style="margin-bottom:8px;line-height:1.4;">' + SMM.esc(s.series) + '</div>' +
              '<div class="row-gap">' +
              '<button class="btn btn-soft btn-xs" data-sedit="' + s.id + '" data-mk="' + curMk + '">✎</button>' +
              '<button class="btn btn-danger-soft btn-xs" data-sdel="' + s.id + '" data-mk="' + curMk + '">×</button>' +
              '</div></div>';
          }).join('') : '<span class="small muted" style="opacity:0.65;">' + SMM.esc(SMM.t('storiesFreeDay')) + '</span>') +
          '</div>';
      });

      bodyHtml = chips + '<div class="stories-days">' + cols.join('') + '</div>';
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('storiesTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('storiesSub') + (byMonth ? '' : ' · ' + SMM.esc(curWeek.label) + ' (' + curWeek.range + ')') + '</p></div>' +
      SMM.sortSelectHtml('storiesSortSelect', sortMode) + '</div>' +
      bodyHtml;

    var sortEl = document.getElementById('storiesSortSelect');
    if (sortEl) sortEl.onchange = function () { sortMode = this.value; SMM.render(); };

    container.querySelectorAll('[data-swk]').forEach(function (b) {
      b.onclick = function () { activeWeekNum = Number(b.getAttribute('data-swk')); SMM.render(); };
    });
    container.querySelectorAll('[data-jump-mk]').forEach(function (b) {
      b.onclick = function () { sortMode = 'date_asc'; SMM.jumpToMonthKey(b.getAttribute('data-jump-mk')); };
    });
    container.querySelectorAll('[data-sadd]').forEach(function (b) {
      b.onclick = function () { openStoryForm(null, b.getAttribute('data-sadd')); };
    });
    container.querySelectorAll('[data-sedit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('stories', b.getAttribute('data-sedit'), b.getAttribute('data-mk'));
        if (hit) openStoryForm(hit.item, hit.item.date, hit.mk);
      };
    });
    container.querySelectorAll('[data-sdel]').forEach(function (b) {
      b.onclick = function () {
        var sid = b.getAttribute('data-sdel');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('stories', sid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
