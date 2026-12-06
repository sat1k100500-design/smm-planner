/* Section 1: Unified Instagram Posts & Reels + Carousel Slide Editor */
(function () {
  var selectedWeek = 0;
  var selectedMonthFilter = 'all';
  var typeFilter = 'all'; // 'all' | 'posts' | 'reels'
  var sortMode = 'date_asc'; // 'date_asc' | 'date_desc' | 'month_asc' | 'month_desc'

  function ensureSlides(post) {
    if (!Array.isArray(post.slides) || !post.slides.length) {
      post.slides = [{
        id: SMM.uid('sl'),
        title: post.topic || SMM.t('carouselSlideTitlePh'),
        body: post.text || '',
        bg: post.cover || SMM.GRADIENTS[0],
        isCover: true
      }];
    }
    return post.slides;
  }

  function syncPostCover(post) {
    var cov = (post.slides || []).find(function (s) { return s.isCover; }) || (post.slides || [])[0];
    if (cov && cov.bg) post.cover = cov.bg;
  }

  function openPostForm(post, origMk, presetMk) {
    var baseMk = origMk || presetMk || SMM.monthKey();
    var md = SMM.getMonthData(baseMk);
    var isNew = !post;
    var formats = SMM.getList('postFormats');
    var statuses = SMM.getList('statuses');
    var p = post || {
      id: SMM.uid('p'),
      date: SMM.defaultDate(baseMk),
      topic: '',
      format: formats[0] ? formats[0].id : '',
      status: statuses[0] ? statuses[0].id : 'idea',
      cover: SMM.GRADIENTS[md.posts.length % SMM.GRADIENTS.length],
      text: '',
      slides: []
    };

    var initCoverHex = SMM.isHexColor(p.cover) ? p.cover : '';
    SMM.openModal(SMM.editable(isNew ? 'postsModalNew' : 'postsModalEdit'),
      '<form id="postEditForm" class="form-grid">' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('postsFieldDate') + '</label>' +
      '<input type="date" class="input" name="date" value="' + SMM.esc(p.date) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('postsFieldFormat') + '</label>' +
      '<select class="select" name="format">' + SMM.listSelectOptions('postFormats', p.format) + '</select></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('postsFieldTopic') + '</label>' +
      '<input class="input" name="topic" value="' + SMM.esc(p.topic) + '" required /></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('postsFieldStatus') + '</label>' +
      '<select class="select" name="status">' + SMM.statusSelectOptions(p.status) + '</select></div>' +
      '<div class="form-field"><label class="form-label">' + SMM.editable('postsFieldCover') + '</label>' +
      '<input type="file" accept="image/*" class="input" id="postCoverFile" /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldCoverColor') + '</label>' +
      SMM.colorPickerField('coverColor', initCoverHex, { autoLabel: 'Фото / градиент' }) + '</div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('fieldItemColor') + '</label>' +
      SMM.colorPickerField('color', p.color) + '</div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('postsFieldText') + '</label>' +
      '<textarea class="textarea" name="text" rows="4">' + SMM.esc(p.text) + '</textarea></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'postsSubmitNew' : 'btnSave')) + '</button></div></form>'
    );

    var form = document.getElementById('postEditForm');
    SMM.bindColorPickers(form);

    var uploadedCover = null;
    document.getElementById('postCoverFile').onchange = function (e) {
      var f = e.target.files[0];
      if (f) SMM.readFileAsDataUrl(f, function (url) { uploadedCover = url; });
    };

    form.onsubmit = function (e) {
      e.preventDefault();
      p.date = this.date.value;
      p.format = this.format.value;
      p.topic = this.topic.value.trim();
      p.status = this.status.value;
      p.text = this.text.value.trim();
      p.color = this.color ? (this.color.value || '') : '';
      var covHex = this.coverColor ? this.coverColor.value : '';
      if (uploadedCover) {
        p.cover = uploadedCover;
        var covSl = (p.slides || []).find(function (s) { return s.isCover; }) || (p.slides || [])[0];
        if (covSl) covSl.bg = uploadedCover;
      } else if (SMM.isHexColor(covHex)) {
        p.cover = covHex;
        var covSl2 = (p.slides || []).find(function (s) { return s.isCover; }) || (p.slides || [])[0];
        if (covSl2) covSl2.bg = covHex;
      } else if (initCoverHex && !covHex) {
        var fallbackG = SMM.GRADIENTS[md.posts.length % SMM.GRADIENTS.length];
        p.cover = fallbackG;
        var covSl3 = (p.slides || []).find(function (s) { return s.isCover; }) || (p.slides || [])[0];
        if (covSl3) covSl3.bg = fallbackG;
      }
      if (isNew) ensureSlides(p);
      SMM.upsertMonthItem('posts', p, 'date', isNew ? null : baseMk);
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function renderPostCard(p, mk, idx) {
    var slidesCount = (p.slides || []).length || 1;
    var accSt = SMM.itemAccentStyle(p.color);
    return '<div class="content-item is-post"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
      '<div class="thumb-45" style="' + SMM.coverStyle(p.cover, idx) + '"></div>' +
      '<div class="item-main">' +
      '<div class="item-top">' +
      '<span class="badge badge-post">' + SMM.esc(SMM.t('postsTypePost')) + '</span>' +
      '<span class="badge st-idea">' + SMM.formatShortDate(p.date) + '</span>' +
      SMM.listBadge('postFormats', p.format) +
      SMM.statusBadge(p.status) + '</div>' +
      '<h4 class="item-title">' + SMM.esc(p.topic) + '</h4>' +
      '<p class="item-desc">' + SMM.esc(p.text || SMM.t('emptyNoDesc')) + '</p>' +
      '<div class="item-actions">' +
      '<button class="btn btn-rose btn-xs" data-carousel="' + p.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('postsSlidesBtn')) + ' (' + slidesCount + ')</button>' +
      '<button class="btn btn-soft btn-xs" data-edit="' + p.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnEdit')) + '</button>' +
      '<button class="btn btn-danger-soft btn-xs" data-del="' + p.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnDelete')) + '</button>' +
      '</div></div></div>';
  }

  function renderReelCard(r, mk, idx) {
    var accSt = SMM.itemAccentStyle(r.color);
    return '<div class="content-item is-reel"' + (accSt ? ' style="' + accSt + '"' : '') + '>' +
      '<div class="thumb-45" style="' + SMM.coverStyle(r.cover, idx + 2) + '"></div>' +
      '<div class="item-main">' +
      '<div class="item-top">' +
      '<span class="badge badge-reel">' + SMM.esc(SMM.t('postsTypeReel')) + '</span>' +
      '<span class="badge st-idea">' + SMM.formatShortDate(r.date) + '</span>' +
      SMM.statusBadge(r.status) + '</div>' +
      '<h4 class="item-title">' + SMM.esc(r.idea) + '</h4>' +
      (r.hook ? '<div class="small" style="margin-bottom:4px;"><strong>' + SMM.esc(SMM.t('reelsFieldHook')) + ':</strong> ' + SMM.esc(r.hook) + '</div>' : '') +
      (r.script ? '<p class="item-desc">' + SMM.esc(r.script) + '</p>' : '') +
      (r.sound ? '<div class="small muted" style="margin-top:4px;">♪ ' + SMM.esc(r.sound) + '</div>' : '') +
      '<div class="item-actions">' +
      '<button class="btn btn-soft btn-xs" data-redit="' + r.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnEdit')) + '</button>' +
      '<button class="btn btn-danger-soft btn-xs" data-rdel="' + r.id + '" data-mk="' + mk + '">' + SMM.esc(SMM.t('btnDelete')) + '</button>' +
      '</div></div></div>';
  }

  function mergeItems(md, mk) {
    var items = [];
    if (typeFilter === 'all' || typeFilter === 'posts') {
      (md.posts || []).forEach(function (p) {
        items.push({ kind: 'post', date: p.date || '', item: p, mk: mk });
      });
    }
    if (typeFilter === 'all' || typeFilter === 'reels') {
      (md.reels || []).forEach(function (r) {
        items.push({ kind: 'reel', date: r.date || '', item: r, mk: mk });
      });
    }
    return items;
  }

  function sortItems(items, desc) {
    return items.sort(function (a, b) {
      var cmp = (a.date || '').localeCompare(b.date || '');
      return desc ? -cmp : cmp;
    });
  }

  SMM.sections.posts = function (container) {
    var curMk = SMM.monthKey();
    var md = SMM.getMonthData();
    var weeks = SMM.getWeeksOfMonth();
    var byMonth = sortMode === 'month_asc' || sortMode === 'month_desc';
    var isDesc = sortMode === 'date_desc' || sortMode === 'month_desc';

    SMM.setQuickAction(
      '<div class="row-gap">' +
      '<button class="btn btn-primary" id="addPostBtn">' + SMM.editable('postsAddBtn') + '</button>' +
      '<button class="btn btn-rose" id="addReelBtn">' + SMM.editable('reelsAddBtn') + '</button>' +
      '</div>'
    );
    document.getElementById('addPostBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openPostForm(null);
    };
    document.getElementById('addReelBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      if (SMM.openReelForm) SMM.openReelForm(null);
    };

    var allMonths = SMM.getAllMonths(sortMode === 'month_desc' ? 'desc' : 'asc');
    var totalPosts = 0, totalReels = 0;
    if (byMonth) {
      allMonths.forEach(function (m) {
        totalPosts += (m.data.posts || []).length;
        totalReels += (m.data.reels || []).length;
      });
    } else {
      totalPosts = (md.posts || []).length;
      totalReels = (md.reels || []).length;
    }

    var filterBar =
      '<div class="filter-bar">' +
      '<div class="type-pills">' +
      '<button class="type-pill' + (typeFilter === 'all' ? ' active' : '') + '" data-tf="all">' + SMM.editable('postsFilterAll') + ' (' + (totalPosts + totalReels) + ')</button>' +
      '<button class="type-pill' + (typeFilter === 'posts' ? ' active' : '') + '" data-tf="posts">' + SMM.editable('postsFilterPosts') + ' (' + totalPosts + ')</button>' +
      '<button class="type-pill' + (typeFilter === 'reels' ? ' active' : '') + '" data-tf="reels">' + SMM.editable('postsFilterReels') + ' (' + totalReels + ')</button>' +
      '</div>' +
      SMM.sortSelectHtml('postsSortSelect', sortMode) +
      '</div>';

    var bodyHtml = '';

    if (byMonth) {
      var monthChips = '<div class="weeks-strip">' +
        '<button class="week-chip' + (selectedMonthFilter === 'all' ? ' active' : '') + '" data-mf="all">' + SMM.editable('allMonths') + '</button>' +
        allMonths.map(function (m) {
          var cnt = mergeItems(m.data, m.mk).length;
          return '<button class="week-chip' + (selectedMonthFilter === m.mk ? ' active' : '') + '" data-mf="' + m.mk + '">' +
            SMM.esc(m.label) + ' (' + cnt + ')</button>';
        }).join('') + '</div>';

      var visibleMonths = selectedMonthFilter === 'all'
        ? allMonths
        : allMonths.filter(function (m) { return m.mk === selectedMonthFilter; });

      var monthGroups = visibleMonths.map(function (m) {
        var list = sortItems(mergeItems(m.data, m.mk), isDesc);
        return '<div class="month-group">' +
          '<div class="month-heading">' +
          '<div class="month-heading-title"><h3>' + SMM.esc(m.label) + '</h3>' +
          '<span class="month-meta-pill">' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
          '<div class="row-gap">' +
          '<button class="btn btn-soft btn-xs" data-madd-post="' + m.mk + '">' + SMM.esc(SMM.t('postsAddBtn')) + '</button>' +
          '<button class="btn btn-rose btn-xs" data-madd-reel="' + m.mk + '">' + SMM.esc(SMM.t('reelsAddBtn')) + '</button>' +
          '<button class="btn btn-soft btn-xs" data-jump-mk="' + m.mk + '">' + SMM.esc(SMM.t('monthOpenBtn')) + '</button>' +
          '</div></div>' +
          (list.length ? '<div class="grid-2">' + list.map(function (entry, idx) {
            return entry.kind === 'post'
              ? renderPostCard(entry.item, entry.mk, idx)
              : renderReelCard(entry.item, entry.mk, idx);
          }).join('') + '</div>'
            : '<div class="empty-state small">' + SMM.editable('monthEmpty') + '</div>') +
          '</div>';
      }).join('');

      bodyHtml = monthChips + monthGroups;
    } else {
      var chipsHtml = '<div class="weeks-strip">' +
        '<button class="week-chip' + (selectedWeek === 0 ? ' active' : '') + '" data-wk="0">' + SMM.editable('allWeeks') + '</button>' +
        weeks.map(function (w) {
          return '<button class="week-chip' + (selectedWeek === w.num ? ' active' : '') +
            '" data-wk="' + w.num + '">' + SMM.esc(w.label) + ' (' + w.range + ')</button>';
        }).join('') + '</div>';

      var visibleWeeks = selectedWeek === 0
        ? weeks.slice()
        : weeks.filter(function (w) { return w.num === selectedWeek; });
      if (isDesc) visibleWeeks.reverse();

      var allMonthEntries = mergeItems(md, curMk);

      var groupsHtml = visibleWeeks.map(function (w) {
        var list = sortItems(allMonthEntries.filter(function (e) {
          return SMM.weekForDate(e.date) === w.num;
        }), isDesc);

        return '<div class="week-group"><div class="week-heading"><h3>' + SMM.esc(w.label) + '</h3>' +
          '<span class="week-dates">' + w.range + ' · ' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
          (list.length ? '<div class="grid-2">' + list.map(function (entry, idx) {
            return entry.kind === 'post'
              ? renderPostCard(entry.item, entry.mk, idx)
              : renderReelCard(entry.item, entry.mk, idx);
          }).join('') + '</div>'
            : '<div class="empty-state small">' + SMM.editable('postsEmptyWeek') + '</div>') +
          '</div>';
      }).join('');

      bodyHtml = chipsHtml + groupsHtml;
    }

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('postsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('postsSub') + '</p></div></div>' +
      filterBar + bodyHtml;

    var sortEl = document.getElementById('postsSortSelect');
    if (sortEl) {
      sortEl.onchange = function () {
        sortMode = this.value;
        selectedMonthFilter = 'all';
        SMM.render();
      };
    }

    container.querySelectorAll('[data-tf]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        typeFilter = b.getAttribute('data-tf');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-wk]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        selectedWeek = Number(b.getAttribute('data-wk'));
        SMM.render();
      };
    });
    container.querySelectorAll('[data-mf]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        selectedMonthFilter = b.getAttribute('data-mf');
        SMM.render();
      };
    });
    container.querySelectorAll('[data-jump-mk]').forEach(function (b) {
      b.onclick = function () {
        sortMode = 'date_asc';
        SMM.jumpToMonthKey(b.getAttribute('data-jump-mk'));
      };
    });
    container.querySelectorAll('[data-madd-post]').forEach(function (b) {
      b.onclick = function () { openPostForm(null, null, b.getAttribute('data-madd-post')); };
    });
    container.querySelectorAll('[data-madd-reel]').forEach(function (b) {
      b.onclick = function () { if (SMM.openReelForm) SMM.openReelForm(null, null, b.getAttribute('data-madd-reel')); };
    });

    container.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('posts', b.getAttribute('data-edit'), b.getAttribute('data-mk'));
        if (hit) openPostForm(hit.item, hit.mk);
      };
    });
    container.querySelectorAll('[data-carousel]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('posts', b.getAttribute('data-carousel'), b.getAttribute('data-mk'));
        if (hit && SMM.openCarouselEditor) SMM.openCarouselEditor(hit.item);
      };
    });
    container.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-del');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('posts', pid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
    container.querySelectorAll('[data-redit]').forEach(function (b) {
      b.onclick = function () {
        var hit = SMM.findMonthItem('reels', b.getAttribute('data-redit'), b.getAttribute('data-mk'));
        if (hit && SMM.openReelForm) SMM.openReelForm(hit.item, hit.mk);
      };
    });
    container.querySelectorAll('[data-rdel]').forEach(function (b) {
      b.onclick = function () {
        var rid = b.getAttribute('data-rdel');
        var mk = b.getAttribute('data-mk');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          SMM.deleteMonthItem('reels', rid, mk);
          SMM.save();
          SMM.render();
        });
      };
    });
  };

  SMM._ensureSlides = ensureSlides;
  SMM._syncPostCover = syncPostCover;
})();

