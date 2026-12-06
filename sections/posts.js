/* Section 1: Instagram Posts + Carousel Slide Editor */
(function () {
  var selectedWeek = 0;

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

  function openPostForm(post) {
    var md = SMM.getMonthData();
    var isNew = !post;
    var formats = SMM.getList('postFormats');
    var statuses = SMM.getList('statuses');
    var p = post || {
      id: SMM.uid('p'),
      date: SMM.defaultDate(),
      topic: '',
      format: formats[0] ? formats[0].id : '',
      status: statuses[0] ? statuses[0].id : 'idea',
      cover: SMM.GRADIENTS[md.posts.length % SMM.GRADIENTS.length],
      text: '',
      slides: []
    };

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
      '<div class="form-field full"><label class="form-label">' + SMM.editable('postsFieldText') + '</label>' +
      '<textarea class="textarea" name="text" rows="4">' + SMM.esc(p.text) + '</textarea></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t(isNew ? 'postsSubmitNew' : 'btnSave')) + '</button></div></form>'
    );

    var uploadedCover = null;
    document.getElementById('postCoverFile').onchange = function (e) {
      var f = e.target.files[0];
      if (f) SMM.readFileAsDataUrl(f, function (url) { uploadedCover = url; });
    };

    document.getElementById('postEditForm').onsubmit = function (e) {
      e.preventDefault();
      p.date = this.date.value;
      p.format = this.format.value;
      p.topic = this.topic.value.trim();
      p.status = this.status.value;
      p.text = this.text.value.trim();
      if (uploadedCover) {
        p.cover = uploadedCover;
        if (p.slides && p.slides[0]) p.slides[0].bg = uploadedCover;
      }
      if (isNew) {
        ensureSlides(p);
        md.posts.push(p);
      }
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  SMM.sections.posts = function (container) {
    var md = SMM.getMonthData();
    var weeks = SMM.getWeeksOfMonth();

    SMM.setQuickAction('<button class="btn btn-primary" id="addPostBtn">' + SMM.editable('postsAddBtn') + '</button>');
    document.getElementById('addPostBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openPostForm(null);
    };

    var chipsHtml = '<div class="weeks-strip">' +
      '<button class="week-chip' + (selectedWeek === 0 ? ' active' : '') + '" data-wk="0">' + SMM.editable('allWeeks') + '</button>' +
      weeks.map(function (w) {
        return '<button class="week-chip' + (selectedWeek === w.num ? ' active' : '') +
          '" data-wk="' + w.num + '">' + SMM.esc(w.label) + ' (' + w.range + ')</button>';
      }).join('') + '</div>';

    var visibleWeeks = selectedWeek === 0
      ? weeks
      : weeks.filter(function (w) { return w.num === selectedWeek; });

    var groupsHtml = visibleWeeks.map(function (w) {
      var list = md.posts
        .filter(function (p) { return SMM.weekForDate(p.date) === w.num; })
        .sort(function (a, b) { return (a.date || '').localeCompare(b.date || ''); });

      return '<div class="week-group"><div class="week-heading"><h3>' + SMM.esc(w.label) + '</h3>' +
        '<span class="week-dates">' + w.range + ' · ' + list.length + ' ' + SMM.esc(SMM.t('pcsSuffix')) + '</span></div>' +
        (list.length ? '<div class="grid-2">' + list.map(function (p, idx) {
          var slidesCount = (p.slides || []).length || 1;
          var fmtLabel = SMM.getListLabel('postFormats', p.format);
          return '<div class="content-item">' +
            '<div class="thumb-45" style="' + SMM.coverStyle(p.cover, idx) + '"></div>' +
            '<div class="item-main">' +
            '<div class="item-top"><span class="badge st-idea">' + SMM.formatShortDate(p.date) + '</span>' +
            '<span class="badge st-idea">' + SMM.esc(fmtLabel) + '</span>' +
            SMM.statusBadge(p.status) + '</div>' +
            '<h4 class="item-title">' + SMM.esc(p.topic) + '</h4>' +
            '<p class="item-desc">' + SMM.esc(p.text || SMM.t('emptyNoDesc')) + '</p>' +
            '<div class="item-actions">' +
            '<button class="btn btn-rose btn-xs" data-carousel="' + p.id + '">' + SMM.esc(SMM.t('postsSlidesBtn')) + ' (' + slidesCount + ')</button>' +
            '<button class="btn btn-soft btn-xs" data-edit="' + p.id + '">' + SMM.esc(SMM.t('btnEdit')) + '</button>' +
            '<button class="btn btn-danger-soft btn-xs" data-del="' + p.id + '">' + SMM.esc(SMM.t('btnDelete')) + '</button>' +
            '</div></div></div>';
        }).join('') + '</div>'
          : '<div class="empty-state small">' + SMM.editable('postsEmptyWeek') + '</div>') +
        '</div>';
    }).join('');

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('postsTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('postsSub') + '</p></div></div>' +
      chipsHtml + groupsHtml;

    container.querySelectorAll('[data-wk]').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
        selectedWeek = Number(b.getAttribute('data-wk'));
        SMM.render();
      };
    });
    container.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () {
        var p = md.posts.find(function (x) { return x.id === b.getAttribute('data-edit'); });
        if (p) openPostForm(p);
      };
    });
    container.querySelectorAll('[data-carousel]').forEach(function (b) {
      b.onclick = function () {
        var p = md.posts.find(function (x) { return x.id === b.getAttribute('data-carousel'); });
        if (p && SMM.openCarouselEditor) SMM.openCarouselEditor(p);
      };
    });
    container.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-del');
        SMM.confirmAction(SMM.t('confirmDeleteText'), function () {
          md.posts = md.posts.filter(function (x) { return x.id !== pid; });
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
