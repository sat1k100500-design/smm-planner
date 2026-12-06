/* Section 7: Payments & Billing Table + Monthly Sorting */
(function () {
  var sortMode = 'date_asc';

  function openPayForm(item, origMk, presetMk) {
    var baseMk = origMk || presetMk || SMM.monthKey();
    var isNew = !item;
    var pStatuses = SMM.getList('paymentStatuses');
    var defaultSt = pStatuses.find(function (s) { return s.role === 'waiting'; }) || pStatuses[0];
    var p = item || {
      id: SMM.uid('pay'),
      service: '',
      amount: 0,
      invoiceDate: baseMk + '-01',
      dueDate: baseMk + '-10',
      status: defaultSt ? defaultSt.id : 'waiting'
    };

    var curSym = SMM.getCurrency();
    var amtSuffix = curSym ? ' (' + SMM.esc(curSym) + ')' : '';

    SMM.openModal(SMM.editable(isNew ? 'paymentsModalNew' : 'paymentsModalEdit'),
      '<form id="payForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('paymentsFieldService') + '</label>' +
      '<input class="input" name="service" value="' + SMM.esc(p.service) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('paymentsFieldAmount') + amtSuffix + '</label>' +
      '<input type="number" class="input" name="amount" value="' + (p.amount || 0) + '" min="0" step="any" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('paymentsFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.listSelectOptions('paymentStatuses', p.status) + '</select></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('paymentsFieldInvoice') + '</label>' +
      '<input type="date" class="input" name="invoiceDate" value="' + SMM.esc(p.invoiceDate) + '" /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('paymentsFieldDue') + '</label>' +
      '<input type="date" class="input" name="dueDate" value="' + SMM.esc(p.dueDate) + '" /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', p.color) + '</div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('payForm');
    SMM.bindColorPickers(form);
    form.onsubmit = function (e) {
      e.preventDefault();
      p.service = this.service.value.trim();
      p.amount = Number(this.amount.value) || 0;
      p.status = this.status.value;
      p.invoiceDate = this.invoiceDate.value;
      p.dueDate = this.dueDate.value;
      p.color = this.color ? (this.color.value || '') : '';
      var dateKey = p.dueDate ? 'dueDate' : 'invoiceDate';
      SMM.upsertMonthItem('payments', p, dateKey, isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function renderPayTable(list, mk) {
    return '<div class="card"><div class="table-wrap"><table class="data-table">' +
      '<thead><tr><th>' + SMM.editable('paymentsColService') + '</th><th>' + SMM.editable('paymentsColAmount') + '</th>' +
      '<th>' + SMM.editable('paymentsColInvoice') + '</th><th>' + SMM.editable('paymentsColDue') + '</th>' +
      '<th>' + SMM.editable('paymentsColStatus') + '</th><th></th></tr></thead><tbody>' +
      list.map(function (p) {
        var meta = SMM.getListItem('paymentStatuses', p.status);
        var isOv = SMM.isPaymentOverdue(p.status);
        var hasCol = SMM.isHexColor(p.color);
        var trSt = hasCol ? ' style="background:' + SMM.hexToSoftBg(p.color, 0.11) + ';"' : '';
        var tdFirstSt = hasCol ? ' style="border-left:4px solid ' + SMM.esc(p.color) + ';"' : '';
        return '<tr class="' + (isOv ? 'row-overdue' : '') + '"' + trSt + '>' +
          '<td' + tdFirstSt + '><strong>' + SMM.esc(p.service) + '</strong></td>' +
          '<td style="white-space:nowrap;"><strong>' + SMM.esc(SMM.formatMoney(p.amount)) + '</strong></td>' +
          '<td>' + SMM.formatShortDate(p.invoiceDate) + '</td>' +
          '<td>' + SMM.formatShortDate(p.dueDate) + '</td>' +
          '<td><button class="badge" style="background:' + SMM.hexToSoftBg(meta.color, 0.17) + ';color:' + SMM.esc(meta.color) + ';" data-ptoggle="' + p.id + '" data-mk="' + mk + '">' +
          SMM.esc(meta.label) + '</button></td>' +
          '<td style="white-space:nowrap;">' +
          '<button class="btn btn-soft btn-xs" data-pedit="' + p.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button> ' +
          '<button class="btn btn-danger-soft btn-xs" data-pdel="' + p.id + '" data-mk="' + mk + '">×</button>' +
          '</td></tr>';
      }).join('') +
      '</tbody></table></div></div>';
  }

  SMM.sections.payments = function (container) {
    var curMk = SMM.monthKey();
    var md = SMM.getMonthData();
    var byMonth = sortMode === 'month_asc' || sortMode === 'month_desc';
    var isDesc = sortMode === 'date_desc' || sortMode === 'month_desc';

    SMM.setQuickAction('<button class="btn btn-primary" id="addPayBtn">' + SMM.editable('paymentsAddBtn') + '</button>');
    document.getElementById('addPayBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openPayForm(null);
    };

    var allMonths = SMM.getAllMonths(sortMode === 'month_desc' ? 'desc' : 'asc');
    var scopeItems = [];
    if (byMonth) {
      allMonths.forEach(function (m) { scopeItems = scopeItems.concat(m.data.payments || []); });
    } else {
      scopeItems = md.payments || [];
    }

    var total = 0, paid = 0, remaining = 0;
    scopeItems.forEach(function (p) {
      var amt = Number(p.amount) || 0;
      total += amt;
      if (SMM.isPaymentPaid(p.status)) paid += amt;
      else remaining += amt;
    });

    var pStatuses = SMM.getList('paymentStatuses');
    var bodyHtml = '';

    if (byMonth) {
      bodyHtml = '<div class="mt-16">' + allMonths.map(function (m) {
        var list = (m.data.payments || []).slice().sort(function (a, b) {
          var da = a.dueDate || a.invoiceDate || '';
          var db = b.dueDate || b.invoiceDate || '';
          var c = da.localeCompare(db);
          return isDesc ? -c : c;
        });
        var mSum = list.reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
        return '<div class="month-group">' +
          '<div class="month-heading">' +
          '<div class="month-heading-title"><h3>' + SMM.esc(m.label) + '</h3>' +
          '<span class="month-meta-pill">' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + ' · ' + SMM.esc(SMM.formatMoney(mSum)) + '</span></div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-padd-mk="' + m.mk + '">+ ' + SMM.esc(SMM.t('btnAdd')) + '</button>' +
          '<button class="btn btn-soft btn-xs" data-jump-mk="' + m.mk + '">' + SMM.esc(SMM.t('monthOpenBtn')) + '</button>' +
          '</div></div>' +
          (list.length ? renderPayTable(list, m.mk) : '<div class="empty-state small">' + SMM.editable('monthEmpty') + '</div>') +
          '</div>';
      }).join('') + '</div>';
    } else {
      var list = (md.payments || []).slice().sort(function (a, b) {
        var da = a.dueDate || a.invoiceDate || '';
        var db = b.dueDate || b.invoiceDate || '';
        var c = da.localeCompare(db);
        return isDesc ? -c : c;
      });
      bodyHtml = '<div class="mt-16">' +
        (list.length ? renderPayTable(list, curMk)
          : '<div class="card"><div class="empty-state">' + SMM.editable('paymentsEmpty') + '</div></div>') +
        '</div>';
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('paymentsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('paymentsSub') + '</p></div>' +
      SMM.sortSelectHtml('paySortSelect', sortMode) + '</div>' +

      '<div class="grid-3">' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('paymentsKpiTotal') + '</div>' +
      '<div class="kpi-value">' + SMM.esc(SMM.formatMoney(total)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('paymentsKpiTotalMeta') + ' (' + scopeItems.length + ')</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('paymentsKpiPaid') + '</div>' +
      '<div class="kpi-value" style="color:var(--olive-deep);">' + SMM.esc(SMM.formatMoney(paid)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('paymentsKpiPaidMeta') + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('paymentsKpiRemain') + '</div>' +
      '<div class="kpi-value" style="color:var(--rose-deep);">' + SMM.esc(SMM.formatMoney(remaining)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('paymentsKpiRemainMeta') + '</div></div>' +
      '</div>' +
      bodyHtml;

    var sortEl = document.getElementById('paySortSelect');
    if (sortEl) sortEl.onchange = function () { sortMode = this.value; SMM.render(); };

    container.querySelectorAll('[data-jump-mk]').forEach(function (b) {
      b.onclick = function () { sortMode = 'date_asc'; SMM.jumpToMonthKey(b.getAttribute('data-jump-mk')); };
    });
    container.querySelectorAll('[data-padd-mk]').forEach(function (b) {
      b.onclick = function () { openPayForm(null, null, b.getAttribute('data-padd-mk')); };
    });
    container.querySelectorAll('[data-ptoggle]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('payments', b.getAttribute('data-ptoggle'), b.getAttribute('data-mk'));
        if (!hit || !pStatuses.length) return;
        var ids = pStatuses.map(function (s) { return s.id; });
        var cur = SMM.getListItem('paymentStatuses', hit.item.status).id;
        hit.item.status = ids[(ids.indexOf(cur) + 1) % ids.length];
        SMM.save();
        SMM.render();
      };
    });
    container.querySelectorAll('[data-pedit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('payments', b.getAttribute('data-pedit'), b.getAttribute('data-mk'));
        if (hit) openPayForm(hit.item, hit.mk);
      };
    });
    container.querySelectorAll('[data-pdel]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-pdel');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('payments', pid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