/* Carousel Slide Editor & Interactive Previewer */
(function () {
  function openCarouselPreview(post, startIdx) {
    var slides = SMM._ensureSlides(post);
    var idx = startIdx || 0;

    function renderStage() {
      var sl = slides[idx] || slides[0];
      var html =
        '<div class="preview-stage">' +
        '<div class="preview-frame" style="' + SMM.coverStyle(sl.bg, idx) + '">' +
        '<div class="preview-frame-content">' +
        '<div style="font-size:19px;font-weight:700;line-height:1.25;margin-bottom:8px;">' +
        SMM.esc(sl.title || '') + '</div>' +
        '<div style="font-size:13.5px;white-space:pre-line;opacity:0.95;">' +
        SMM.esc(sl.body || '') + '</div></div></div>' +
        '<div class="row-gap">' +
        '<button class="btn btn-soft btn-sm" id="prevSlideBtn"' + (idx === 0 ? ' disabled' : '') + '>' + SMM.esc(SMM.t('carouselPrevBtn')) + '</button>' +
        '<span class="small muted">' + (idx + 1) + ' / ' + slides.length + '</span>' +
        '<button class="btn btn-soft btn-sm" id="nextSlideBtn"' + (idx >= slides.length - 1 ? ' disabled' : '') + '>' + SMM.esc(SMM.t('carouselNextBtn')) + '</button>' +
        '</div>' +
        '<div class="preview-dots">' +
        slides.map(function (_, i) {
          return '<span class="preview-dot' + (i === idx ? ' active' : '') + '"></span>';
        }).join('') +
        '</div>' +
        '<button class="btn btn-rose btn-sm" id="backToEditorBtn">' + SMM.esc(SMM.t('carouselBackBtn')) + '</button>' +
        '</div>';

      SMM.openModal(SMM.editable('carouselPreviewTitle') + ' · ' + SMM.formatShortDate(post.date), html);
      var pb = document.getElementById('prevSlideBtn');
      var nb = document.getElementById('nextSlideBtn');
      if (pb) pb.onclick = function () { if (idx > 0) { idx--; renderStage(); } };
      if (nb) nb.onclick = function () { if (idx < slides.length - 1) { idx++; renderStage(); } };
      document.getElementById('backToEditorBtn').onclick = function () {
        SMM.openCarouselEditor(post);
      };
    }
    renderStage();
  }

  SMM.openCarouselEditor = function (post) {
    var slides = SMM._ensureSlides(post);

    function renderEditor() {
      var html =
        '<div class="slides-toolbar">' +
        '<div class="row-gap">' +
        '<strong style="font-size:18px;">' + SMM.editable('carouselTitle') + '</strong>' +
        '<button class="btn btn-rose btn-sm" id="previewCarouselBtn">' + SMM.editable('carouselPreviewBtn') + '</button>' +
        '</div>' +
        '<div class="row-gap">' +
        '<label class="btn btn-soft btn-sm" style="cursor:pointer;">' + SMM.esc(SMM.t('carouselAddPhotoBtn')) +
        '<input type="file" accept="image/*" multiple id="addPhotoSlideInput" style="display:none;" /></label>' +
        '<button class="btn btn-soft btn-sm" id="addEmptySlideBtn">' + SMM.esc(SMM.t('carouselAddEmptyBtn')) + '</button>' +
        '</div></div>' +

        '<div class="slides-grid">' +
        slides.map(function (sl, i) {
          var slHex = SMM.isHexColor(sl.bg) ? sl.bg : '#E9D9CC';
          return '<div class="slide-card" data-sidx="' + i + '">' +
            '<div class="slide-visual" style="' + SMM.coverStyle(sl.bg, i) + '">' +
            '<span class="slide-num">' + (i + 1) + '</span>' +
            (sl.isCover ? '<span class="slide-cover-tag">' + SMM.esc(SMM.t('carouselCoverBadge')) + '</span>' : '') +
            '<div class="ig-caption-overlay">' + SMM.esc(sl.title || '') + '</div>' +
            '</div>' +
            '<div class="slide-actions">' +
            '<button class="slide-act-btn" data-act="left">←</button>' +
            '<button class="slide-act-btn" data-act="right">→</button>' +
            '<label class="slide-act-btn" style="cursor:pointer;">' + SMM.esc(SMM.t('carouselPhotoBtn')) +
            '<input type="file" accept="image/*" data-act="photo" style="display:none;" /></label>' +
            '<label class="slide-act-btn slide-color-label" title="' + SMM.esc(SMM.t('fieldCoverColor')) + '">' +
            '<span>' + SMM.esc(SMM.t('carouselColorBtn')) + '</span>' +
            '<input type="color" data-act="color" value="' + SMM.esc(slHex) + '" /></label>' +
            '<button class="slide-act-btn' + (sl.isCover ? ' active-cover' : '') + '" data-act="cover">' + SMM.esc(SMM.t('carouselCoverBtn')) + '</button>' +
            '<button class="slide-act-btn" data-act="del">×</button>' +
            '</div>' +
            '<div class="slide-text-box">' +
            '<input class="slide-title-input" data-field="title" value="' + SMM.esc(sl.title || '') + '" placeholder="' + SMM.esc(SMM.t('carouselSlideTitlePh')) + '" />' +
            '<textarea class="slide-body-input" data-field="body" placeholder="' + SMM.esc(SMM.t('carouselSlideBodyPh')) + '">' + SMM.esc(sl.body || '') + '</textarea>' +
            '</div></div>';
        }).join('') +
        '</div>';

      SMM.openModal(SMM.esc(SMM.formatShortDate(post.date) + ' · ' + (post.topic || SMM.t('carouselTitle'))), html, { wide: true });

      document.getElementById('previewCarouselBtn').onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        openCarouselPreview(post, 0);
      };

      document.getElementById('addEmptySlideBtn').onclick = function () {
        slides.push({
          id: SMM.uid('sl'), title: '', body: '',
          bg: SMM.GRADIENTS[slides.length % SMM.GRADIENTS.length],
          isCover: false
        });
        SMM.save();
        renderEditor();
      };

      document.getElementById('addPhotoSlideInput').onchange = function (e) {
        var files = Array.prototype.slice.call(e.target.files || []);
        if (!files.length) return;
        var left = files.length;
        files.forEach(function (file) {
          SMM.readFileAsDataUrl(file, function (url) {
            slides.push({ id: SMM.uid('sl'), title: '', body: '', bg: url, isCover: false });
            left--;
            if (left === 0) {
              SMM._syncPostCover(post);
              SMM.save();
              renderEditor();
              SMM.render();
            }
          });
        });
      };

      document.querySelectorAll('.slide-card').forEach(function (card) {
        var idx = Number(card.getAttribute('data-sidx'));
        card.querySelectorAll('[data-act]').forEach(function (el) {
          var act = el.getAttribute('data-act');
          if (act === 'photo') {
            el.onchange = function (e) {
              var f = e.target.files[0];
              if (!f) return;
              SMM.readFileAsDataUrl(f, function (url) {
                slides[idx].bg = url;
                SMM._syncPostCover(post);
                SMM.save();
                renderEditor();
                SMM.render();
              });
            };
          } else if (act === 'color') {
            el.oninput = function () {
              slides[idx].bg = el.value;
              var vis = card.querySelector('.slide-visual');
              if (vis) {
                vis.style.backgroundImage = '';
                vis.style.background = el.value;
              }
              SMM._syncPostCover(post);
              SMM.save();
            };
            el.onchange = function () {
              SMM.render();
            };
          } else {
            el.onclick = function () {
              if (act === 'left' && idx > 0) {
                var tmp = slides[idx - 1]; slides[idx - 1] = slides[idx]; slides[idx] = tmp;
              } else if (act === 'right' && idx < slides.length - 1) {
                var tmp2 = slides[idx + 1]; slides[idx + 1] = slides[idx]; slides[idx] = tmp2;
              } else if (act === 'cover') {
                slides.forEach(function (s, k) { s.isCover = (k === idx); });
                SMM._syncPostCover(post);
              } else if (act === 'del') {
                if (slides.length <= 1) return;
                slides.splice(idx, 1);
                if (!slides.some(function (s) { return s.isCover; })) slides[0].isCover = true;
                SMM._syncPostCover(post);
              }
              SMM.save();
              renderEditor();
              SMM.render();
            };
          }
        });

        card.querySelectorAll('[data-field]').forEach(function (inp) {
          inp.oninput = function () {
            slides[idx][inp.getAttribute('data-field')] = inp.value;
            var ov = card.querySelector('.ig-caption-overlay');
            if (inp.getAttribute('data-field') === 'title' && ov) ov.textContent = inp.value;
            SMM.save();
          };
        });
      });
    }

    renderEditor();
  };
})();
