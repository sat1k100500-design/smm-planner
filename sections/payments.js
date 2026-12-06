/* Section 7: Payments & Billing Table */
(function () {
  function openPayForm(item) {
    var md = SMM.getMonthData();
    var isNew = !item;
    var pStatuses = SMM.getList('paymentStatuses');
    var defaultSt = pStatuses.find(function (s) { return s.role === 'waiting'; }) || pStatuses[0];
    var p = item || {
      id: SMM.uid('pay'),
      service: '',
      amount: 0,
      invoiceDate: SMM.monthKey() + '-01',
      dueDate: SMM.monthKey() + '-10',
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
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'btnAdd' : 'btnSave')) + '</button></div></form>'
    );

    document.getElementById('payForm').onsubmit = function (e) {
      e.preventDefault();
      p.service = this.service.value.trim();
      p.amount = Number(this.amount.value) || 0;
      p.status = this.status.value;
      p.invoiceDate = this.invoiceDate.value;
      p.dueDate = this.dueDate.value;
      if (isNew) md.payments.push(p);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.payments = function (container) {
    var md = SMM.getMonthData();
    SMM.setQuickAction('<button class="btn btn-primary" id="addPayBtn">' + SMM.editable('paymentsAddBtn') + '</button>');
    document.getElementById('addPayBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openPayForm(null);
    };

    var total = 0, paid = 0, remaining = 0;
    md.payments.forEach(function (p) {
      var amt = Number(p.amount) || 0;
      total += amt;
      if (SMM.isPaymentPaid(p.status)) paid += amt;
      else remaining += amt;
    });

    var pStatuses = SMM.getList('paymentStatuses');

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('paymentsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('paymentsSub') + '</p></div></div>' +

      '<div class="grid-3">' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('paymentsKpiTotal') + '</div>' +
      '<div class="kpi-value">' + SMM.esc(SMM.formatMoney(total)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('paymentsKpiTotalMeta') + ' (' + md.payments.length + ')</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('paymentsKpiPaid') + '</div>' +
      '<div class="kpi-value" style="color:#546233;">' + SMM.esc(SMM.formatMoney(paid)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('paymentsKpiPaidMeta') + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('paymentsKpiRemain') + '</div>' +
      '<div class="kpi-value" style="color:#A75E6A;">' + SMM.esc(SMM.formatMoney(remaining)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('paymentsKpiRemainMeta') + '</div></div>' +
      '</div>' +

      '<div class="card mt-16">' +
      (md.payments.length ? '<div class="table-wrap"><table class="data-table">' +
        '<thead><tr><th>' + SMM.editable('paymentsColService') + '</th><th>' + SMM.editable('paymentsColAmount') + '</th>' +
        '<th>' + SMM.editable('paymentsColInvoice') + '</th><th>' + SMM.editable('paymentsColDue') + '</th>' +
        '<th>' + SMM.editable('paymentsColStatus') + '</th><th></th></tr></thead><tbody>' +
        md.payments.map(function (p) {
          var meta = SMM.getListItem('paymentStatuses', p.status);
          var isOv = SMM.isPaymentOverdue(p.status);
          return '<tr class="' + (isOv ? 'row-overdue' : '') + '">' +
            '<td><strong>' + SMM.esc(p.service) + '</strong></td>' +
            '<td style="white-space:nowrap;"><strong>' + SMM.esc(SMM.formatMoney(p.amount)) + '</strong></td>' +
            '<td>' + SMM.formatShortDate(p.invoiceDate) + '</td>' +
            '<td>' + SMM.formatShortDate(p.dueDate) + '</td>' +
            '<td><button class="badge" style="background:' + SMM.hexToSoftBg(meta.color, 0.17) + ';color:' + SMM.esc(meta.color) + ';" data-ptoggle="' + p.id + '">' +
            SMM.esc(meta.label) + '</button></td>' +
            '<td style="white-space:nowrap;">' +
            '<button class="btn btn-soft btn-xs" data-pedit="' + p.id + '">' + SMM.esc(SMM.t('btnEditShort')) + '</button> ' +
            '<button class="btn btn-danger-soft btn-xs" data-pdel="' + p.id + '">×</button>' +
            '</td></tr>';
        }).join('') +
        '</tbody></table></div>'
        : '<div class="empty-state">' + SMM.editable('paymentsEmpty') + '</div>') +
      '</div>';

    container.querySelectorAll('[data-ptoggle]').forEach(function (b) {
      b.onclick = function () {
        var p = md.payments.find(function (x) { return x.id === b.getAttribute('data-ptoggle'); });
        if (!p || !pStatuses.length) return;
        var ids = pStatuses.map(function (s) { return s.id; });
        var cur = SMM.getListItem('paymentStatuses', p.status).id;
        p.status = ids[(ids.indexOf(cur) + 1) % ids.length];
        SMM.save();
        SMM.render();
      };
    });
    container.querySelectorAll('[data-pedit]').forEach(function (b) {
      b.onclick = function () {
        var p = md.payments.find(function (x) { return x.id === b.getAttribute('data-pedit'); });
        if (p) openPayForm(p);
      };
    });
    container.querySelectorAll('[data-pdel]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-pdel');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.payments = md.payments.filter(function (x) { return x.id !== pid; });
          SMM.save();
          SMM.render();
        });
      };
    });
  };
})();
