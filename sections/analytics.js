/* Section 9: Monthly Analytics + Custom Metrics + Weekly SVG Chart */
(function () {
  function getVal(an, m) {
    if (!an) return 0;
    if (an.values && an.values[m.id] != null) return Number(an.values[m.id]) || 0;
    return Number(an[m.id]) || 0;
  }

  function setVal(an, m, val) {
    if (!an.values || typeof an.values !== 'object') an.values = {};
    an.values[m.id] = val;
    if (m.id === 'reach' || m.id === 'er' || m.id === 'saves' || m.id === 'shares') {
      an[m.id] = val;
    }
  }

  function fmtVal(val, m) {
    var num = Number(val) || 0;
    var str = m.kind === 'decimal' ? String(num) : num.toLocaleString('ru-RU');
    if (m.unit === '%') return str + '%';
    return m.unit ? str + ' ' + m.unit : str;
  }

  function fmtDelta(cur, prev, m) {
    if (!prev) return '<span class="muted">' + SMM.esc(SMM.t('analyticsNoPrev')) + '</span>';
    var diff = cur - prev;
    var pct = Math.round((diff / prev) * 100);
    var sign = diff >= 0 ? '+' : '';
    var cls = diff >= 0 ? 'kpi-delta-up' : 'kpi-delta-down';
    var diffStr = (m && m.kind === 'decimal')
      ? diff.toFixed(1) + (m.unit || '')
      : diff.toLocaleString('ru-RU') + (m && m.unit ? ' ' + m.unit : '');
    return '<span class="' + cls + '">' + sign + diffStr +
      ' (' + sign + pct + '%)</span> ' + SMM.esc(SMM.t('analyticsVsPrev'));
  }

  function buildWeeklySvg(values, prevValues) {
    var theme = SMM.getTheme();
    var vals = (values && values.length ? values : [0, 0, 0, 0, 0]).slice(0, 5);
    var pvals = (prevValues && prevValues.length ? prevValues : [0, 0, 0, 0, 0]).slice(0, 5);
    var maxVal = Math.max(100, Math.max.apply(null, vals.concat(pvals)));
    var W = 560, H = 200, padL = 44, padR = 16, padT = 18, padB = 34;
    var plotW = W - padL - padR, plotH = H - padT - padB;
    var step = plotW / vals.length;
    var wkShort = SMM.esc(SMM.t('weekShort'));

    var gridLines = [0, 0.5, 1].map(function (t) {
      var y = padT + plotH * (1 - t);
      var lbl = Math.round(maxVal * t).toLocaleString('ru-RU');
      return '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="' + SMM.esc(theme.border) + '" stroke-dasharray="3 3" />' +
        '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="' + SMM.esc(theme.textMuted) + '">' + lbl + '</text>';
    }).join('');

    var bars = vals.map(function (v, i) {
      var h = (v / maxVal) * plotH;
      var x = padL + i * step + step * 0.24;
      var bw = step * 0.52;
      var y = padT + plotH - h;
      var cx = x + bw / 2;
      return '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + Math.max(2, h) + '" rx="8" fill="' + SMM.esc(theme.chartCur) + '" opacity="0.88" />' +
        '<text x="' + cx + '" y="' + (y - 5) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + SMM.esc(theme.text) + '">' +
        (v ? v.toLocaleString('ru-RU') : '0') + '</text>' +
        '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" font-size="11" fill="' + SMM.esc(theme.textMuted) + '">' + wkShort + ' ' + (i + 1) + '</text>';
    }).join('');

    var prevPts = pvals.map(function (v, i) {
      return (padL + i * step + step * 0.5) + ',' + (padT + plotH - (v / maxVal) * plotH);
    }).join(' ');

    var prevDots = pvals.map(function (v, i) {
      var cx = padL + i * step + step * 0.5;
      var y = padT + plotH - (v / maxVal) * plotH;
      return '<circle cx="' + cx + '" cy="' + y + '" r="3.5" fill="' + SMM.esc(theme.chartPrev) + '" stroke="' + SMM.esc(theme.surface) + '" stroke-width="1.5" />';
    }).join('');

    return '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;" role="img">' +
      gridLines + bars +
      '<polyline fill="none" stroke="' + SMM.esc(theme.chartPrev) + '" stroke-width="2.2" stroke-dasharray="5 3" points="' + prevPts + '" />' +
      prevDots + '</svg>';
  }

  function openAddMetricModal() {
    SMM.openModal(SMM.editable('analyticsAddMetricBtn'),
      '<form id="addMetricForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('analyticsMetricNameField') + '</label>' +
      '<input class="input" name="label" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('analyticsMetricUnitField') + '</label>' +
      '<input class="input" name="unit" placeholder="%, шт...." /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('analyticsMetricKindField') + '</label>' +
      '<select class="select" name="kind"><option value="number">' + SMM.esc(SMM.t('analyticsMetricKindNumber')) + '</option>' +
      '<option value="decimal">' + SMM.esc(SMM.t('analyticsMetricKindDecimal')) + '</option></select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', '#C87B87', { noAuto: true }) + '</div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t('btnAdd')) + '</button></div></form>'
    );
    var form = document.getElementById('addMetricForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      var lbl = this.label.value.trim();
      if (!lbl) return;
      SMM.state.lists.analyticsMetrics.push({
        id: SMM.uid('m'),
        label: lbl,
        unit: this.unit.value.trim(),
        kind: this.kind.value,
        color: this.color.value || '#C87B87'
      });
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function openAnalyticsForm(an) {
    var metrics = SMM.getList('analyticsMetrics');
    var wr = an.weeklyReach || [0, 0, 0, 0, 0];

    var fieldsHtml = metrics.map(function (m) {
      if (m.kind === 'followers') {
        return '<div class="form-field"><label class="form-label">' + SMM.editable('analyticsFollowersStart') + '</label>' +
          '<input type="number" class="input" name="followersStart" value="' + (an.followersStart || 0) + '" /></div>' +
          '<div class="form-field"><label class="form-label">' + SMM.editable('analyticsFollowersEnd') + '</label>' +
          '<input type="number" class="input" name="followersEnd" value="' + (an.followersEnd || 0) + '" /></div>';
      }
      var u = m.unit ? ' (' + SMM.esc(m.unit) + ')' : '';
      return '<div class="form-field"><label class="form-label">' + SMM.editableListItem('analyticsMetrics', m.id) + u + '</label>' +
        '<input type="number" step="any" class="input" data-metric-inp="' + SMM.esc(m.id) + '" value="' + getVal(an, m) + '" /></div>';
    }).join('');

    SMM.openModal(SMM.editable('analyticsModalTitle'),
      '<form id="anForm" class="form-grid">' +
      fieldsHtml +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('analyticsWeeklyField') + '</label>' +
      '<input class="input" name="weekly" value="' + wr.join(', ') + '" /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('analyticsBestPostTitle') + '</label>' +
      '<input class="input" name="bestPost" value="' + SMM.esc(an.bestPost || '') + '" /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('analyticsNotesTitle') + '</label>' +
      '<textarea class="textarea" name="notes" rows="3">' + SMM.esc(an.notes || '') + '</textarea></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t('analyticsSubmit')) + '</button></div></form>'
    );

    document.getElementById('anForm').onsubmit = function (e) {
      e.preventDefault();
      if (this.followersStart) an.followersStart = Number(this.followersStart.value) || 0;
      if (this.followersEnd) an.followersEnd = Number(this.followersEnd.value) || 0;
      this.querySelectorAll('[data-metric-inp]').forEach(function (inp) {
        var mid = inp.getAttribute('data-metric-inp');
        var m = metrics.find(function (x) { return x.id === mid; });
        if (m) setVal(an, m, Number(inp.value) || 0);
      });
      an.bestPost = this.bestPost.value.trim();
      an.notes = this.notes.value.trim();
      var parts = this.weekly.value.split(',').map(function (s) { return Number(s.trim()) || 0; });
      while (parts.length < 5) parts.push(0);
      an.weeklyReach = parts.slice(0, 5);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.analytics = function (container) {
    var md = SMM.getMonthData();
    var an = md.analytics;
    var prevMd = SMM.getClient().months[SMM.prevMonthKey()];
    var pan = prevMd && prevMd.analytics ? prevMd.analytics : null;
    var metrics = SMM.getList('analyticsMetrics');

    SMM.setQuickAction(
      '<div class="row-gap">' +
      '<button class="btn btn-soft btn-sm" id="addMetricBtn">' + SMM.editable('analyticsAddMetricBtn') + '</button>' +
      '<button class="btn btn-primary" id="editAnBtn">' + SMM.editable('analyticsEditBtn') + '</button></div>'
    );
    document.getElementById('addMetricBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openAddMetricModal();
    };
    document.getElementById('editAnBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openAnalyticsForm(an);
    };

    var cardsHtml = metrics.map(function (m) {
      var delBtn = metrics.length > 1
        ? '<button class="btn btn-xs" style="opacity:0.45;" data-mdel="' + SMM.esc(m.id) + '">×</button>'
        : '';
      var cardSt = SMM.isHexColor(m.color) ? ' style="border-top:3px solid ' + SMM.esc(m.color) + ';"' : '';
      if (m.kind === 'followers') {
        var growth = (an.followersEnd || 0) - (an.followersStart || 0);
        var prevGrowth = pan ? (pan.followersEnd || 0) - (pan.followersStart || 0) : 0;
        return '<div class="kpi-card"' + cardSt + '><div class="row-between"><div class="kpi-label">' +
          SMM.editableListItem('analyticsMetrics', m.id) + '</div>' + delBtn + '</div>' +
          '<div class="kpi-value">' + (an.followersEnd || 0).toLocaleString('ru-RU') + '</div>' +
          '<div class="kpi-meta">' + SMM.esc(SMM.t('analyticsStartPrefix')) + ' ' + (an.followersStart || 0).toLocaleString('ru-RU') +
          ' · ' + SMM.esc(SMM.t('analyticsGrowthPrefix')) + ' <strong>' + (growth >= 0 ? '+' : '') + growth.toLocaleString('ru-RU') + '</strong>' +
          (pan ? ' · ' + fmtDelta(growth, prevGrowth, { kind: 'number', unit: '' }) : '') + '</div></div>';
      }
      var cur = getVal(an, m);
      var prev = pan ? getVal(pan, m) : 0;
      return '<div class="kpi-card"' + cardSt + '><div class="row-between"><div class="kpi-label">' +
        SMM.editableListItem('analyticsMetrics', m.id) + '</div>' + delBtn + '</div>' +
        '<div class="kpi-value">' + SMM.esc(fmtVal(cur, m)) + '</div>' +
        '<div class="kpi-meta">' + fmtDelta(cur, prev, m) + '</div></div>';
    }).join('');

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('analyticsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('analyticsSub') + '</p></div></div>' +

      '<div class="grid-4">' + cardsHtml + '</div>' +

      '<div class="grid-2 mt-16">' +
      '<div class="card">' +
      '<div class="row-between" style="margin-bottom:10px;"><strong>' + SMM.editable('analyticsChartTitle') + '</strong>' +
      '<div class="row-gap small muted">' +
      '<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:var(--chart-cur);margin-right:4px;"></span>' + SMM.editable('analyticsChartCur') + '</span>' +
      '<span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--chart-prev);margin-right:4px;"></span>' + SMM.editable('analyticsChartPrev') + '</span>' +
      '</div></div>' +
      buildWeeklySvg(an.weeklyReach, pan ? pan.weeklyReach : null) +
      '</div>' +

      '<div class="card">' +
      '<strong>' + SMM.editable('analyticsBestPostTitle') + '</strong>' +
      '<p style="margin:8px 0 16px;padding:12px;background:var(--surface-tint);border:1px solid var(--border);border-radius:12px;">' +
      SMM.esc(an.bestPost || SMM.t('analyticsBestPostEmpty')) + '</p>' +
      '<strong>' + SMM.editable('analyticsNotesTitle') + '</strong>' +
      '<p class="muted" style="margin:8px 0 0;white-space:pre-line;">' +
      SMM.esc(an.notes || SMM.t('analyticsNotesEmpty')) + '</p>' +
      '</div></div>';

    container.querySelectorAll('[data-mdel]').forEach(function (b) {
      b.onclick = function () {
        var mid = b.getAttribute('data-mdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.state.lists.analyticsMetrics = SMM.state.lists.analyticsMetrics.filter(function (x) { return x.id !== mid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
