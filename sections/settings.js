/* Section 10: Settings — Currency, Clients, Editable Lists, All UI Labels & Data Controls */
(function () {
  var pendingConfirm = null; // 'clearAll' | 'loadDemo' | 'resetLabels' | null
  var labelSearch = '';
  var openGroups = { nav: true };

  function renderClientsCard() {
    return '<div class="card">' +
      '<div class="row-between" style="margin-bottom:12px;">' +
      '<h3 class="settings-section-title" style="margin:0;">Клиенты и цвета</h3>' +
      '<button class="btn btn-soft btn-sm" id="setAddClientBtn">+ Добавить клиента</button></div>' +
      '<div class="list-editor">' +
      SMM.state.clients.map(function (c, i) {
        var delBtn = SMM.state.clients.length > 1
          ? '<button class="btn btn-danger-soft btn-xs" data-cdel="' + c.id + '">×</button>'
          : '';
        return '<div class="list-row" data-crow="' + c.id + '">' +
          '<input type="color" class="color-input" data-cfield="accent" value="' + SMM.esc(c.accent || '#C87B87') + '" />' +
          '<input class="input" data-cfield="name" value="' + SMM.esc(c.name) + '" placeholder="Клиент ' + (i + 1) + '" />' +
          '<input class="input" data-cfield="niche" value="' + SMM.esc(c.niche || '') + '" placeholder="Подзаголовок (необязательно)" />' +
          '<input class="input" style="max-width:130px;min-width:90px;" data-cfield="currency" value="' + SMM.esc(c.currency || '') + '" placeholder="Валюта клиента" />' +
          delBtn + '</div>';
      }).join('') +
      '</div></div>';
  }

  function renderListBlock(listName, title, opts) {
    var list = SMM.getList(listName);
    var o = opts || {};
    return '<div class="card">' +
      '<div class="row-between" style="margin-bottom:10px;">' +
      '<h3 class="settings-section-title" style="margin:0;">' + SMM.esc(title) + '</h3>' +
      '<button class="btn btn-soft btn-xs" data-ladd="' + listName + '">+ Добавить</button></div>' +
      '<div class="list-editor">' +
      list.map(function (it) {
        var colorInp = o.hasColor
          ? '<input type="color" class="color-input" data-lfield="color" value="' + SMM.esc(it.color || '#8C7E75') + '" />'
          : '';
        var readyChk = o.hasReady
          ? '<label class="row-gap small muted" style="white-space:nowrap;cursor:pointer;">' +
            '<input type="checkbox" data-lfield="isReady"' + (it.isReady ? ' checked' : '') + ' /> готово</label>'
          : '';
        var roleSel = o.hasRole
          ? '<select class="select" data-lfield="role">' +
            '<option value="paid"' + (it.role === 'paid' ? ' selected' : '') + '>Оплачено</option>' +
            '<option value="waiting"' + (it.role === 'waiting' ? ' selected' : '') + '>Ожидается</option>' +
            '<option value="overdue"' + (it.role === 'overdue' ? ' selected' : '') + '>Просрочено</option>' +
            '<option value="other"' + (it.role === 'other' ? ' selected' : '') + '>Другое</option></select>'
          : '';
        var unitInp = o.hasMetric
          ? '<input class="input" style="max-width:95px;min-width:70px;" data-lfield="unit" value="' + SMM.esc(it.unit || '') + '" placeholder="ед. (%, шт.)" />' +
            '<select class="select" data-lfield="kind">' +
            '<option value="number"' + (it.kind === 'number' ? ' selected' : '') + '>Число</option>' +
            '<option value="decimal"' + (it.kind === 'decimal' ? ' selected' : '') + '>Дробное</option>' +
            '<option value="followers"' + (it.kind === 'followers' ? ' selected' : '') + '>Начало → конец</option></select>'
          : '';
        var delBtn = list.length > 1
          ? '<button class="btn btn-danger-soft btn-xs" data-ldel="' + listName + '" data-lid="' + SMM.esc(it.id) + '">×</button>'
          : '';
        return '<div class="list-row" data-lrow="' + listName + '" data-lid="' + SMM.esc(it.id) + '">' +
          colorInp +
          '<input class="input" data-lfield="label" value="' + SMM.esc(it.label) + '" />' +
          readyChk + roleSel + unitInp + delBtn + '</div>';
      }).join('') +
      '</div></div>';
  }

  function renderConfirmBanner() {
    if (!pendingConfirm) return '';
    if (pendingConfirm === 'clearAll') {
      return '<div class="inline-confirm">' +
        '<div><strong>Очистить весь планировщик?</strong> ' +
        '<span class="small">Все посты, рилсы, сторис, задачи, оплаты и аналитика будут удалены. Названия и валюта сохранятся.</span></div>' +
        '<div class="row-gap">' +
        '<button class="btn btn-soft btn-sm" id="cfmInlineCancel">Отмена</button>' +
        '<button class="btn btn-danger-soft btn-sm" id="cfmInlineConfirm">Да, очистить всё</button></div></div>';
    }
    if (pendingConfirm === 'loadDemo') {
      return '<div class="inline-confirm soft">' +
        '<div><strong>Загрузить нейтральный пример?</strong> ' +
        '<span class="small">Текущие записи будут заменены примерами для Клиента 1–3.</span></div>' +
        '<div class="row-gap">' +
        '<button class="btn btn-soft btn-sm" id="cfmInlineCancel">Отмена</button>' +
        '<button class="btn btn-primary btn-sm" id="cfmInlineConfirm">Да, загрузить пример</button></div></div>';
    }
    if (pendingConfirm === 'resetLabels') {
      return '<div class="inline-confirm soft">' +
        '<div><strong>Сбросить все названия и списки по умолчанию?</strong> ' +
        '<span class="small">Записи планировщика останутся на месте.</span></div>' +
        '<div class="row-gap">' +
        '<button class="btn btn-soft btn-sm" id="cfmInlineCancel">Отмена</button>' +
        '<button class="btn btn-primary btn-sm" id="cfmInlineConfirm">Да, сбросить названия</button></div></div>';
    }
    return '';
  }

  function renderLabelsCard() {
    var q = labelSearch.trim().toLowerCase();
    var groupsHtml = window.SMM_DEFAULTS.LABEL_GROUPS.map(function (grp) {
      var keys = grp.keys.filter(function (k) {
        if (!q) return true;
        var cur = (SMM.t(k) || '').toLowerCase();
        var def = (window.SMM_DEFAULTS.LABELS[k] || '').toLowerCase();
        return cur.indexOf(q) !== -1 || def.indexOf(q) !== -1 || k.toLowerCase().indexOf(q) !== -1;
      });
      if (!keys.length) return '';
      var isOpen = !!q || !!openGroups[grp.id];
      return '<details class="label-group-card" data-lgrp="' + grp.id + '"' + (isOpen ? ' open' : '') + '>' +
        '<summary><span>' + SMM.esc(grp.title) + '</span><span class="small muted">' + keys.length + '</span></summary>' +
        '<div class="label-grid">' +
        keys.map(function (k) {
          var def = window.SMM_DEFAULTS.LABELS[k] || k;
          return '<div class="label-item">' +
            '<span class="label-item-hint">' + SMM.esc(def) + '</span>' +
            '<input class="input" data-label-key="' + SMM.esc(k) + '" value="' + SMM.esc(SMM.t(k)) + '" /></div>';
        }).join('') +
        '</div></details>';
    }).join('');

    return '<div class="card">' +
      '<div class="row-between" style="margin-bottom:12px;">' +
      '<div><h3 class="settings-section-title" style="margin:0;">Все подписи интерфейса</h3>' +
      '<p class="small muted" style="margin:2px 0 0;">Также любую подпись можно редактировать на месте двойным кликом или нажатием на ✎</p></div>' +
      '<input class="input" id="labelSearchInput" style="max-width:240px;" value="' + SMM.esc(labelSearch) + '" placeholder="Найти подпись..." /></div>' +
      (groupsHtml || '<div class="empty-state small">Ничего не найдено</div>') +
      '</div>';
  }

  SMM.sections.settings = function (container) {
    var previewAmt = SMM.formatMoney(12500, { currency: '' });

    container.innerHTML =
      '<div class="section-header"><div>' +
      '<h2 class="section-title">' + SMM.editable('nav_settings') + '</h2>' +
      '<p class="section-sub">Настройте валюту, клиентов, статусы, списки и любые названия в интерфейсе</p>' +
      '</div></div>' +

      '<div class="settings-stack">' +
      '<div class="card" id="settingsThemeCard">' +
      '<h3 class="settings-section-title">🎨 Цвета интерфейса и палитры</h3>' +
      SMM.renderThemeStudioHtml() +
      '</div>' +

      '<div class="card">' +
      '<h3 class="settings-section-title">Основные настройки и данные</h3>' +
      '<div class="form-grid">' +
      '<div class="form-field"><label class="form-label">Название приложения</label>' +
      '<input class="input" id="setAppTitle" value="' + SMM.esc(SMM.t('appTitle')) + '" /></div>' +
      '<div class="form-field"><label class="form-label">Валюта (свободный текст, по умолчанию пусто)</label>' +
      '<input class="input" id="setGlobalCurrency" value="' + SMM.esc(SMM.state.currency || '') + '" placeholder="например: zł, $, €, грн" />' +
      '<span class="small muted" id="currencyPreview">Пример отображения суммы: <strong>' + SMM.esc(previewAmt) + '</strong></span></div>' +
      '</div>' +
      '<div class="row-gap mt-16">' +
      '<button class="btn btn-soft btn-sm" id="btnAskResetLabels">Сбросить названия по умолчанию</button>' +
      '<button class="btn btn-soft btn-sm" id="btnAskLoadDemo">Загрузить пример</button>' +
      '<button class="btn btn-danger-soft btn-sm" id="btnAskClearAll">Очистить всё</button>' +
      '</div>' +
      renderConfirmBanner() +
      '</div>' +

      renderClientsCard() +

      '<div class="grid-2">' +
      renderListBlock('statuses', 'Статусы контента', { hasColor: true, hasReady: true }) +
      renderListBlock('paymentStatuses', 'Статусы оплат', { hasColor: true, hasRole: true }) +
      renderListBlock('taskPriorities', 'Приоритеты задач', { hasColor: true }) +
      renderListBlock('postFormats', 'Форматы постов', { hasColor: true }) +
      renderListBlock('telegramTypes', 'Типы постов Telegram', { hasColor: true }) +
      renderListBlock('analyticsMetrics', 'Метрики аналитики', { hasColor: true, hasMetric: true }) +
      '</div>' +

      renderLabelsCard() +
      '</div>';

    /* Theme Studio */
    SMM.bindThemeStudio(document.getElementById('settingsThemeCard'));

    /* App Title & Global Currency */
    document.getElementById('setAppTitle').oninput = function () {
      SMM.state.labels.appTitle = this.value;
      SMM.save();
      SMM.renderChrome();
    };
    document.getElementById('setGlobalCurrency').oninput = function () {
      SMM.state.currency = this.value;
      SMM.save();
      var pv = document.getElementById('currencyPreview');
      if (pv) pv.innerHTML = 'Пример отображения суммы: <strong>' + SMM.esc(SMM.formatMoney(12500, { currency: '' })) + '</strong>';
    };

    /* In-page Data Action Confirmations (no window.confirm) */
    document.getElementById('btnAskResetLabels').onclick = function () {
      pendingConfirm = pendingConfirm === 'resetLabels' ? null : 'resetLabels';
      SMM.render();
    };
    document.getElementById('btnAskLoadDemo').onclick = function () {
      pendingConfirm = pendingConfirm === 'loadDemo' ? null : 'loadDemo';
      SMM.render();
    };
    document.getElementById('btnAskClearAll').onclick = function () {
      pendingConfirm = pendingConfirm === 'clearAll' ? null : 'clearAll';
      SMM.render();
    };
    var cfmCancel = document.getElementById('cfmInlineCancel');
    var cfmConfirm = document.getElementById('cfmInlineConfirm');
    if (cfmCancel) cfmCancel.onclick = function () { pendingConfirm = null; SMM.render(); };
    if (cfmConfirm) cfmConfirm.onclick = function () {
      var act = pendingConfirm;
      pendingConfirm = null;
      if (act === 'clearAll') SMM.clearAllData();
      else if (act === 'loadDemo') SMM.resetDemo();
      else if (act === 'resetLabels') SMM.resetLabelsAndLists();
    };

    /* Clients Editor */
    document.getElementById('setAddClientBtn').onclick = function () {
      var palette = ['#C87B87', '#8E9864', '#C79A6B', '#7B8FA1', '#9B7EA8'];
      var col = palette[SMM.state.clients.length % palette.length];
      SMM.state.clients.push({
        id: SMM.uid('c'),
        name: 'Клиент ' + (SMM.state.clients.length + 1),
        niche: '',
        accent: col,
        accentSoft: SMM.hexToSoftBg(col, 0.22),
        currency: '',
        months: {}
      });
      SMM.save();
      SMM.render();
    };

    container.querySelectorAll('[data-crow]').forEach(function (row) {
      var cid = row.getAttribute('data-crow');
      var client = SMM.state.clients.find(function (x) { return x.id === cid; });
      if (!client) return;
      row.querySelectorAll('[data-cfield]').forEach(function (inp) {
        var f = inp.getAttribute('data-cfield');
        inp.oninput = function () {
          client[f] = inp.value;
          if (f === 'accent') client.accentSoft = SMM.hexToSoftBg(inp.value, 0.22);
          SMM.save();
          SMM.renderClients();
        };
      });
    });

    container.querySelectorAll('[data-cdel]').forEach(function (btn) {
      btn.onclick = function () {
        if (SMM.state.clients.length <= 1) return;
        var cid = btn.getAttribute('data-cdel');
        SMM.confirmAction('Удалить этого клиента и все его данные?', function () {
          SMM.state.clients = SMM.state.clients.filter(function (x) { return x.id !== cid; });
          if (SMM.state.activeClientId === cid) SMM.state.activeClientId = SMM.state.clients[0].id;
          SMM.save();
          SMM.render();
        });
      };
    });

    /* Lists Editor */
    container.querySelectorAll('[data-ladd]').forEach(function (btn) {
      btn.onclick = function () {
        var ln = btn.getAttribute('data-ladd');
        var list = SMM.state.lists[ln];
        if (!Array.isArray(list)) return;
        var sw = SMM.ITEM_SWATCHES || ['#C87B87', '#8E9864', '#C79A6B', '#7B8FA1', '#9B7EA8'];
        var nextCol = sw[list.length % sw.length];
        if (ln === 'statuses') {
          list.push({ id: SMM.uid('st'), label: 'Новый статус', color: nextCol, isReady: false });
        } else if (ln === 'paymentStatuses') {
          list.push({ id: SMM.uid('ps'), label: 'Новый статус', color: nextCol, role: 'other' });
        } else if (ln === 'taskPriorities') {
          list.push({ id: SMM.uid('pr'), label: 'Новый приоритет', color: nextCol });
        } else if (ln === 'analyticsMetrics') {
          list.push({ id: SMM.uid('m'), label: 'Новая метрика', unit: '', kind: 'number', color: nextCol });
        } else {
          list.push({ id: SMM.uid('it'), label: 'Новый пункт', color: nextCol });
        }
        SMM.save();
        SMM.render();
      };
    });

    container.querySelectorAll('[data-lrow]').forEach(function (row) {
      var ln = row.getAttribute('data-lrow');
      var lid = row.getAttribute('data-lid');
      var list = SMM.state.lists[ln] || [];
      var item = list.find(function (x) { return x.id === lid; });
      if (!item) return;
      row.querySelectorAll('[data-lfield]').forEach(function (inp) {
        var f = inp.getAttribute('data-lfield');
        var handler = function () {
          item[f] = inp.type === 'checkbox' ? inp.checked : inp.value;
          SMM.save();
        };
        inp.oninput = handler;
        inp.onchange = handler;
      });
    });

    container.querySelectorAll('[data-ldel]').forEach(function (btn) {
      btn.onclick = function () {
        var ln = btn.getAttribute('data-ldel');
        var lid = btn.getAttribute('data-lid');
        var list = SMM.state.lists[ln];
        if (!Array.isArray(list) || list.length <= 1) return;
        SMM.state.lists[ln] = list.filter(function (x) { return x.id !== lid; });
        SMM.save();
        SMM.render();
      };
    });

    /* Labels Search & Live Editing */
    var searchInp = document.getElementById('labelSearchInput');
    if (searchInp) {
      searchInp.oninput = function () {
        labelSearch = this.value;
        var pos = this.selectionStart;
        SMM.render();
        var nextInp = document.getElementById('labelSearchInput');
        if (nextInp) { nextInp.focus(); nextInp.setSelectionRange(pos, pos); }
      };
    }

    container.querySelectorAll('[data-lgrp]').forEach(function (det) {
      det.ontoggle = function () {
        openGroups[det.getAttribute('data-lgrp')] = det.open;
      };
    });

    container.querySelectorAll('[data-label-key]').forEach(function (inp) {
      inp.oninput = function () {
        var k = inp.getAttribute('data-label-key');
        SMM.state.labels[k] = inp.value;
        SMM.save();
        SMM.renderChrome();
        SMM.renderNav();
      };
    });
  };
})();
