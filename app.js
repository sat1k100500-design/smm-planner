/* Core Application Engine */
(function () {
  var STORAGE_KEY = 'smm_content_space_v2';
  var SCHEMA_VERSION = 2;

  var MONTHS_RU = [
    'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
    'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
  ];

  var NAV_IDS = [
    'home', 'visual', 'posts', 'stories',
    'tasks', 'threads', 'telegram', 'payments', 'analytics'
  ];

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 9);
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function isHexColor(str) {
    return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(str || '').trim());
  }

  function normalizeHex(str, fallback) {
    var s = String(str || '').trim();
    if (!isHexColor(s)) return fallback || '#8C7E75';
    var h = s.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return '#' + h.toUpperCase();
  }

  function hexLuminance(hex) {
    var h = normalizeHex(hex, '#FAF7F2').slice(1);
    var r = parseInt(h.slice(0, 2), 16) / 255;
    var g = parseInt(h.slice(2, 4), 16) / 255;
    var b = parseInt(h.slice(4, 6), 16) / 255;
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  function shadeHex(hex, delta) {
    var h = normalizeHex(hex, '#8C7E75').slice(1);
    var clamp = function (v) { return Math.max(0, Math.min(255, v)); };
    var r = clamp(parseInt(h.slice(0, 2), 16) + delta);
    var g = clamp(parseInt(h.slice(2, 4), 16) + delta);
    var b = clamp(parseInt(h.slice(4, 6), 16) + delta);
    return '#' + [r, g, b].map(function (n) { return n.toString(16).padStart(2, '0'); }).join('').toUpperCase();
  }

  function hexToSoftBg(hex, alpha) {
    var a = alpha != null ? alpha : 0.16;
    var h = String(hex || '#8C7E75').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (h.length !== 6) return 'rgba(140,126,117,' + a + ')';
    var r = parseInt(h.slice(0, 2), 16) || 140;
    var g = parseInt(h.slice(2, 4), 16) || 126;
    var b = parseInt(h.slice(4, 6), 16) || 117;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  function ensureStateIntegrity(st) {
    var def = window.SMM_DEFAULTS;
    if (!st || typeof st !== 'object') {
      return typeof window.SMM_DEMO === 'function' ? window.SMM_DEMO() : def.createEmptyState();
    }
    st.schemaVersion = SCHEMA_VERSION;
    if (typeof st.currency !== 'string') st.currency = '';
    if (!st.theme || typeof st.theme !== 'object') st.theme = clone(def.THEME);
    Object.keys(def.THEME).forEach(function (tk) {
      if (!isHexColor(st.theme[tk])) st.theme[tk] = def.THEME[tk];
    });
    if (!st.labels || typeof st.labels !== 'object') st.labels = {};
    Object.keys(def.LABELS).forEach(function (k) {
      if (typeof st.labels[k] !== 'string') st.labels[k] = def.LABELS[k];
    });
    if (st.labels.nav_posts === 'Посты IG') st.labels.nav_posts = def.LABELS.nav_posts;
    if (st.labels.postsTitle === 'Instagram посты') st.labels.postsTitle = def.LABELS.postsTitle;
    if (st.labels.postsSub === 'Нажмите «Кадры» на любом посте, чтобы открыть редактор карусели') {
      st.labels.postsSub = def.LABELS.postsSub;
    }
    if (st.labels.postsEmptyWeek === 'На этой неделе постов пока нет') {
      st.labels.postsEmptyWeek = def.LABELS.postsEmptyWeek;
    }
    if (!st.lists || typeof st.lists !== 'object') st.lists = {};
    Object.keys(def.LISTS).forEach(function (lk) {
      if (!Array.isArray(st.lists[lk]) || !st.lists[lk].length) {
        st.lists[lk] = clone(def.LISTS[lk]);
      } else {
        var defList = def.LISTS[lk];
        if (defList.some(function (x) { return !!x.color; })) {
          st.lists[lk].forEach(function (it, idx) {
            if (!isHexColor(it.color)) {
              var match = defList.find(function (d) { return d.id === it.id; }) || defList[idx % defList.length];
              it.color = (match && match.color) ? match.color : '#8C7E75';
            }
          });
        }
      }
    });
    if (!Array.isArray(st.clients) || !st.clients.length) {
      st.clients = def.createEmptyState().clients;
    }
    st.clients.forEach(function (c, i) {
      if (!c.id) c.id = uid('c');
      if (!c.name) c.name = 'Клиент ' + (i + 1);
      if (typeof c.niche !== 'string') c.niche = '';
      if (!c.accent) c.accent = '#C87B87';
      if (!c.accentSoft) c.accentSoft = hexToSoftBg(c.accent, 0.22);
      if (typeof c.currency !== 'string') c.currency = '';
      if (!c.months || typeof c.months !== 'object') c.months = {};
    });
    if (!st.clients.some(function (c) { return c.id === st.activeClientId; })) {
      st.activeClientId = st.clients[0].id;
    }
    if (!st.notes || typeof st.notes !== 'object') {
      st.notes = def.createEmptyNotes ? def.createEmptyNotes() : { scratchpad: '', scratchpadColor: '', dailyNotes: {}, priorities: [], cards: [] };
    }
    if (typeof st.notes.scratchpad !== 'string') st.notes.scratchpad = '';
    if (typeof st.notes.scratchpadColor !== 'string') st.notes.scratchpadColor = '';
    if (!st.notes.dailyNotes || typeof st.notes.dailyNotes !== 'object') st.notes.dailyNotes = {};
    if (!Array.isArray(st.notes.priorities)) st.notes.priorities = [];
    if (!Array.isArray(st.notes.cards)) st.notes.cards = [];
    var nowD = new Date();
    var todayLocal = nowD.getFullYear() + '-' + String(nowD.getMonth() + 1).padStart(2, '0') + '-' + String(nowD.getDate()).padStart(2, '0');
    st.notes.priorities.forEach(function (p) {
      if (!p.date) p.date = p.due || todayLocal;
      if (typeof p.time !== 'string') p.time = '';
    });
    if (st.labels.notesTitle === 'Заметки и приоритеты') st.labels.notesTitle = def.LABELS.notesTitle;
    if (st.labels.notesSub === 'Личное пространство для планирования работы, приоритетов и идей по всем клиентам') st.labels.notesSub = def.LABELS.notesSub;
    if (st.labels.notesPrioTitle === 'Приоритеты и план работы') st.labels.notesPrioTitle = def.LABELS.notesPrioTitle;
    if (st.labels.notesPrioPlaceholder === 'Добавить задачу или приоритет...') st.labels.notesPrioPlaceholder = def.LABELS.notesPrioPlaceholder;
    if (st.labels.notesPrioEmpty === 'Приоритетов пока нет — добавьте первый выше') st.labels.notesPrioEmpty = def.LABELS.notesPrioEmpty;
    if (st.labels.notesPadTitle === 'Быстрый блокнот') st.labels.notesPadTitle = def.LABELS.notesPadTitle;
    if (!st.activeSection || st.activeSection === 'reels') st.activeSection = st.activeSection === 'reels' ? 'posts' : 'home';
    if (typeof st.year !== 'number') st.year = new Date().getFullYear();
    if (typeof st.month !== 'number') st.month = new Date().getMonth();
    return st;
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.schemaVersion === SCHEMA_VERSION && Array.isArray(parsed.clients) && parsed.clients.length) {
          return ensureStateIntegrity(parsed);
        }
      }
    } catch (e) { /* localStorage unavailable */ }
    var fresh = typeof window.SMM_DEMO === 'function' ? window.SMM_DEMO() : window.SMM_DEFAULTS.createEmptyState();
    return ensureStateIntegrity(fresh);
  }

  var SMM = {
    state: null,
    sections: {},
    GRADIENTS: window.SMM_DEFAULTS.GRADIENTS,
    MONTHS_RU: MONTHS_RU,
    NAV_IDS: NAV_IDS,
    uid: uid,
    esc: esc,
    clone: clone,
    hexToSoftBg: hexToSoftBg,

    save: function () {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch (e) { /* quota or privacy mode */ }
    },

    t: function (key) {
      if (this.state && this.state.labels && typeof this.state.labels[key] === 'string') {
        return this.state.labels[key];
      }
      var d = window.SMM_DEFAULTS.LABELS[key];
      return typeof d === 'string' ? d : key;
    },

    editable: function (key, opts) {
      var o = opts || {};
      var txt = this.t(key);
      var pen = o.noPen ? '' : '<span class="ed-pen" data-ed-pen="1" role="button" tabindex="0">✎</span>';
      return '<span class="ed-wrap' + (o.cls ? ' ' + o.cls : '') + '" data-ed-key="' + esc(key) + '">' +
        '<span class="ed-text">' + esc(txt) + '</span>' + pen + '</span>';
    },

    editableListItem: function (listName, id, fallback) {
      var it = this.getListItem(listName, id);
      var txt = it ? it.label : (fallback || id);
      return '<span class="ed-wrap" data-ed-list="' + esc(listName) + '" data-ed-id="' + esc(id) + '">' +
        '<span class="ed-text">' + esc(txt) + '</span>' +
        '<span class="ed-pen" data-ed-pen="1" role="button" tabindex="0">✎</span></span>';
    },

    getCurrency: function (client) {
      var c = client || this.getClient();
      if (c && c.currency && c.currency.trim()) return c.currency.trim();
      return (this.state && this.state.currency ? this.state.currency.trim() : '');
    },

    formatMoney: function (amount, client) {
      var sym = this.getCurrency(client);
      var num = (Number(amount) || 0).toLocaleString('ru-RU');
      return sym ? num + ' ' + sym : num;
    },

    getList: function (name) {
      if (this.state && this.state.lists && Array.isArray(this.state.lists[name]) && this.state.lists[name].length) {
        return this.state.lists[name];
      }
      return window.SMM_DEFAULTS.LISTS[name] || [];
    },

    getListItem: function (name, idOrLabel) {
      var list = this.getList(name);
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === idOrLabel || list[i].label === idOrLabel) return list[i];
      }
      return list[0] || { id: idOrLabel, label: String(idOrLabel || ''), color: '#8C7E75' };
    },

    getListLabel: function (name, idOrLabel) {
      var it = this.getListItem(name, idOrLabel);
      return it ? it.label : String(idOrLabel || '');
    },

    badgeHtml: function (label, color) {
      var col = color || '#8C7E75';
      return '<span class="badge" style="background:' + hexToSoftBg(col, 0.17) + ';color:' + esc(col) + ';">' + esc(label) + '</span>';
    },

    listBadge: function (listName, idOrLabel) {
      var m = this.getListItem(listName, idOrLabel);
      return this.badgeHtml(m.label, m.color);
    },

    statusBadge: function (st) {
      return this.listBadge('statuses', st);
    },

    statusBarColor: function (st) {
      var m = this.getListItem('statuses', st);
      return (m && m.color) ? m.color : '#8C7E75';
    },

    isStatusReady: function (st) {
      var m = this.getListItem('statuses', st);
      return !!(m && m.isReady);
    },

    isPaymentPaid: function (st) {
      var m = this.getListItem('paymentStatuses', st);
      return !!(m && m.role === 'paid');
    },

    isPaymentOverdue: function (st) {
      var m = this.getListItem('paymentStatuses', st);
      return !!(m && m.role === 'overdue');
    },

    listSelectOptions: function (listName, cur) {
      var list = this.getList(listName);
      var curItem = this.getListItem(listName, cur);
      var curId = curItem ? curItem.id : cur;
      return list.map(function (it) {
        return '<option value="' + esc(it.id) + '"' + (curId === it.id ? ' selected' : '') + '>' + esc(it.label) + '</option>';
      }).join('');
    },

    statusSelectOptions: function (cur) {
      return this.listSelectOptions('statuses', cur);
    },

    isHexColor: isHexColor,
    shadeHex: shadeHex,

    getTheme: function () {
      var def = window.SMM_DEFAULTS.THEME;
      var cur = (this.state && this.state.theme) ? this.state.theme : {};
      var res = {};
      Object.keys(def).forEach(function (k) {
        res[k] = isHexColor(cur[k]) ? normalizeHex(cur[k], def[k]) : def[k];
      });
      return res;
    },

    applyTheme: function () {
      var t = this.getTheme();
      var dark = hexLuminance(t.bg) < 0.45;
      var root = document.documentElement.style;
      root.setProperty('--bg', t.bg);
      root.setProperty('--bg-soft', t.bgSoft);
      root.setProperty('--surface', t.surface);
      root.setProperty('--surface-tint', t.surfaceTint);
      root.setProperty('--border', t.border);
      root.setProperty('--border-strong', shadeHex(t.border, dark ? 22 : -16));
      root.setProperty('--text', t.text);
      root.setProperty('--text-muted', t.textMuted);
      root.setProperty('--text-light', shadeHex(t.textMuted, dark ? -26 : 34));
      root.setProperty('--espresso', t.primary);
      root.setProperty('--espresso-hover', shadeHex(t.primary, dark ? 18 : 20));
      root.setProperty('--btn-primary-text', t.primaryText);
      root.setProperty('--rose', t.rose);
      root.setProperty('--rose-soft', hexToSoftBg(t.rose, dark ? 0.24 : 0.19));
      root.setProperty('--rose-hover', hexToSoftBg(t.rose, dark ? 0.34 : 0.3));
      root.setProperty('--rose-deep', shadeHex(t.rose, dark ? 28 : -32));
      root.setProperty('--olive', t.olive);
      root.setProperty('--olive-soft', hexToSoftBg(t.olive, dark ? 0.24 : 0.19));
      root.setProperty('--olive-deep', shadeHex(t.olive, dark ? 28 : -48));
      root.setProperty('--ochre', t.ochre);
      root.setProperty('--ochre-soft', hexToSoftBg(t.ochre, dark ? 0.24 : 0.2));
      root.setProperty('--ochre-deep', shadeHex(t.ochre, dark ? 28 : -52));
      root.setProperty('--danger', t.danger);
      root.setProperty('--danger-soft', hexToSoftBg(t.danger, dark ? 0.24 : 0.16));
      root.setProperty('--chart-cur', t.chartCur);
      root.setProperty('--chart-prev', t.chartPrev);
    },

    resetTheme: function () {
      this.state.theme = clone(window.SMM_DEFAULTS.THEME);
      this.save();
      this.applyTheme();
    },

    resetDemo: function () {
      if (typeof window.SMM_DEMO !== 'function') return;
      var sec = this.state ? this.state.activeSection : 'home';
      this.state = ensureStateIntegrity(window.SMM_DEMO(this.state.labels, this.state.lists, this.state.currency, this.state.theme));
      this.state.activeSection = sec;
      this.save();
      this.render();
    },

    clearAllData: function () {
      var sec = this.state ? this.state.activeSection : 'home';
      this.state = ensureStateIntegrity(window.SMM_DEFAULTS.createEmptyState(this.state.labels, this.state.lists, this.state.currency, this.state.theme));
      this.state.activeSection = sec;
      this.save();
      this.render();
    },

    resetLabelsAndLists: function () {
      this.state.labels = clone(window.SMM_DEFAULTS.LABELS);
      this.state.lists = clone(window.SMM_DEFAULTS.LISTS);
      this.save();
      this.render();
    },

    monthKey: function (y, m) {
      var yy = y != null ? y : this.state.year;
      var mm = m != null ? m : this.state.month;
      return yy + '-' + String(mm + 1).padStart(2, '0');
    },

    prevMonthKey: function () {
      var d = new Date(this.state.year, this.state.month - 1, 1);
      return this.monthKey(d.getFullYear(), d.getMonth());
    },

    getClient: function () {
      var id = this.state.activeClientId;
      for (var i = 0; i < this.state.clients.length; i++) {
        if (this.state.clients[i].id === id) return this.state.clients[i];
      }
      return this.state.clients[0];
    },

    getMonthData: function (key) {
      var client = this.getClient();
      var mk = key || this.monthKey();
      if (!client.months) client.months = {};
      if (!client.months[mk]) client.months[mk] = window.SMM_DEFAULTS.createEmptyMonth();
      var md = client.months[mk];
      if (!md.analytics) md.analytics = window.SMM_DEFAULTS.createEmptyMonth().analytics;
      if (!md.analytics.values || typeof md.analytics.values !== 'object') md.analytics.values = {};
      return md;
    }
  };

  window.SMM = SMM;
  SMM.getWeeksOfMonth = function () {
    var y = this.state.year, m = this.state.month;
    var daysInMonth = new Date(y, m + 1, 0).getDate();
    var weeks = [], start = 1, idx = 1;
    var wp = this.t('weekPrefix');
    while (start <= daysInMonth) {
      var dt = new Date(y, m, start);
      var dow = (dt.getDay() + 6) % 7;
      var end = Math.min(daysInMonth, start + (6 - dow));
      weeks.push({
        num: idx, startDay: start, endDay: end,
        label: wp + ' ' + idx,
        range: String(start).padStart(2, '0') + '.' + String(m + 1).padStart(2, '0') +
          ' — ' + String(end).padStart(2, '0') + '.' + String(m + 1).padStart(2, '0')
      });
      start = end + 1;
      idx++;
    }
    return weeks;
  };

  SMM.weekForDate = function (dateStr) {
    var weeks = this.getWeeksOfMonth();
    if (!dateStr) return 1;
    var day = parseInt(dateStr.split('-')[2], 10);
    if (isNaN(day)) return 1;
    for (var i = 0; i < weeks.length; i++) {
      if (day >= weeks[i].startDay && day <= weeks[i].endDay) return weeks[i].num;
    }
    return 1;
  };

  SMM.formatShortDate = function (dateStr) {
    if (!dateStr) return '—';
    var p = dateStr.split('-');
    return p.length === 3 ? p[2] + '.' + p[1] : dateStr;
  };

  SMM.defaultDate = function (mk) { return (mk || this.monthKey()) + '-08'; };

  SMM.monthKeyFromDate = function (dateStr) {
    if (typeof dateStr === 'string' && /^\d{4}-\d{2}/.test(dateStr)) {
      return dateStr.slice(0, 7);
    }
    return this.monthKey();
  };

  SMM.formatMonthKey = function (mk) {
    if (!mk || !/^\d{4}-\d{2}$/.test(mk)) return String(mk || '');
    var parts = mk.split('-');
    var y = parseInt(parts[0], 10);
    var mIdx = parseInt(parts[1], 10) - 1;
    return (MONTHS_RU[mIdx] || parts[1]) + ' ' + y;
  };

  SMM.jumpToMonthKey = function (mk) {
    if (!mk || !/^\d{4}-\d{2}$/.test(mk)) return;
    var parts = mk.split('-');
    this.state.year = parseInt(parts[0], 10);
    this.state.month = parseInt(parts[1], 10) - 1;
    this.save();
    this.render();
  };

  SMM.getAllMonths = function (order) {
    var client = this.getClient();
    if (!client.months) client.months = {};
    var curMk = this.monthKey();
    if (!client.months[curMk]) client.months[curMk] = window.SMM_DEFAULTS.createEmptyMonth();
    var keys = Object.keys(client.months).filter(function (k) { return /^\d{4}-\d{2}$/.test(k); });
    keys.sort(function (a, b) { return order === 'desc' ? b.localeCompare(a) : a.localeCompare(b); });
    var self = this;
    return keys.map(function (mk) {
      return { mk: mk, label: self.formatMonthKey(mk), data: self.getMonthData(mk) };
    });
  };

  SMM.upsertMonthItem = function (collection, item, dateField, origMk) {
    var targetMk = this.monthKeyFromDate(item[dateField]);
    var sourceMk = origMk || targetMk;
    if (origMk && origMk !== targetMk) {
      var oldMd = this.getMonthData(sourceMk);
      if (Array.isArray(oldMd[collection])) {
        oldMd[collection] = oldMd[collection].filter(function (x) { return x.id !== item.id; });
      }
    }
    var targetMd = this.getMonthData(targetMk);
    if (!Array.isArray(targetMd[collection])) targetMd[collection] = [];
    var idx = targetMd[collection].findIndex(function (x) { return x.id === item.id; });
    if (idx === -1) targetMd[collection].push(item);
    else targetMd[collection][idx] = item;
    return targetMk;
  };

  SMM.deleteMonthItem = function (collection, id, mk) {
    if (mk) {
      var md = this.getMonthData(mk);
      if (Array.isArray(md[collection])) {
        md[collection] = md[collection].filter(function (x) { return x.id !== id; });
      }
      return;
    }
    var client = this.getClient();
    Object.keys(client.months || {}).forEach(function (k) {
      var m = client.months[k];
      if (m && Array.isArray(m[collection])) {
        m[collection] = m[collection].filter(function (x) { return x.id !== id; });
      }
    });
  };

  SMM.findMonthItem = function (collection, id, mk) {
    if (mk) {
      var md = this.getMonthData(mk);
      var hit = (md[collection] || []).find(function (x) { return x.id === id; });
      if (hit) return { item: hit, mk: mk, data: md };
    }
    var client = this.getClient();
    var keys = Object.keys(client.months || {});
    for (var i = 0; i < keys.length; i++) {
      var m = client.months[keys[i]];
      if (m && Array.isArray(m[collection])) {
        var found = m[collection].find(function (x) { return x.id === id; });
        if (found) return { item: found, mk: keys[i], data: m };
      }
    }
    return null;
  };

  SMM.sortSelectHtml = function (id, current, opts) {
    var o = opts || {};
    var options = [];
    if (o.includeManual) {
      options.push({ val: 'manual', key: 'sortManual' });
    }
    options.push(
      { val: 'date_asc', key: 'sortDateAsc' },
      { val: 'date_desc', key: 'sortDateDesc' },
      { val: 'month_asc', key: 'sortMonthAsc' },
      { val: 'month_desc', key: 'sortMonthDesc' }
    );
    var self = this;
    return '<label class="sort-control">' +
      '<span>' + esc(this.t('sortLabel')) + '</span>' +
      '<select class="sort-select" id="' + esc(id) + '">' +
      options.map(function (opt) {
        return '<option value="' + opt.val + '"' + (current === opt.val ? ' selected' : '') + '>' +
          esc(self.t(opt.key)) + '</option>';
      }).join('') +
      '</select></label>';
  };

  SMM.ITEM_SWATCHES = [
    '#C87B87', '#8E9864', '#C79A6B', '#7B8FA1', '#9B7EA8',
    '#D98574', '#6E9B8B', '#C25E5E', '#5A6D8A', '#8C7E75'
  ];

  SMM.coverStyle = function (cover, fallbackIdx) {
    if (cover && (cover.indexOf('data:') === 0 || cover.indexOf('http') === 0)) {
      return 'background-image:url(\'' + cover.replace(/'/g, '%27') + '\')';
    }
    if (cover && isHexColor(cover)) {
      return 'background:' + normalizeHex(cover);
    }
    var bg = cover && cover.indexOf('gradient') !== -1
      ? cover
      : this.GRADIENTS[(fallbackIdx || 0) % this.GRADIENTS.length];
    return 'background:' + bg;
  };

  SMM.itemAccentStyle = function (color) {
    if (!isHexColor(color)) return '';
    var hex = normalizeHex(color);
    return 'border-left:4px solid ' + hex + ';background:' + hexToSoftBg(hex, 0.11) + ';';
  };

  SMM.colorPickerField = function (name, currentColor, opts) {
    var o = opts || {};
    var hasCur = isHexColor(currentColor);
    var cur = hasCur ? normalizeHex(currentColor) : '';
    var nativeVal = hasCur ? cur : (o.defaultHex || '#C87B87');
    var autoBtn = o.noAuto ? '' :
      '<button type="button" class="swatch-auto' + (!hasCur ? ' active' : '') + '" data-swatch-clear="1">' +
      esc(o.autoLabel || 'Авто') + '</button>';
    var swatches = this.ITEM_SWATCHES.map(function (hex) {
      var act = hasCur && cur === hex.toUpperCase();
      return '<button type="button" class="swatch-btn' + (act ? ' active' : '') + '" data-swatch="' + hex + '" style="background:' + hex + ';" title="' + hex + '"></button>';
    }).join('');
    return '<div class="color-picker-row" data-color-picker="1">' +
      '<input type="hidden" name="' + esc(name) + '" value="' + esc(cur) + '" data-color-hidden="1" />' +
      autoBtn + swatches +
      '<input type="color" class="color-input" value="' + esc(nativeVal) + '" data-color-native="1" title="Выбрать любой цвет" />' +
      '</div>';
  };

  SMM.bindColorPickers = function (rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-color-picker]').forEach(function (row) {
      var hidden = row.querySelector('[data-color-hidden]');
      var nativeInp = row.querySelector('[data-color-native]');
      var autoBtn = row.querySelector('[data-swatch-clear]');
      var swatchBtns = row.querySelectorAll('[data-swatch]');

      function syncUi(val) {
        var norm = isHexColor(val) ? normalizeHex(val) : '';
        if (hidden) hidden.value = norm;
        if (autoBtn) autoBtn.classList.toggle('active', !norm);
        if (norm && nativeInp) nativeInp.value = norm;
        swatchBtns.forEach(function (b) {
          b.classList.toggle('active', !!norm && b.getAttribute('data-swatch').toUpperCase() === norm);
        });
      }

      if (autoBtn) {
        autoBtn.onclick = function () { syncUi(''); };
      }
      swatchBtns.forEach(function (b) {
        b.onclick = function () { syncUi(b.getAttribute('data-swatch')); };
      });
      if (nativeInp) {
        nativeInp.oninput = function () { syncUi(this.value); };
        nativeInp.onchange = function () { syncUi(this.value); };
      }
    });
  };

  SMM.renderThemeStudioHtml = function () {
    var t = this.getTheme();
    var presets = window.SMM_DEFAULTS.THEME_PRESETS || [];
    var fields = window.SMM_DEFAULTS.THEME_FIELDS || [];
    return '<div>' +
      '<div class="small muted" style="margin-bottom:8px;font-weight:600;">Готовые палитры</div>' +
      '<div class="theme-presets">' +
      presets.map(function (p) {
        return '<button type="button" class="theme-preset-btn" data-theme-preset="' + esc(p.id) + '">' +
          '<span>' + esc(p.name) + '</span>' +
          '<span class="theme-dots">' +
          '<span class="theme-dot" style="background:' + esc(p.theme.bg) + '"></span>' +
          '<span class="theme-dot" style="background:' + esc(p.theme.surface) + '"></span>' +
          '<span class="theme-dot" style="background:' + esc(p.theme.primary) + '"></span>' +
          '<span class="theme-dot" style="background:' + esc(p.theme.rose) + '"></span>' +
          '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="small muted" style="margin:12px 0 8px;font-weight:600;">Точная настройка каждого элемента</div>' +
      '<div class="theme-grid">' +
      fields.map(function (f) {
        var val = t[f.key] || '#FAF7F2';
        return '<div class="theme-field">' +
          '<input type="color" class="color-input" data-theme-key="' + esc(f.key) + '" value="' + esc(val) + '" />' +
          '<div class="theme-field-info">' +
          '<span class="theme-field-name">' + esc(f.label) + '</span>' +
          '<input type="text" class="theme-hex-input" data-theme-hex="' + esc(f.key) + '" value="' + esc(val) + '" maxlength="7" />' +
          '</div></div>';
      }).join('') +
      '</div>' +
      '<div class="row-between mt-16">' +
      '<span class="small muted">Цвет карточек, обложек, слайдов, клиентов и статусов также можно менять индивидуально в их формах и в «Настройках».</span>' +
      '<button type="button" class="btn btn-soft btn-sm" data-theme-reset="1">↺ Сбросить цвета</button>' +
      '</div></div>';
  };

  SMM.bindThemeStudio = function (rootEl, opts) {
    if (!rootEl) return;
    var self = this;
    var presets = window.SMM_DEFAULTS.THEME_PRESETS || [];

    function syncInputs() {
      var cur = self.getTheme();
      rootEl.querySelectorAll('[data-theme-key]').forEach(function (inp) {
        var k = inp.getAttribute('data-theme-key');
        if (cur[k]) inp.value = cur[k];
      });
      rootEl.querySelectorAll('[data-theme-hex]').forEach(function (inp) {
        var k = inp.getAttribute('data-theme-hex');
        if (cur[k]) inp.value = cur[k];
      });
    }

    function maybeRefreshChart() {
      if (opts && opts.inModal && self.state.activeSection === 'analytics') {
        var main = document.getElementById('appMain');
        if (main && typeof self.sections.analytics === 'function') self.sections.analytics(main);
      }
    }

    rootEl.querySelectorAll('[data-theme-preset]').forEach(function (btn) {
      btn.onclick = function () {
        var pid = btn.getAttribute('data-theme-preset');
        var found = presets.find(function (p) { return p.id === pid; });
        if (!found) return;
        self.state.theme = clone(found.theme);
        self.save();
        self.applyTheme();
        syncInputs();
        maybeRefreshChart();
      };
    });

    rootEl.querySelectorAll('[data-theme-key]').forEach(function (inp) {
      inp.oninput = function () {
        var k = inp.getAttribute('data-theme-key');
        var hex = normalizeHex(inp.value);
        self.state.theme[k] = hex;
        var hexInp = rootEl.querySelector('[data-theme-hex="' + k + '"]');
        if (hexInp) hexInp.value = hex;
        self.applyTheme();
        self.save();
        maybeRefreshChart();
      };
    });

    rootEl.querySelectorAll('[data-theme-hex]').forEach(function (inp) {
      inp.oninput = function () {
        var k = inp.getAttribute('data-theme-hex');
        var raw = inp.value.trim();
        if (raw && raw[0] !== '#') raw = '#' + raw;
        if (isHexColor(raw)) {
          var hex = normalizeHex(raw);
          self.state.theme[k] = hex;
          var colInp = rootEl.querySelector('[data-theme-key="' + k + '"]');
          if (colInp) colInp.value = hex;
          self.applyTheme();
          self.save();
          maybeRefreshChart();
        }
      };
    });

    var resetBtn = rootEl.querySelector('[data-theme-reset]');
    if (resetBtn) {
      resetBtn.onclick = function () {
        self.resetTheme();
        syncInputs();
        maybeRefreshChart();
      };
    }
  };

  SMM.openThemeModal = function () {
    this.openModal('🎨 Настройка цветов', this.renderThemeStudioHtml(), { wide: true });
    this.bindThemeStudio(document.getElementById('modalBody'), { inModal: true });
  };

  SMM.readFileAsDataUrl = function (file, cb) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) { cb(e.target.result); };
    reader.readAsDataURL(file);
  };

  SMM.openModal = function (title, html, opts) {
    var backdrop = document.getElementById('modalBackdrop');
    var box = document.getElementById('modalBox');
    document.getElementById('modalTitle').innerHTML = title || esc(this.t('modalDefaultTitle'));
    document.getElementById('modalBody').innerHTML = html || '';
    box.classList.toggle('modal-wide', !!(opts && opts.wide));
    backdrop.classList.add('open');
  };

  SMM.closeModal = function () {
    document.getElementById('modalBackdrop').classList.remove('open');
  };

  SMM.confirmAction = function (message, onYes) {
    var self = this;
    this.openModal(esc(this.t('confirmDeleteTitle')),
      '<p style="margin:0 0 18px;">' + esc(message || this.t('confirmDeleteText')) + '</p>' +
      '<div class="row-between">' +
      '<button type="button" class="btn btn-soft" id="cfmCancel">' + esc(this.t('btnCancel')) + '</button>' +
      '<button type="button" class="btn btn-danger-soft" id="cfmYes">' + esc(this.t('btnConfirmDelete')) + '</button></div>'
    );
    document.getElementById('cfmCancel').onclick = function () { self.closeModal(); };
    document.getElementById('cfmYes').onclick = function () { self.closeModal(); onYes(); };
  };

  SMM.setQuickAction = function (html) {
    document.getElementById('headerQuickAction').innerHTML = html || '';
  };

  SMM.renderChrome = function () {
    document.title = this.t('appTitle');
    document.getElementById('appBrandTitle').innerHTML = this.editable('appTitle');

    var mSel = document.getElementById('monthSelect');
    var ySel = document.getElementById('yearSelect');
    if (mSel) {
      mSel.innerHTML = MONTHS_RU.map(function (name, idx) {
        return '<option value="' + idx + '"' + (idx === SMM.state.month ? ' selected' : '') + '>' + esc(name) + '</option>';
      }).join('');
    }
    if (ySel) {
      var curY = this.state.year;
      var startY = Math.min(curY - 2, 2024);
      var endY = Math.max(curY + 3, 2029);
      var yOpts = [];
      for (var yy = startY; yy <= endY; yy++) {
        yOpts.push('<option value="' + yy + '"' + (yy === curY ? ' selected' : '') + '>' + yy + '</option>');
      }
      ySel.innerHTML = yOpts.join('');
    }

    var themeBtn = document.getElementById('openThemeBtn');
    if (themeBtn) themeBtn.innerHTML = this.editable('btnTheme');

    var setBtn = document.getElementById('openSettingsBtn');
    setBtn.innerHTML = this.editable('btnSettings');
    setBtn.classList.toggle('btn-primary', this.state.activeSection === 'settings');
    setBtn.classList.toggle('btn-soft', this.state.activeSection !== 'settings');
  };

  var lastClientSection = 'home';

  SMM.getNotes = function () {
    if (!this.state.notes || typeof this.state.notes !== 'object') {
      this.state.notes = window.SMM_DEFAULTS.createEmptyNotes();
    }
    return this.state.notes;
  };

  SMM.renderClients = function () {
    var self = this;
    var active = this.getClient();
    var isNotesActive = this.state.activeSection === 'notes';
    if (!isNotesActive && this.state.activeSection !== 'settings') {
      lastClientSection = this.state.activeSection || 'home';
    }
    var notes = this.getNotes();
    var activePrios = (notes.priorities || []).filter(function (p) { return !p.done; }).length;

    document.documentElement.style.setProperty('--client-accent', active.accent || '#C87B87');
    document.documentElement.style.setProperty('--client-accent-soft', active.accentSoft || hexToSoftBg(active.accent, 0.22));
    document.getElementById('activeClientSubtitle').textContent = isNotesActive
      ? this.t('notesTitle')
      : (active.niche ? active.name + ' · ' + active.niche : active.name);

    var wrap = document.getElementById('clientTabs');
    wrap.innerHTML = this.state.clients.map(function (c) {
      var isAct = !isNotesActive && c.id === active.id;
      return '<button class="client-tab' + (isAct ? ' active' : '') + '" data-client="' + c.id + '">' +
        '<span class="client-dot" style="background:' + esc(c.accent) + '"></span>' +
        '<span>' + esc(c.name) + '</span>' +
        '<span class="client-rename-btn" data-rename="' + c.id + '">✎</span></button>';
    }).join('') +
      '<button class="client-tab client-add-tab" id="addClientTabBtn">' + esc(this.t('clientAddBtn')) + '</button>' +
      '<span class="client-tabs-sep" aria-hidden="true"></span>' +
      '<button class="client-tab client-notes-tab' + (isNotesActive ? ' active' : '') + '" id="openNotesTabBtn">' +
      this.editable('notesTabBtn') +
      (activePrios ? '<span class="notes-tab-count">' + activePrios + '</span>' : '') +
      '</button>';

    wrap.querySelectorAll('[data-client]').forEach(function (btn) {
      btn.onclick = function (e) {
        var renId = e.target.getAttribute('data-rename');
        if (renId) { e.stopPropagation(); self.editClientModal(renId); return; }
        self.state.activeClientId = btn.getAttribute('data-client');
        if (self.state.activeSection === 'notes') {
          self.state.activeSection = lastClientSection || 'home';
        }
        self.save();
        self.render();
      };
      btn.ondblclick = function (e) {
        e.stopPropagation();
        self.editClientModal(btn.getAttribute('data-client'));
      };
    });
    document.getElementById('addClientTabBtn').onclick = function () { self.editClientModal(null); };
    document.getElementById('openNotesTabBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      if (self.state.activeSection !== 'notes' && self.state.activeSection !== 'settings') {
        lastClientSection = self.state.activeSection || 'home';
      }
      self.state.activeSection = 'notes';
      self.save();
      self.render();
    };
  };

  SMM.editClientModal = function (id) {
    var isNew = !id;
    var c = isNew
      ? { id: uid('c'), name: 'Клиент ' + (this.state.clients.length + 1), niche: '', accent: '#C87B87', accentSoft: '#F5DCE0', currency: '', months: {} }
      : this.state.clients.find(function (x) { return x.id === id; });
    if (!c) return;
    var self = this;
    this.openModal(esc(isNew ? this.t('clientModalNew') : this.t('clientModalTitle')),
      '<form id="clientEditForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + this.editable('clientFieldName') + '</label>' +
      '<input class="input" name="name" value="' + esc(c.name) + '" required /></div>' +
      '<div class="form-field full"><label class="form-label">' + this.editable('clientFieldNiche') + '</label>' +
      '<input class="input" name="niche" value="' + esc(c.niche || '') + '" /></div>' +
      '<div class="form-field"><label class="form-label">' + this.editable('clientFieldColor') + '</label>' +
      '<input type="color" class="color-input" name="accent" value="' + esc(c.accent || '#C87B87') + '" /></div>' +
      '<div class="form-field"><label class="form-label">' + this.editable('clientFieldCurrency') + '</label>' +
      '<input class="input" name="currency" value="' + esc(c.currency || '') + '" placeholder="zł, $, €..." /></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + esc(this.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + esc(this.t('btnSave')) + '</button></div></form>'
    );
    document.getElementById('clientEditForm').onsubmit = function (e) {
      e.preventDefault();
      c.name = this.name.value.trim() || c.name;
      c.niche = this.niche.value.trim();
      c.accent = this.accent.value || '#C87B87';
      c.accentSoft = hexToSoftBg(c.accent, 0.22);
      c.currency = this.currency.value.trim();
      if (isNew) {
        self.state.clients.push(c);
        self.state.activeClientId = c.id;
      }
      self.save();
      self.closeModal();
      self.render();
    };
  };

  SMM.renderNav = function () {
    var self = this;
    var nav = document.getElementById('sectionNav');
    nav.innerHTML = NAV_IDS.map(function (id) {
      var act = self.state.activeSection === id;
      return '<button class="nav-pill' + (act ? ' active' : '') + '" data-sec="' + id + '">' +
        self.editable('nav_' + id) + '</button>';
    }).join('');
    nav.querySelectorAll('[data-sec]').forEach(function (btn) {
      btn.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        self.state.activeSection = btn.getAttribute('data-sec');
        self.save();
        self.render();
      };
    });
  };

  SMM.startInlineEdit = function (wrap) {
    if (!wrap || wrap.querySelector('.ed-inline-input')) return;
    var self = this;
    var key = wrap.getAttribute('data-ed-key');
    var listName = wrap.getAttribute('data-ed-list');
    var itemId = wrap.getAttribute('data-ed-id');
    var curVal = key ? this.t(key) : (this.getListItem(listName, itemId).label || '');
    var inModal = !!wrap.closest('#modalBackdrop');

    var inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'ed-inline-input';
    inp.value = curVal;
    inp.size = Math.max(8, Math.min(40, curVal.length + 2));

    var origHtml = wrap.innerHTML;
    wrap.innerHTML = '';
    wrap.appendChild(inp);
    inp.focus();
    inp.select();

    var done = false;
    function commit(saveIt) {
      if (done) return;
      done = true;
      var next = inp.value.trim();
      if (saveIt && next) {
        if (key) {
          self.state.labels[key] = next;
        } else if (listName && itemId) {
          var it = self.getListItem(listName, itemId);
          if (it) it.label = next;
        }
        self.save();
        if (inModal) {
          wrap.innerHTML = '<span class="ed-text">' + esc(next) + '</span><span class="ed-pen" data-ed-pen="1" role="button" tabindex="0">✎</span>';
          self.render();
        } else {
          self.render();
        }
      } else {
        wrap.innerHTML = origHtml;
      }
    }

    inp.onclick = function (e) { e.stopPropagation(); };
    inp.onkeydown = function (e) {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); commit(true); }
      if (e.key === 'Escape') { e.preventDefault(); commit(false); }
    };
    inp.onblur = function () { commit(true); };
  };

  SMM.bindInlineEditing = function () {
    var self = this;
    document.addEventListener('click', function (e) {
      var pen = e.target.closest('.ed-pen');
      if (!pen) return;
      e.preventDefault();
      e.stopPropagation();
      var wrap = pen.closest('.ed-wrap');
      if (wrap) self.startInlineEdit(wrap);
    }, true);

    document.addEventListener('dblclick', function (e) {
      var wrap = e.target.closest('.ed-wrap');
      if (!wrap) return;
      e.preventDefault();
      e.stopPropagation();
      self.startInlineEdit(wrap);
    }, true);
  };

  SMM.render = function () {
    if (!this.state || !this.state.clients.length) return;
    this.applyTheme();
    this.renderChrome();
    this.renderClients();
    this.renderNav();
    this.setQuickAction('');

    var main = document.getElementById('appMain');
    var secFn = this.sections[this.state.activeSection] || this.sections.home;
    if (typeof secFn === 'function') secFn(main);
  };

  SMM.init = function () {
    var self = this;
    this.state = loadState();
    this.applyTheme();
    this.bindInlineEditing();

    document.getElementById('prevMonthBtn').onclick = function () {
      var d = new Date(self.state.year, self.state.month - 1, 1);
      self.state.year = d.getFullYear();
      self.state.month = d.getMonth();
      self.save();
      self.render();
    };
    document.getElementById('nextMonthBtn').onclick = function () {
      var d = new Date(self.state.year, self.state.month + 1, 1);
      self.state.year = d.getFullYear();
      self.state.month = d.getMonth();
      self.save();
      self.render();
    };
    var mSel = document.getElementById('monthSelect');
    var ySel = document.getElementById('yearSelect');
    if (mSel) {
      mSel.onchange = function () {
        self.state.month = parseInt(this.value, 10) || 0;
        self.save();
        self.render();
      };
    }
    if (ySel) {
      ySel.onchange = function () {
        self.state.year = parseInt(this.value, 10) || new Date().getFullYear();
        self.save();
        self.render();
      };
    }
    var themeBtn = document.getElementById('openThemeBtn');
    if (themeBtn) {
      themeBtn.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        self.openThemeModal();
      };
    }
    document.getElementById('openSettingsBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      self.state.activeSection = self.state.activeSection === 'settings' ? 'home' : 'settings';
      self.save();
      self.render();
    };
    document.getElementById('modalCloseBtn').onclick = function () { self.closeModal(); };
    document.getElementById('modalBackdrop').onclick = function (e) {
      if (e.target.id === 'modalBackdrop') self.closeModal();
    };
    this.render();
  };

  /* Home Dashboard Summary */
  SMM.sections.home = function (container) {
    var client = SMM.getClient();
    var md = SMM.getMonthData();
    var weeks = SMM.getWeeksOfMonth();

    var postsReady = md.posts.filter(function (p) { return SMM.isStatusReady(p.status); }).length;
    var reelsReady = md.reels.filter(function (r) { return SMM.isStatusReady(r.status); }).length;
    var storiesReady = md.stories.filter(function (s) { return SMM.isStatusReady(s.status); }).length;

    var pendingPay = md.payments
      .filter(function (p) { return !SMM.isPaymentPaid(p.status); })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    var paidSum = md.payments
      .filter(function (p) { return SMM.isPaymentPaid(p.status); })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);

    var openTasks = md.tasks.filter(function (t) { return !t.done; })
      .sort(function (a, b) { return (a.due || '').localeCompare(b.due || ''); })
      .slice(0, 5);

    var upcomingPay = md.payments.filter(function (p) { return !SMM.isPaymentPaid(p.status); }).slice(0, 4);

    SMM.setQuickAction('<button class="btn btn-primary" id="homeNewPostBtn">' + SMM.editable('homeQuickBtn') + '</button>');
    document.getElementById('homeNewPostBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      SMM.state.activeSection = 'posts';
      SMM.save();
      SMM.render();
    };

    var todayStr = new Date().toISOString().slice(0, 10);

    container.innerHTML =
      '<div class="section-header"><div>' +
      '<h2 class="section-title">' + SMM.editable('homeTitle') + ' · ' + esc(client.name) + '</h2>' +
      '<p class="section-sub">' + MONTHS_RU[SMM.state.month] + ' ' + SMM.state.year + ' · ' +
      weeks.length + ' ' + SMM.editable('homeWeeksUnit') + '</p>' +
      '</div></div>' +

      '<div class="grid-4">' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('homeKpiPosts') + '</div>' +
      '<div class="kpi-value">' + postsReady + ' / ' + md.posts.length + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('homeKpiMetaReady') + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('homeKpiReels') + '</div>' +
      '<div class="kpi-value">' + reelsReady + ' / ' + md.reels.length + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('homeKpiMetaReady') + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('homeKpiStories') + '</div>' +
      '<div class="kpi-value">' + storiesReady + ' / ' + md.stories.length + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('homeKpiMetaReady') + '</div></div>' +
      '<div class="kpi-card"><div class="kpi-label">' + SMM.editable('homeKpiPayments') + '</div>' +
      '<div class="kpi-value">' + esc(SMM.formatMoney(pendingPay)) + '</div>' +
      '<div class="kpi-meta">' + SMM.editable('homeKpiPaidPrefix') + ' ' + esc(SMM.formatMoney(paidSum)) + '</div></div>' +
      '</div>' +

      '<div class="grid-2 mt-16">' +
      '<div class="card"><div class="row-between"><strong>' + SMM.editable('homeTasksTitle') + '</strong>' +
      '<button class="btn btn-soft btn-xs" data-go="tasks">' + SMM.editable('homeTasksAllBtn') + '</button></div>' +
      '<div class="mt-12">' +
      (openTasks.length ? openTasks.map(function (t) {
        var ov = t.due && t.due < todayStr;
        var rowSt = SMM.itemAccentStyle(t.color);
        return '<div class="task-row' + (ov ? ' overdue' : '') + '"' + (rowSt ? ' style="' + rowSt + '"' : '') + '>' +
          '<input type="checkbox" class="task-check" data-htask="' + t.id + '" />' +
          '<div class="item-main"><div class="task-text"><strong>' + esc(t.title) + '</strong></div>' +
          '<div class="small muted">' + esc(SMM.t('homeDuePrefix')) + ' ' + SMM.formatShortDate(t.due) +
          (ov ? ' · ' + esc(SMM.t('homeOverdueTag')) : '') + '</div></div></div>';
      }).join('') : '<p class="muted small">' + SMM.editable('homeTasksEmpty') + '</p>') +
      '</div></div>' +

      '<div class="card"><div class="row-between"><strong>' + SMM.editable('homePaymentsTitle') + '</strong>' +
      '<button class="btn btn-soft btn-xs" data-go="payments">' + SMM.editable('homePaymentsAllBtn') + '</button></div>' +
      '<div class="mt-12">' +
      (upcomingPay.length ? upcomingPay.map(function (p) {
        var pm = SMM.getListItem('paymentStatuses', p.status);
        var paySt = SMM.itemAccentStyle(p.color);
        return '<div class="task-row"' + (paySt ? ' style="' + paySt + '"' : '') + '><div class="item-main"><strong>' + esc(p.service) + '</strong>' +
          '<div class="small muted">' + esc(SMM.t('homePayDuePrefix')) + ' ' + SMM.formatShortDate(p.dueDate) + '</div></div>' +
          '<div style="text-align:right"><strong>' + esc(SMM.formatMoney(p.amount)) + '</strong>' +
          '<div>' + SMM.badgeHtml(pm.label, pm.color) + '</div></div></div>';
      }).join('') : '<p class="muted small">' + SMM.editable('homePaymentsEmpty') + '</p>') +
      '</div></div>' +
      '</div>' +

      '<div class="card mt-16"><div class="row-between"><strong>' + SMM.editable('homeWeeksTitle') + '</strong>' +
      '<span class="small muted">' + SMM.editable('homeWeeksHint') + '</span></div>' +
      '<div class="weeks-strip mt-12">' +
      weeks.map(function (w) {
        var pCnt = md.posts.filter(function (p) { return SMM.weekForDate(p.date) === w.num; }).length;
        var rCnt = md.reels.filter(function (r) { return SMM.weekForDate(r.date) === w.num; }).length;
        return '<span class="week-chip">' + esc(w.label) + ' (' + w.range + ') · ' + pCnt + ' ' +
          esc(SMM.t('homePostsShort')) + ' / ' + rCnt + ' ' + esc(SMM.t('homeReelsShort')) + '</span>';
      }).join('') +
      '</div></div>';

    container.querySelectorAll('[data-go]').forEach(function (btn) {
      btn.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        SMM.state.activeSection = btn.getAttribute('data-go');
        SMM.save();
        SMM.render();
      };
    });
    container.querySelectorAll('[data-htask]').forEach(function (chk) {
      chk.onchange = function () {
        var tid = chk.getAttribute('data-htask');
        var t = md.tasks.find(function (x) { return x.id === tid; });
        if (t) { t.done = chk.checked; SMM.save(); SMM.render(); }
      };
    });
  };

  window.addEventListener('DOMContentLoaded', function () { SMM.init(); });
})();
