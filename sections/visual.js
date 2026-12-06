/* Section 8: Instagram Visual Grid + Ideas Column */
(function () {
  var dragPayload = null;
  var gridScale = 100;

  function defaultFormatId() {
    var f = SMM.getList('postFormats');
    return f[0] ? f[0].id : '';
  }
  function defaultStatusId() {
    var s = SMM.getList('statuses');
    return s[0] ? s[0].id : 'idea';
  }

  function openIdeaModal() {
    var md = SMM.getMonthData();
    SMM.openModal(SMM.editable('visualIdeaModalTitle'),
      '<form id="ideaForm" class="form-grid">' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('visualIdeaFieldTitle') + '</label>' +
      '<input class="input" name="title" required /></div>' +
      '<div class="form-field full"><label class="form-label">' + SMM.editable('visualIdeaFieldCover') + '</label>' +
      '<input type="file" accept="image/*" class="input" id="ideaCoverInput" /></div>' +
      '<div class="form-field full row-between mt-12">' +
      '<button type="button" class="btn btn-soft" onclick="SMM.closeModal()">' + SMM.esc(SMM.t('btnCancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + SMM.esc(SMM.t('visualIdeaSubmit')) + '</button></div></form>'
    );

    var uploaded = null;
    document.getElementById('ideaCoverInput').onchange = function (e) {
      if (e.target.files[0]) SMM.readFileAsDataUrl(e.target.files[0], function (u) { uploaded = u; });
    };

    document.getElementById('ideaForm').onsubmit = function (e) {
      e.preventDefault();
      md.visualIdeas.unshift({
        id: SMM.uid('vi'),
        title: this.title.value.trim(),
        cover: uploaded || SMM.GRADIENTS[md.visualIdeas.length % SMM.GRADIENTS.length]
      });
      SMM.save();
      SMM.closeModal();
      SMM.render();
    };
  }

  function handleExternalFiles(files, toIdeas) {
    var md = SMM.getMonthData();
    var arr = Array.prototype.slice.call(files || []).filter(function (f) {
      return f.type && f.type.indexOf('image/') === 0;
    });
    if (!arr.length) return;
    var left = arr.length;
    arr.forEach(function (file) {
      SMM.readFileAsDataUrl(file, function (url) {
        var cleanName = file.name.replace(/\.[^.]+$/, '');
        if (toIdeas) {
          md.visualIdeas.unshift({ id: SMM.uid('vi'), title: cleanName, cover: url });
        } else {
          md.posts.unshift({
            id: SMM.uid('p'), date: SMM.defaultDate(), topic: cleanName,
            format: defaultFormatId(), status: defaultStatusId(), cover: url, text: '',
            slides: [{ id: SMM.uid('sl'), title: cleanName, body: '', bg: url, isCover: true }]
          });
        }
        left--;
        if (left === 0) { SMM.save(); SMM.render(); }
      });
    });
  }

  SMM.sections.visual = function (container) {
    var md = SMM.getMonthData();
    if (!Array.isArray(md.visualIdeas)) md.visualIdeas = [];

    SMM.setQuickAction(
      '<div class="row-gap">' +
      '<label class="btn btn-soft btn-sm" style="cursor:pointer;">' + SMM.esc(SMM.t('visualUploadBtn')) +
      '<input type="file" accept="image/*" multiple id="visUploadInput" style="display:none;" /></label>' +
      '<button class="btn btn-primary btn-sm" id="visAddIdeaBtn">' + SMM.editable('visualAddIdeaBtn') + '</button>' +
      '</div>'
    );
    document.getElementById('visUploadInput').onchange = function (e) {
      handleExternalFiles(e.target.files, false);
    };
    document.getElementById('visAddIdeaBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openIdeaModal();
    };

    var feedHtml = md.posts.map(function (p, idx) {
      var barColor = SMM.statusBarColor(p.status);
      return '<div class="ig-card" draggable="true" data-kind="post" data-idx="' + idx + '" data-pid="' + p.id + '" ' +
        'style="' + SMM.coverStyle(p.cover, idx) + '">' +
        '<span class="ig-date-pill">' + SMM.formatShortDate(p.date) + '</span>' +
        '<div class="ig-caption-overlay">' + SMM.esc(p.topic) + '</div>' +
        '<span class="ig-status-bar" style="background:' + SMM.esc(barColor) + ';"></span>' +
        '</div>';
    }).join('');

    var ideasHtml = md.visualIdeas.map(function (it, idx) {
      return '<div class="ig-card" draggable="true" data-kind="idea" data-idx="' + idx + '" data-iid="' + it.id + '" ' +
        'style="' + SMM.coverStyle(it.cover, idx + 4) + '">' +
        '<button class="ig-date-pill" data-idel="' + it.id + '" style="margin-left:auto;">×</button>' +
        '<div class="ig-caption-overlay" style="font-size:11px;">' + SMM.esc(it.title) + '</div>' +
        '<span class="ig-status-bar" style="background:var(--rose);"></span>' +
        '</div>';
    }).join('');

    container.innerHTML =
      '<div class="section-header"><div><h2 class="section-title">' + SMM.editable('visualTitle') + '</h2>' +
      '<p class="section-sub">' + SMM.editable('visualSub') + '</p></div>' +
      '<div class="row-gap small muted"><label for="visScale">' + SMM.editable('visualScaleLabel') + '</label>' +
      '<input id="visScale" type="range" min="72" max="100" value="' + gridScale + '" style="accent-color:var(--rose);width:110px;" /></div></div>' +

      '<div class="visual-layout">' +
      '<div>' +
      '<div class="dropzone" id="feedDropzone" style="margin-bottom:12px;">' +
      SMM.editable('visualDropzone') +
      '<input type="file" accept="image/*" multiple id="dropFileInput" style="display:none;" /></div>' +
      '<div class="ig-grid" id="igFeedGrid" style="max-width:' + gridScale + '%;">' +
      (feedHtml || '<div class="empty-state" style="grid-column:1/-1;">' + SMM.editable('visualFeedEmpty') + '</div>') +
      '</div></div>' +

      '<aside class="ideas-panel" id="ideasPanel">' +
      '<div class="row-between"><strong style="font-size:17px;">' + SMM.editable('visualIdeasTitle') + '</strong>' +
      '<button class="btn btn-soft btn-xs" id="panelAddIdeaBtn">' + SMM.editable('visualIdeasAddBtn') + '</button></div>' +
      '<p class="small muted" style="margin:6px 0 0;">' + SMM.editable('visualIdeasHint') + '</p>' +
      '<div class="ideas-grid">' +
      (ideasHtml || '<div class="small muted" style="grid-column:1/-1;padding:16px 0;">' + SMM.editable('visualIdeasEmpty') + '</div>') +
      '</div></aside></div>';

    document.getElementById('panelAddIdeaBtn').onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      openIdeaModal();
    };
    document.getElementById('visScale').oninput = function () {
      gridScale = Number(this.value);
      document.getElementById('igFeedGrid').style.maxWidth = gridScale + '%';
    };

    var dz = document.getElementById('feedDropzone');
    var dfi = document.getElementById('dropFileInput');
    dz.onclick = function (e) {
      if (e.target.closest('.ed-pen') || e.target.closest('.ed-inline-input')) return;
      dfi.click();
    };
    dfi.onchange = function (e) { handleExternalFiles(e.target.files, false); };
    dz.ondragover = function (e) { e.preventDefault(); dz.classList.add('drag-over'); };
    dz.ondragleave = function () { dz.classList.remove('drag-over'); };
    dz.ondrop = function (e) {
      e.preventDefault();
      dz.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files.length) {
        handleExternalFiles(e.dataTransfer.files, false);
      } else if (dragPayload && dragPayload.kind === 'idea') {
        var idea = md.visualIdeas.splice(dragPayload.idx, 1)[0];
        if (idea) {
          md.posts.unshift({
            id: SMM.uid('p'), date: SMM.defaultDate(), topic: idea.title,
            format: defaultFormatId(), status: defaultStatusId(), cover: idea.cover, text: '',
            slides: [{ id: SMM.uid('sl'), title: idea.title, body: '', bg: idea.cover, isCover: true }]
          });
          SMM.save(); SMM.render();
        }
      }
      dragPayload = null;
    };

    container.querySelectorAll('.ig-card').forEach(function (card) {
      card.ondragstart = function () {
        dragPayload = {
          kind: card.getAttribute('data-kind'),
          idx: Number(card.getAttribute('data-idx'))
        };
      };
      card.ondragover = function (e) { e.preventDefault(); card.classList.add('drag-over'); };
      card.ondragleave = function () { card.classList.remove('drag-over'); };
      card.ondrop = function (e) {
        e.preventDefault();
        card.classList.remove('drag-over');
        var targetKind = card.getAttribute('data-kind');
        var targetIdx = Number(card.getAttribute('data-idx'));
        if (!dragPayload) return;

        if (dragPayload.kind === 'post' && targetKind === 'post' && dragPayload.idx !== targetIdx) {
          var moved = md.posts.splice(dragPayload.idx, 1)[0];
          md.posts.splice(targetIdx, 0, moved);
          SMM.save(); SMM.render();
        } else if (dragPayload.kind === 'idea' && targetKind === 'post') {
          var idea = md.visualIdeas.splice(dragPayload.idx, 1)[0];
          if (idea) {
            md.posts.splice(targetIdx, 0, {
              id: SMM.uid('p'), date: SMM.defaultDate(), topic: idea.title,
              format: defaultFormatId(), status: defaultStatusId(), cover: idea.cover, text: '',
              slides: [{ id: SMM.uid('sl'), title: idea.title, body: '', bg: idea.cover, isCover: true }]
            });
            SMM.save(); SMM.render();
          }
        }
        dragPayload = null;
      };

      if (card.getAttribute('data-kind') === 'post') {
        card.onclick = function () {
          var p = md.posts.find(function (x) { return x.id === card.getAttribute('data-pid'); });
          if (p && SMM.openCarouselEditor) SMM.openCarouselEditor(p);
        };
      }
    });

    var ip = document.getElementById('ideasPanel');
    ip.ondragover = function (e) { e.preventDefault(); ip.classList.add('drag-over'); };
    ip.ondragleave = function () { ip.classList.remove('drag-over'); };
    ip.ondrop = function (e) {
      e.preventDefault();
      ip.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files.length) {
        handleExternalFiles(e.dataTransfer.files, true);
      } else if (dragPayload && dragPayload.kind === 'post') {
        var post = md.posts.splice(dragPayload.idx, 1)[0];
        if (post) {
          md.visualIdeas.unshift({ id: SMM.uid('vi'), title: post.topic, cover: post.cover });
          SMM.save(); SMM.render();
        }
      }
      dragPayload = null;
    };

    container.querySelectorAll('[data-idel]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        md.visualIdeas = md.visualIdeas.filter(function (x) { return x.id !== b.getAttribute('data-idel'); });
        SMM.save(); SMM.render();
      };
    });
  };
})();
