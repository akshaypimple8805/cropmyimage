/*!
 * CropMyImage - Client-Side Studio UI Controller
 * Wires global header/theme/lang/nav, drag-and-drop / Ctrl+V paste / sample card,
 * 4 Studio mode tabs (Rect, Circle & Shapes, Screenshot Redact, Batch ZIP/PDF),
 * interactive pointer crop stage, and mobile sticky export bar.
 */
(function () {
  'use strict';

  var THEME_KEY = 'cmi_theme_v1';
  var MAX_BATCH_FILES = 20;
  var MAX_UNDO_STEPS = 25;

  function $(id) {
    return document.getElementById(id);
  }

  function qs(root, sel) {
    return root ? root.querySelector(sel) : null;
  }

  function qsa(root, sel) {
    return root ? Array.prototype.slice.call(root.querySelectorAll(sel)) : [];
  }

  function readI18n() {
    var el = $('i18n-data');
    if (!el) return {};
    try {
      return JSON.parse(el.textContent || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  var I18N = readI18n();

  function msg(key, fallback) {
    return (I18N && typeof I18N[key] === 'string' && I18N[key]) ? I18N[key] : fallback;
  }

  function showToast(text, isError) {
    var box = $('toast');
    if (!box) return;
    box.textContent = text;
    box.hidden = false;
    box.classList.toggle('is-error', !!isError);
    box.classList.add('is-visible');
    clearTimeout(box._timer);
    box._timer = setTimeout(function () {
      box.classList.remove('is-visible');
      box.hidden = true;
    }, 3400);
  }

  function triggerBlobDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 800);
  }

  function stripExtension(name) {
    return String(name || 'image').replace(/\.[^.\/\\]+$/, '') || 'image';
  }

  /* ========================================================================
     1. Global Shell Controls: Theme, Mobile Nav, Start CTA, Language Switcher
     ======================================================================== */
  function initThemeToggle() {
    var html = document.documentElement;
    var btn = $('theme-toggle');
    var sun = $('icon-sun');
    var moon = $('icon-moon');
    var saved = '';
    try {
      saved = localStorage.getItem(THEME_KEY) || '';
    } catch (e) {
      saved = '';
    }
    var initial = (saved === 'night' || saved === 'day')
      ? saved
      : (html.getAttribute('data-theme') === 'night' ? 'night' : 'day');

    function applyTheme(theme) {
      var isNight = theme === 'night';
      html.setAttribute('data-theme', theme);
      if (btn) {
        btn.setAttribute('aria-pressed', isNight ? 'true' : 'false');
      }
      if (sun) sun.toggleAttribute('hidden', !isNight);
      if (moon) moon.toggleAttribute('hidden', isNight);
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (e) {
        // Ignore storage restrictions
      }
    }

    applyTheme(initial);

    if (btn) {
      btn.addEventListener('click', function () {
        var current = html.getAttribute('data-theme') === 'night' ? 'night' : 'day';
        applyTheme(current === 'night' ? 'day' : 'night');
      });
    }
  }

  function initMobileNav() {
    var toggle = $('nav-toggle');
    var nav = $('main-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = nav.classList.contains('is-open');
      setOpen(!isOpen);
    });

    qsa(nav, 'a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && e.target !== toggle) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initStartButton() {
    var startBtn = $('nav-start-btn');
    if (!startBtn) return;

    startBtn.addEventListener('click', function (e) {
      var shell = $('tool-shell');
      var dropZone = $('drop-zone');
      var target = shell || dropZone;
      if (!target) {
        // On legal pages, let link navigate to /#tool-shell
        if (startBtn.tagName !== 'A') {
          window.location.href = '/#tool-shell';
        }
        return;
      }
      e.preventDefault();
      var nav = $('main-nav');
      var toggle = $('nav-toggle');
      if (nav && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      }
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (dropZone) {
        dropZone.classList.remove('spotlight-pulse');
        void dropZone.offsetWidth;
        dropZone.classList.add('spotlight-pulse');
        clearTimeout(dropZone._pulseTimer);
        dropZone._pulseTimer = setTimeout(function () {
          dropZone.classList.remove('spotlight-pulse');
        }, 2400);
      }
      var browseBtn = $('btn-browse-files');
      if (browseBtn) {
        setTimeout(function () {
          try {
            browseBtn.focus({ preventScroll: true });
          } catch (err) {
            browseBtn.focus();
          }
        }, 280);
      }
    });
  }

  function initLangSwitcher() {
    var sel = $('lang-switcher');
    if (!sel) return;
    sel.addEventListener('change', function () {
      var val = sel.value;
      if (val && val !== window.location.pathname) {
        window.location.href = val;
      }
    });
  }

  /* ========================================================================
     2. Studio Application (Only runs when #tool-shell exists)
     ======================================================================== */
  function initCropStudio() {
    var shell = $('tool-shell');
    if (!shell || typeof window.CropEngine === 'undefined') return;
    var Engine = window.CropEngine;

    var dropZone = $('drop-zone');
    var fileInput = $('file-input');
    var btnBrowse = $('btn-browse-files');
    var btnPaste = $('btn-paste-clipboard');
    var btnPasteSs = $('btn-paste-ss');
    var btnSample = $('btn-load-sample');
    var btnClearFiles = $('btn-clear-files');
    var statusBar = $('upload-status-bar');
    var dropThumbs = $('drop-thumbs');

    var stageWrap = $('canvas-stage-wrap');
    var canvas = $('crop-canvas');
    var ctx = canvas ? canvas.getContext('2d') : null;

    var zoomSlider = $('zoom-slider');
    var zoomVal = $('zoom-val');
    var straightenSlider = $('straighten-slider');
    var straightenVal = $('straighten-val');
    var btnRotLeft = $('btn-rot-left');
    var btnRotRight = $('btn-rot-right');
    var btnFlipH = $('btn-flip-h');
    var btnFlipV = $('btn-flip-v');
    var btnAutoTrim = $('btn-auto-trim');
    var btnTrimSs = $('btn-trim-ss');
    var gridSelect = $('grid-select');
    var btnUndo = $('btn-undo');
    var btnResetCrop = $('btn-reset-crop');
    var btnBeforeAfter = $('btn-before-after');

    var cropXInput = $('crop-x');
    var cropYInput = $('crop-y');
    var cropWInput = $('crop-w');
    var cropHInput = $('crop-h');
    var presetSelect = $('preset-select');
    var btnLockRatio = $('btn-lock-ratio');
    var chkNoCropPad = $('chk-nocrop-pad');
    var noCropBgSelect = $('nocrop-bg-select');

    var circleBgSelect = $('circle-bg-select');
    var circleBgColor = $('circle-bg-color');
    var circleBorderWidth = $('circle-border-width');
    var circleBorderColor = $('circle-border-color');
    var circleRadius = $('circle-radius');

    var redactBrushSize = $('redact-brush-size');
    var btnClearRedact = $('btn-clear-redact');
    var chkSsShadow = $('chk-ss-shadow');

    var batchSummary = $('batch-summary');
    var batchRatioSelect = $('batch-ratio-select');
    var batchShapeSelect = $('batch-shape-select');
    var batchOutW = $('batch-out-w');
    var batchPrefix = $('batch-prefix');
    var batchList = $('batch-list');
    var btnBatchZip = $('btn-batch-zip');
    var btnBatchPdf = $('btn-batch-pdf');

    var outQuality = $('out-quality');
    var outQualityVal = $('out-quality-val');
    var btnCopyClip = $('btn-copy-clipboard');
    var btnDownload = $('btn-download');
    var exportMeta = $('export-meta');
    var mobileStickyBar = $('mobile-sticky-bar');
    var stickyInfo = $('sticky-info');
    var stickyDlBtn = $('sticky-dl-btn');

    var state = {
      mode: shell.getAttribute('data-initial-mode') || 'rect',
      items: [],
      activeIndex: -1,
      zoomPct: 100,
      grid: gridSelect ? gridSelect.value : 'thirds',
      beforeAfter: false,

      // Rect mode options
      aspectKey: 'free',
      ratioLocked: false,
      presetKey: 'custom',
      targetWidth: null,
      targetHeight: null,
      noCropPad: false,
      noCropBg: noCropBgSelect ? noCropBgSelect.value : 'transparent',

      // Circle / Shapes options
      shape: 'circle',
      shapeMode: 'crop',
      circleBg: circleBgSelect ? circleBgSelect.value : 'transparent',
      circleBgColor: circleBgColor ? circleBgColor.value : '#ffffff',
      circleBorderWidth: circleBorderWidth ? Number(circleBorderWidth.value || 0) : 0,
      circleBorderColor: circleBorderColor ? circleBorderColor.value : '#047857',
      circleRadius: circleRadius ? Number(circleRadius.value || 40) : 40,
      circleSize: 'orig',

      // Screenshot options
      redactMode: 'none',
      redactSize: redactBrushSize ? Number(redactBrushSize.value || 24) : 24,
      ssShadow: chkSsShadow ? chkSsShadow.checked : false,

      // Export options
      outFormat: 'png',
      outQuality: outQuality ? Number(outQuality.value || 100) : 100,

      // Viewport projection cache for pointer mapping
      view: {
        cssW: 640,
        cssH: 420,
        imgX: 0,
        imgY: 0,
        imgW: 0,
        imgH: 0,
        scale: 1,
        srcCanvas: null
      },
      drag: null,
      hoverPos: null
    };

    var itemSeq = 0;

    function getActiveItem() {
      if (state.activeIndex < 0 || state.activeIndex >= state.items.length) return null;
      return state.items[state.activeIndex];
    }

    function getActiveRatioNum() {
      if (state.mode === 'circle') {
        if (state.shape === 'circle' || state.shape === 'star' || state.shape === 'heart' || state.shape === 'hexagon') {
          return state.ratioLocked ? 1 : null;
        }
        return state.ratioLocked ? Engine.parseRatio(state.aspectKey) : null;
      }
      if (!state.ratioLocked) return null;
      if (state.aspectKey && state.aspectKey !== 'free') {
        return Engine.parseRatio(state.aspectKey);
      }
      var item = getActiveItem();
      if (item && item.cropRect && item.cropRect.h > 0) {
        return item.cropRect.w / item.cropRect.h;
      }
      return null;
    }

    function pushUndo(item) {
      if (!item) return;
      item.undoStack.push({
        cropRect: {
          x: item.cropRect.x,
          y: item.cropRect.y,
          w: item.cropRect.w,
          h: item.cropRect.h
        },
        rotateDeg: item.rotateDeg,
        straightenDeg: item.straightenDeg,
        flipH: item.flipH,
        flipV: item.flipV,
        redactions: item.redactions.map(function (s) {
          return { mode: s.mode, nx: s.nx, ny: s.ny, nr: s.nr };
        })
      });
      if (item.undoStack.length > MAX_UNDO_STEPS) {
        item.undoStack.shift();
      }
    }

    function rebuildItemCanvas(item) {
      if (!item || !item.img) return null;
      item.srcCanvas = Engine.buildTransformedSourceCanvas(item.img, {
        rotateDeg: item.rotateDeg,
        straightenDeg: item.straightenDeg,
        flipH: item.flipH,
        flipV: item.flipV,
        redactions: item.redactions
      });
      return item.srcCanvas;
    }

    function initItemCrop(item) {
      var sc = item.srcCanvas || rebuildItemCanvas(item);
      if (!sc) return;
      var ratio = getActiveRatioNum();
      item.cropRect = Engine.clampCropRect({ x: 0, y: 0, w: sc.width, h: sc.height }, sc.width, sc.height, ratio);
    }

    /* ========================================================================
       Mode Tabs Switching
       ======================================================================== */
    function setMode(nextMode) {
      var validModes = ['rect', 'circle', 'screenshot', 'batch'];
      if (validModes.indexOf(nextMode) === -1) nextMode = 'rect';
      state.mode = nextMode;

      qsa($('mode-tabs'), '[data-mode]').forEach(function (btn) {
        var active = btn.getAttribute('data-mode') === nextMode;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      validModes.forEach(function (m) {
        var panel = $('panel-' + m);
        if (!panel) return;
        var active = m === nextMode;
        panel.hidden = !active;
        panel.classList.toggle('is-active', active);
      });

      // In circle mode, lock 1:1 nicely for circle/star/heart/hexagon
      if (nextMode === 'circle') {
        if (state.shape === 'circle' || state.shape === 'star' || state.shape === 'heart' || state.shape === 'hexagon') {
          state.ratioLocked = true;
          var item = getActiveItem();
          if (item && item.srcCanvas) {
            var side = Math.min(item.cropRect.w, item.cropRect.h);
            item.cropRect = Engine.clampCropRect(
              {
                x: item.cropRect.x + (item.cropRect.w - side) / 2,
                y: item.cropRect.y + (item.cropRect.h - side) / 2,
                w: side,
                h: side
              },
              item.srcCanvas.width,
              item.srcCanvas.height,
              1
            );
          }
        }
      }

      syncControlsFromState();
      renderStage();
      updateExportMeta();
    }

    qsa($('mode-tabs'), '[data-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setMode(btn.getAttribute('data-mode'));
      });
    });

    /* ========================================================================
       File Loading, Procedural Sample Generator & Thumb Pills
       ======================================================================== */
    function loadImageElement(srcUrl) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error('Invalid image')); };
        img.src = srcUrl;
      });
    }

    function createThumbnailDataUrl(img) {
      var c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      var tctx = c.getContext('2d');
      var fit = Engine.computeFitRect(48, 48, img.naturalWidth || img.width, img.naturalHeight || img.height);
      var scale = Math.max(48 / (img.naturalWidth || img.width), 48 / (img.naturalHeight || img.height));
      var dw = (img.naturalWidth || img.width) * scale;
      var dh = (img.naturalHeight || img.height) * scale;
      tctx.drawImage(img, (48 - dw) / 2, (48 - dh) / 2, dw, dh);
      return c.toDataURL('image/jpeg', 0.72);
    }

    function addFileItems(fileList) {
      var files = Array.prototype.slice.call(fileList || []).filter(function (f) {
        return f && (!f.type || f.type.indexOf('image/') === 0);
      });
      if (!files.length) {
        showToast(msg('err_invalid_image', 'Please select a valid PNG, JPG, WebP, or AVIF image.'), true);
        return Promise.resolve();
      }

      var remaining = MAX_BATCH_FILES - state.items.length;
      if (remaining <= 0) {
        showToast(msg('err_max_files', 'Batch limit reached (20 images max). Remove one to add more.'), true);
        return Promise.resolve();
      }
      if (files.length > remaining) {
        files = files.slice(0, remaining);
        showToast(msg('warn_truncated', 'Loaded up to the 20-image batch limit.'), false);
      }

      var tasks = files.map(function (file) {
        var objUrl = URL.createObjectURL(file);
        return loadImageElement(objUrl).then(function (img) {
          itemSeq += 1;
          var item = {
            id: 'cmi_' + itemSeq,
            name: file.name || ('pasted-' + itemSeq + '.png'),
            file: file,
            objUrl: objUrl,
            img: img,
            natW: img.naturalWidth || img.width,
            natH: img.naturalHeight || img.height,
            thumbUrl: createThumbnailDataUrl(img),
            rotateDeg: 0,
            straightenDeg: 0,
            flipH: false,
            flipV: false,
            redactions: [],
            undoStack: [],
            srcCanvas: null,
            cropRect: { x: 0, y: 0, w: img.naturalWidth || img.width, h: img.naturalHeight || img.height }
          };
          rebuildItemCanvas(item);
          initItemCrop(item);
          return item;
        }).catch(function () {
          URL.revokeObjectURL(objUrl);
          return null;
        });
      });

      return Promise.all(tasks).then(function (created) {
        var added = created.filter(Boolean);
        if (!added.length) {
          showToast(msg('err_decode', 'Could not decode image file.'), true);
          return;
        }
        var wasEmpty = state.items.length === 0;
        state.items = state.items.concat(added);
        if (wasEmpty || state.activeIndex < 0) {
          state.activeIndex = 0;
        } else {
          state.activeIndex = state.items.length - added.length;
        }
        updateFilesUI();
        syncControlsFromState();
        renderStage();
        updateExportMeta();
      });
    }

    function removeFileItem(index) {
      if (index < 0 || index >= state.items.length) return;
      var removed = state.items.splice(index, 1)[0];
      if (removed && removed.objUrl) {
        URL.revokeObjectURL(removed.objUrl);
      }
      if (state.items.length === 0) {
        state.activeIndex = -1;
      } else if (state.activeIndex >= state.items.length) {
        state.activeIndex = state.items.length - 1;
      }
      updateFilesUI();
      syncControlsFromState();
      renderStage();
      updateExportMeta();
    }

    function clearAllFiles() {
      state.items.forEach(function (it) {
        if (it.objUrl) URL.revokeObjectURL(it.objUrl);
      });
      state.items = [];
      state.activeIndex = -1;
      updateFilesUI();
      syncControlsFromState();
      renderStage();
      updateExportMeta();
    }

    function updateFilesUI() {
      var hasFiles = state.items.length > 0;
      if (dropZone) dropZone.classList.toggle('has-files', hasFiles);

      var active = getActiveItem();
      if (statusBar) {
        statusBar.hidden = !hasFiles;
        if (hasFiles && active) {
          var dims = (active.srcCanvas ? active.srcCanvas.width : active.natW) +
            ' x ' + (active.srcCanvas ? active.srcCanvas.height : active.natH) + ' px';
          statusBar.textContent = state.items.length === 1
            ? active.name + ' (' + dims + ')'
            : state.items.length + ' images · ' + active.name + ' (' + dims + ')';
        } else {
          statusBar.textContent = '';
        }
      }

      if (dropThumbs) {
        dropThumbs.hidden = !hasFiles;
        dropThumbs.innerHTML = '';
        state.items.forEach(function (it, idx) {
          var pill = document.createElement('div');
          pill.className = 'drop-thumb-pill' + (idx === state.activeIndex ? ' is-active' : '');
          pill.setAttribute('role', 'button');
          pill.setAttribute('tabindex', '0');
          pill.title = it.name;

          var imgEl = document.createElement('img');
          imgEl.src = it.thumbUrl;
          imgEl.alt = it.name;
          imgEl.width = 28;
          imgEl.height = 28;

          var label = document.createElement('span');
          label.className = 'thumb-meta';
          label.textContent = it.natW + 'x' + it.natH;

          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'thumb-remove';
          del.setAttribute('aria-label', 'Remove ' + it.name);
          del.textContent = '\u00d7';
          del.addEventListener('click', function (e) {
            e.stopPropagation();
            removeFileItem(idx);
          });

          pill.appendChild(imgEl);
          pill.appendChild(label);
          pill.appendChild(del);

          pill.addEventListener('click', function () {
            state.activeIndex = idx;
            updateFilesUI();
            syncControlsFromState();
            renderStage();
            updateExportMeta();
          });
          pill.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              state.activeIndex = idx;
              updateFilesUI();
              syncControlsFromState();
              renderStage();
              updateExportMeta();
            }
          });

          dropThumbs.appendChild(pill);
        });
      }

      renderBatchPanel();
      updateStickyBarVisibility();
    }

    function generateProceduralSample() {
      var isScreenshotMode = state.mode === 'screenshot';
      var w = isScreenshotMode ? 1280 : 1200;
      var h = isScreenshotMode ? 800 : 800;
      var sc = document.createElement('canvas');
      sc.width = w;
      sc.height = h;
      var sctx = sc.getContext('2d');

      if (isScreenshotMode) {
        // Crisp padded desktop window screenshot for trim & redaction demos
        sctx.fillStyle = '#e5ece8';
        sctx.fillRect(0, 0, w, h);

        // Window frame
        sctx.fillStyle = '#ffffff';
        sctx.fillRect(90, 70, w - 180, h - 140);
        sctx.fillStyle = '#047857';
        sctx.fillRect(90, 70, w - 180, 56);

        // Traffic dots & title
        ['#f87171', '#fbbf24', '#34d399'].forEach(function (col, i) {
          sctx.beginPath();
          sctx.arc(124 + i * 24, 98, 7, 0, Math.PI * 2);
          sctx.fillStyle = col;
          sctx.fill();
        });
        sctx.fillStyle = '#ffffff';
        sctx.font = 'bold 20px sans-serif';
        sctx.fillText('Account Summary & Export Preview', 210, 105);

        // Card content with sensitive sample fields for blur/blackout testing
        sctx.fillStyle = '#f1f5f3';
        sctx.fillRect(140, 165, 480, 220);
        sctx.fillRect(650, 165, 490, 220);
        sctx.fillRect(140, 420, 1000, 240);

        sctx.fillStyle = '#111827';
        sctx.font = 'bold 24px sans-serif';
        sctx.fillText('Workspace Profile', 170, 215);
        sctx.fillStyle = '#4b5563';
        sctx.font = '20px sans-serif';
        sctx.fillText('Email: demo.user@example.com', 170, 265);
        sctx.fillText('Token: CMI-9482-DEMO-KEY', 170, 305);
        sctx.fillText('Status: Active Studio', 170, 345);

        // Sample bar chart on right card
        var bars = [120, 165, 95, 145, 180, 130];
        bars.forEach(function (bh, idx) {
          sctx.fillStyle = idx % 2 === 0 ? '#047857' : '#d97706';
          sctx.fillRect(690 + idx * 72, 355 - bh, 46, bh);
        });

        sctx.fillStyle = '#047857';
        sctx.font = 'bold 24px sans-serif';
        sctx.fillText('Try Auto-Trim Borders or Blur Brush on the email/token above.', 170, 500);
        sctx.fillStyle = '#4b5563';
        sctx.font = '18px sans-serif';
        sctx.fillText('100% client-side canvas sample rendered locally in your browser.', 170, 545);
      } else {
        // Studio portrait & architectural horizon scene for crop / circle / aspect demos
        var grad = sctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#065f46');
        grad.addColorStop(0.55, '#047857');
        grad.addColorStop(1, '#d97706');
        sctx.fillStyle = grad;
        sctx.fillRect(0, 0, w, h);

        // Geometric studio backdrop shapes
        sctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
        sctx.beginPath();
        sctx.arc(260, 210, 170, 0, Math.PI * 2);
        sctx.fill();

        sctx.fillStyle = 'rgba(17, 24, 39, 0.18)';
        sctx.beginPath();
        sctx.arc(980, 620, 230, 0, Math.PI * 2);
        sctx.fill();

        // Crisp center avatar/subject badge
        sctx.fillStyle = '#fafbf9';
        sctx.beginPath();
        sctx.arc(w / 2, h / 2, 230, 0, Math.PI * 2);
        sctx.fill();

        // Stylized portrait silhouette inside center
        sctx.fillStyle = '#047857';
        sctx.beginPath();
        sctx.arc(w / 2, h / 2 - 48, 72, 0, Math.PI * 2);
        sctx.fill();

        sctx.beginPath();
        sctx.arc(w / 2, h / 2 + 165, 138, Math.PI * 1.12, Math.PI * 1.88);
        sctx.fill();

        // Crisp corner crop calibration marks
        sctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        sctx.lineWidth = 6;
        sctx.strokeRect(48, 48, w - 96, h - 96);

        sctx.fillStyle = '#ffffff';
        sctx.font = 'bold 28px sans-serif';
        sctx.textAlign = 'center';
        sctx.fillText('CropMyImage Studio Sample (1200 x 800)', w / 2, 108);
      }

      sc.toBlob(function (blob) {
        if (!blob) return;
        var file = new File([blob], isScreenshotMode ? 'sample-screenshot.png' : 'sample-studio.png', {
          type: 'image/png'
        });
        addFileItems([file]);
      }, 'image/png');
    }

    function readClipboardImages() {
      if (!navigator.clipboard || typeof navigator.clipboard.read !== 'function') {
        showToast(msg('hint_ctrl_v', 'Press Ctrl+V (or Cmd+V) anywhere on this page to paste an image.'), false);
        return;
      }
      navigator.clipboard.read().then(function (clipItems) {
        var imageBlobs = [];
        var tasks = [];
        clipItems.forEach(function (ci) {
          var imgType = ci.types.find(function (t) { return t.indexOf('image/') === 0; });
          if (imgType) {
            tasks.push(ci.getType(imgType).then(function (blob) {
              var ext = imgType.split('/')[1] || 'png';
              imageBlobs.push(new File([blob], 'clipboard-' + Date.now() + '.' + ext, { type: imgType }));
            }));
          }
        });
        return Promise.all(tasks).then(function () {
          if (!imageBlobs.length) {
            showToast(msg('err_no_clip_img', 'No image found on clipboard. Copy a screenshot first or press Ctrl+V.'), true);
            return;
          }
          addFileItems(imageBlobs);
        });
      }).catch(function () {
        showToast(msg('hint_ctrl_v', 'Clipboard access blocked. Press Ctrl+V (or Cmd+V) directly to paste.'), false);
      });
    }

    if (btnBrowse && fileInput) {
      btnBrowse.addEventListener('click', function (e) {
        e.stopPropagation();
        fileInput.click();
      });
    }

    if (fileInput) {
      fileInput.addEventListener('change', function () {
        if (fileInput.files && fileInput.files.length) {
          addFileItems(fileInput.files);
          fileInput.value = '';
        }
      });
    }

    if (dropZone) {
      dropZone.addEventListener('click', function (e) {
        if (e.target.closest('button, .drop-thumb-pill, input, select')) return;
        if (!state.items.length && fileInput) {
          fileInput.click();
        }
      });

      ['dragenter', 'dragover'].forEach(function (evName) {
        dropZone.addEventListener(evName, function (e) {
          e.preventDefault();
          e.stopPropagation();
          dropZone.classList.add('is-dragover');
        });
      });

      ['dragleave', 'drop'].forEach(function (evName) {
        dropZone.addEventListener(evName, function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (evName === 'dragleave' && dropZone.contains(e.relatedTarget)) return;
          dropZone.classList.remove('is-dragover');
        });
      });

      dropZone.addEventListener('drop', function (e) {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          addFileItems(e.dataTransfer.files);
        }
      });
    }

    if (btnPaste) btnPaste.addEventListener('click', readClipboardImages);
    if (btnPasteSs) btnPasteSs.addEventListener('click', readClipboardImages);
    if (btnSample) btnSample.addEventListener('click', generateProceduralSample);
    if (btnClearFiles) btnClearFiles.addEventListener('click', clearAllFiles);

    window.addEventListener('paste', function (e) {
      var tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        var type = (document.activeElement.type || '').toLowerCase();
        if (type === 'text' || type === 'number') return;
      }
      var cd = e.clipboardData;
      if (!cd) return;
      var files = [];
      if (cd.items) {
        for (var i = 0; i < cd.items.length; i += 1) {
          if (cd.items[i].type && cd.items[i].type.indexOf('image/') === 0) {
            var f = cd.items[i].getAsFile();
            if (f) files.push(f);
          }
        }
      } else if (cd.files && cd.files.length) {
        files = Array.prototype.slice.call(cd.files);
      }
      if (files.length) {
        e.preventDefault();
        addFileItems(files);
        showToast(msg('pasted_ok', 'Screenshot pasted from clipboard.'), false);
      }
    });

    /* ========================================================================
       Canvas Stage Rendering & Interactive Pointer Cropping / Redaction
       ======================================================================== */
    function drawGridLines(gCtx, rx, ry, rw, rh, gridKind) {
      if (!gridKind || gridKind === 'none') return;
      gCtx.save();
      gCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      gCtx.lineWidth = 1;
      gCtx.beginPath();

      var xs = [];
      var ys = [];
      if (gridKind === 'thirds') {
        xs = [rx + rw / 3, rx + (rw * 2) / 3];
        ys = [ry + rh / 3, ry + (rh * 2) / 3];
      } else if (gridKind === '4x4') {
        xs = [rx + rw * 0.25, rx + rw * 0.5, rx + rw * 0.75];
        ys = [ry + rh * 0.25, ry + rh * 0.5, ry + rh * 0.75];
      } else if (gridKind === 'golden') {
        xs = [rx + rw * 0.382, rx + rw * 0.618];
        ys = [ry + rh * 0.382, ry + rh * 0.618];
      }

      xs.forEach(function (xPos) {
        gCtx.moveTo(xPos, ry);
        gCtx.lineTo(xPos, ry + rh);
      });
      ys.forEach(function (yPos) {
        gCtx.moveTo(rx, yPos);
        gCtx.lineTo(rx + rw, yPos);
      });
      gCtx.stroke();
      gCtx.restore();
    }

    function drawHandles(hCtx, rx, ry, rw, rh) {
      var arm = Math.min(18, Math.max(8, Math.min(rw, rh) * 0.22));
      hCtx.save();
      hCtx.strokeStyle = '#d97706';
      hCtx.lineWidth = 3.5;
      hCtx.lineCap = 'square';

      // Four L-shaped corner handles
      hCtx.beginPath();
      // NW
      hCtx.moveTo(rx, ry + arm);
      hCtx.lineTo(rx, ry);
      hCtx.lineTo(rx + arm, ry);
      // NE
      hCtx.moveTo(rx + rw - arm, ry);
      hCtx.lineTo(rx + rw, ry);
      hCtx.lineTo(rx + rw, ry + arm);
      // SE
      hCtx.moveTo(rx + rw, ry + rh - arm);
      hCtx.lineTo(rx + rw, ry + rh);
      hCtx.lineTo(rx + rw - arm, ry + rh);
      // SW
      hCtx.moveTo(rx + arm, ry + rh);
      hCtx.lineTo(rx, ry + rh);
      hCtx.lineTo(rx, ry + rh - arm);
      hCtx.stroke();

      // Edge midpoint bars
      hCtx.fillStyle = '#ffffff';
      hCtx.strokeStyle = '#047857';
      hCtx.lineWidth = 1.5;
      var mids = [
        [rx + rw / 2, ry],
        [rx + rw / 2, ry + rh],
        [rx, ry + rh / 2],
        [rx + rw, ry + rh / 2]
      ];
      mids.forEach(function (pt) {
        hCtx.beginPath();
        hCtx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
        hCtx.fill();
        hCtx.stroke();
      });
      hCtx.restore();
    }

    function drawSizeTooltip(tCtx, rx, ry, wPx, hPx, maxW) {
      var text = Math.round(wPx) + ' x ' + Math.round(hPx) + ' px';
      tCtx.save();
      tCtx.font = '600 12px system-ui, -apple-system, sans-serif';
      var tw = tCtx.measureText(text).width + 14;
      var th = 22;
      var tx = Math.max(6, Math.min(maxW - tw - 6, rx));
      var ty = ry >= th + 8 ? ry - th - 6 : ry + 8;

      tCtx.fillStyle = 'rgba(17, 24, 39, 0.86)';
      tCtx.fillRect(tx, ty, tw, th);
      tCtx.fillStyle = '#ffffff';
      tCtx.textBaseline = 'middle';
      tCtx.fillText(text, tx + 7, ty + th / 2);
      tCtx.restore();
    }

    function renderStage() {
      if (!canvas || !ctx) return;

      var wrapW = stageWrap ? Math.max(280, stageWrap.clientWidth || 640) : 640;
      var wrapH = Math.min(540, Math.max(320, Math.round(wrapW * 0.64)));
      var dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.style.width = wrapW + 'px';
      canvas.style.height = wrapH + 'px';
      canvas.width = Math.round(wrapW * dpr);
      canvas.height = Math.round(wrapH * dpr);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, wrapW, wrapH);

      var item = getActiveItem();
      if (!item) {
        ctx.fillStyle = 'rgba(107, 114, 128, 0.72)';
        ctx.font = '600 15px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(msg('stage_empty', 'Drop, paste (Ctrl+V), or load a sample image to start cropping'), wrapW / 2, wrapH / 2);
        ctx.restore();
        return;
      }

      if (state.beforeAfter) {
        // Show original uncropped/unredacted image for quick comparison
        var origFit = Engine.computeFitRect(wrapW - 32, wrapH - 32, item.natW, item.natH);
        var ox = 16 + origFit.x;
        var oy = 16 + origFit.y;
        ctx.drawImage(item.img, ox, oy, origFit.w, origFit.h);
        drawSizeTooltip(ctx, ox, oy + 26, item.natW, item.natH, wrapW);
        ctx.restore();
        return;
      }

      var srcCanvas = item.srcCanvas || rebuildItemCanvas(item);
      if (!srcCanvas) {
        ctx.restore();
        return;
      }

      // No-Crop Pad preview mode
      if (state.mode === 'rect' && state.noCropPad) {
        var previewPad = Engine.renderCroppedCanvas(srcCanvas, getExportOptionsForItem(item));
        var pFit = Engine.computeFitRect(wrapW - 32, wrapH - 32, previewPad.width, previewPad.height);
        var px = 16 + pFit.x;
        var py = 16 + pFit.y;
        ctx.drawImage(previewPad, px, py, pFit.w, pFit.h);
        ctx.strokeStyle = '#047857';
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pFit.w, pFit.h);
        drawSizeTooltip(ctx, px, py + 28, previewPad.width, previewPad.height, wrapW);
        state.view = { cssW: wrapW, cssH: wrapH, imgX: px, imgY: py, imgW: pFit.w, imgH: pFit.h, scale: pFit.scale, srcCanvas: srcCanvas };
        ctx.restore();
        return;
      }

      var padBox = 24;
      var baseScale = Engine.computeFitScale(wrapW - padBox * 2, wrapH - padBox * 2, srcCanvas.width, srcCanvas.height);
      var zoomScale = baseScale * (state.zoomPct / 100);
      var dispW = srcCanvas.width * zoomScale;
      var dispH = srcCanvas.height * zoomScale;
      var dispX = (wrapW - dispW) / 2;
      var dispY = (wrapH - dispH) / 2;

      state.view = {
        cssW: wrapW,
        cssH: wrapH,
        imgX: dispX,
        imgY: dispY,
        imgW: dispW,
        imgH: dispH,
        scale: zoomScale,
        srcCanvas: srcCanvas
      };

      ctx.drawImage(srcCanvas, dispX, dispY, dispW, dispH);

      var crop = Engine.clampCropRect(item.cropRect, srcCanvas.width, srcCanvas.height, null);
      item.cropRect = crop;

      var rx = dispX + crop.x * zoomScale;
      var ry = dispY + crop.y * zoomScale;
      var rw = crop.w * zoomScale;
      var rh = crop.h * zoomScale;

      // Darken outside crop box
      ctx.fillStyle = 'rgba(17, 24, 39, 0.56)';
      ctx.beginPath();
      ctx.rect(dispX, dispY, dispW, dispH);
      if (state.mode === 'circle') {
        var cx = rx + rw / 2;
        var cy = ry + rh / 2;
        var shapeRad = state.circleRadius * zoomScale;
        Engine.computeShapePath(ctx, cx, cy, rw / 2, rh / 2, state.shape, shapeRad);
        ctx.fill('evenodd');

        // Live preview of fit mode, backdrop, and border ring inside the shape
        var needsInnerPreview = state.shapeMode === 'fit' || state.circleBg !== 'transparent';
        if (needsInnerPreview) {
          ctx.save();
          Engine.computeShapePath(ctx, cx, cy, rw / 2, rh / 2, state.shape, shapeRad);
          ctx.clip();
          ctx.clearRect(rx, ry, rw, rh);

          if (state.circleBg === 'white') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(rx, ry, rw, rh);
          } else if (state.circleBg === 'black') {
            ctx.fillStyle = '#111827';
            ctx.fillRect(rx, ry, rw, rh);
          } else if (state.circleBg === 'solid') {
            ctx.fillStyle = state.circleBgColor;
            ctx.fillRect(rx, ry, rw, rh);
          } else if (state.circleBg === 'gradient') {
            var g = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
            g.addColorStop(0, state.circleBgColor);
            g.addColorStop(1, '#047857');
            ctx.fillStyle = g;
            ctx.fillRect(rx, ry, rw, rh);
          } else if (state.circleBg === 'blur') {
            ctx.save();
            if (typeof ctx.filter === 'string') {
              ctx.filter = 'blur(12px)';
            }
            ctx.drawImage(srcCanvas, crop.x, crop.y, crop.w, crop.h, rx - 12, ry - 12, rw + 24, rh + 24);
            ctx.restore();
          }

          if (state.shapeMode === 'fit') {
            var bPad = Math.max(0, state.circleBorderWidth * zoomScale);
            var fitBox = Engine.computeFitRect(Math.max(4, rw - bPad * 2), Math.max(4, rh - bPad * 2), crop.w, crop.h);
            ctx.drawImage(srcCanvas, crop.x, crop.y, crop.w, crop.h, rx + bPad + fitBox.x, ry + bPad + fitBox.y, fitBox.w, fitBox.h);
          } else {
            ctx.drawImage(srcCanvas, crop.x, crop.y, crop.w, crop.h, rx, ry, rw, rh);
          }
          ctx.restore();
        }

        if (state.circleBorderWidth > 0) {
          ctx.save();
          Engine.computeShapePath(ctx, cx, cy, rw / 2, rh / 2, state.shape, shapeRad);
          ctx.lineWidth = Math.max(1.5, state.circleBorderWidth * zoomScale);
          ctx.strokeStyle = state.circleBorderColor;
          ctx.stroke();
          ctx.restore();
        }
      } else {
        ctx.rect(rx, ry, rw, rh);
        ctx.fill('evenodd');
      }

      // Crop rectangle outline & grid
      ctx.strokeStyle = state.mode === 'circle' ? 'rgba(255, 255, 255, 0.72)' : '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);

      drawGridLines(ctx, rx, ry, rw, rh, state.grid);
      drawHandles(ctx, rx, ry, rw, rh);
      drawSizeTooltip(ctx, rx, ry, crop.w, crop.h, wrapW);

      // Redaction brush cursor preview in screenshot mode
      if (state.mode === 'screenshot' && state.redactMode !== 'none' && state.hoverPos) {
        var rPx = Math.max(6, state.redactSize * zoomScale * (srcCanvas.width / 800));
        ctx.save();
        ctx.beginPath();
        ctx.arc(state.hoverPos.x, state.hoverPos.y, rPx, 0, Math.PI * 2);
        ctx.strokeStyle = state.redactMode === 'blackout' ? '#111827' : '#d97706';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }

    function getCanvasPoint(e) {
      var rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    function hitTestCrop(pt, crop, view) {
      var rx = view.imgX + crop.x * view.scale;
      var ry = view.imgY + crop.y * view.scale;
      var rw = crop.w * view.scale;
      var rh = crop.h * view.scale;
      var hit = 22; // Generous >= 44px touch box

      var nearL = Math.abs(pt.x - rx) <= hit;
      var nearR = Math.abs(pt.x - (rx + rw)) <= hit;
      var nearT = Math.abs(pt.y - ry) <= hit;
      var nearB = Math.abs(pt.y - (ry + rh)) <= hit;
      var inX = pt.x >= rx - hit && pt.x <= rx + rw + hit;
      var inY = pt.y >= ry - hit && pt.y <= ry + rh + hit;

      if (nearL && nearT) return 'nw';
      if (nearR && nearT) return 'ne';
      if (nearL && nearB) return 'sw';
      if (nearR && nearB) return 'se';
      if (nearT && inX) return 'n';
      if (nearB && inX) return 's';
      if (nearL && inY) return 'w';
      if (nearR && inY) return 'e';
      if (pt.x >= rx && pt.x <= rx + rw && pt.y >= ry && pt.y <= ry + rh) return 'move';
      return 'draw';
    }

    function applyRedactAtPoint(item, pt) {
      var v = state.view;
      if (!v.srcCanvas || v.imgW <= 0 || v.imgH <= 0) return;
      var nx = (pt.x - v.imgX) / v.imgW;
      var ny = (pt.y - v.imgY) / v.imgH;
      if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
      var nr = Math.max(0.015, state.redactSize / 800);
      item.redactions.push({
        mode: state.redactMode,
        nx: nx,
        ny: ny,
        nr: nr
      });
      rebuildItemCanvas(item);
      renderStage();
    }

    if (canvas) {
      canvas.addEventListener('pointerdown', function (e) {
        var item = getActiveItem();
        if (!item || !state.view.srcCanvas || state.beforeAfter) return;
        if (state.mode === 'rect' && state.noCropPad) return;

        var pt = getCanvasPoint(e);
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }

        if (state.mode === 'screenshot' && state.redactMode !== 'none') {
          pushUndo(item);
          state.drag = { kind: 'redact', lastPt: pt };
          applyRedactAtPoint(item, pt);
          return;
        }

        var kind = hitTestCrop(pt, item.cropRect, state.view);
        pushUndo(item);
        var imgPtX = (pt.x - state.view.imgX) / state.view.scale;
        var imgPtY = (pt.y - state.view.imgY) / state.view.scale;

        state.drag = {
          kind: kind,
          startPt: pt,
          startImgX: imgPtX,
          startImgY: imgPtY,
          startRect: {
            x: item.cropRect.x,
            y: item.cropRect.y,
            w: item.cropRect.w,
            h: item.cropRect.h
          }
        };
      });

      canvas.addEventListener('pointermove', function (e) {
        var pt = getCanvasPoint(e);
        state.hoverPos = pt;
        var item = getActiveItem();
        if (!item || !state.view.srcCanvas) return;

        if (!state.drag) {
          if (state.mode === 'screenshot' && state.redactMode !== 'none') {
            canvas.style.cursor = 'crosshair';
            renderStage();
          } else {
            var hoverKind = hitTestCrop(pt, item.cropRect, state.view);
            var cursorMap = {
              nw: 'nwse-resize', se: 'nwse-resize',
              ne: 'nesw-resize', sw: 'nesw-resize',
              n: 'ns-resize', s: 'ns-resize',
              w: 'ew-resize', e: 'ew-resize',
              move: 'grab', draw: 'crosshair'
            };
            canvas.style.cursor = cursorMap[hoverKind] || 'default';
          }
          return;
        }

        if (state.drag.kind === 'redact') {
          var dx = pt.x - state.drag.lastPt.x;
          var dy = pt.y - state.drag.lastPt.y;
          if (dx * dx + dy * dy >= 36) {
            state.drag.lastPt = pt;
            applyRedactAtPoint(item, pt);
          }
          return;
        }

        var v = state.view;
        var sc = v.srcCanvas;
        var curImgX = (pt.x - v.imgX) / v.scale;
        var curImgY = (pt.y - v.imgY) / v.scale;
        var dImgX = curImgX - state.drag.startImgX;
        var dImgY = curImgY - state.drag.startImgY;
        var sr = state.drag.startRect;
        var ratio = getActiveRatioNum();
        var next = { x: sr.x, y: sr.y, w: sr.w, h: sr.h };

        if (state.drag.kind === 'move') {
          next.x = sr.x + dImgX;
          next.y = sr.y + dImgY;
        } else if (state.drag.kind === 'draw') {
          var x0 = Math.max(0, Math.min(sc.width, state.drag.startImgX));
          var y0 = Math.max(0, Math.min(sc.height, state.drag.startImgY));
          var x1 = Math.max(0, Math.min(sc.width, curImgX));
          var y1 = Math.max(0, Math.min(sc.height, curImgY));
          next.x = Math.min(x0, x1);
          next.y = Math.min(y0, y1);
          next.w = Math.max(8, Math.abs(x1 - x0));
          next.h = Math.max(8, Math.abs(y1 - y0));
        } else {
          var k = state.drag.kind;
          if (k.indexOf('w') !== -1) {
            var maxRight = sr.x + sr.w;
            var newX = Math.max(0, Math.min(maxRight - 8, sr.x + dImgX));
            next.x = newX;
            next.w = maxRight - newX;
          }
          if (k.indexOf('e') !== -1) {
            next.w = Math.max(8, Math.min(sc.width - sr.x, sr.w + dImgX));
          }
          if (k.indexOf('n') !== -1) {
            var maxBottom = sr.y + sr.h;
            var newY = Math.max(0, Math.min(maxBottom - 8, sr.y + dImgY));
            next.y = newY;
            next.h = maxBottom - newY;
          }
          if (k.indexOf('s') !== -1) {
            next.h = Math.max(8, Math.min(sc.height - sr.y, sr.h + dImgY));
          }
          if (ratio && (k === 'n' || k === 's')) {
            next.w = next.h * ratio;
          }
        }

        item.cropRect = Engine.clampCropRect(next, sc.width, sc.height, ratio);
        syncNumericInputs(item.cropRect);
        renderStage();
        updateExportMeta();
      });

      function endDrag(e) {
        if (state.drag && canvas.releasePointerCapture) {
          try { canvas.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        }
        state.drag = null;
      }

      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      canvas.addEventListener('pointerleave', function () {
        state.hoverPos = null;
        if (!state.drag && state.mode === 'screenshot' && state.redactMode !== 'none') {
          renderStage();
        }
      });

      window.addEventListener('resize', function () {
        renderStage();
      });
    }

    /* ========================================================================
       Control Sync & Event Bindings
       ======================================================================== */
    function syncNumericInputs(rect) {
      if (!rect) return;
      if (cropXInput) cropXInput.value = Math.round(rect.x);
      if (cropYInput) cropYInput.value = Math.round(rect.y);
      if (cropWInput) cropWInput.value = Math.round(rect.w);
      if (cropHInput) cropHInput.value = Math.round(rect.h);
    }

    function syncControlsFromState() {
      var item = getActiveItem();
      if (item) {
        syncNumericInputs(item.cropRect);
        if (straightenSlider) straightenSlider.value = item.straightenDeg;
        if (straightenVal) straightenVal.textContent = item.straightenDeg + ' deg';
      } else {
        if (cropXInput) cropXInput.value = '';
        if (cropYInput) cropYInput.value = '';
        if (cropWInput) cropWInput.value = '';
        if (cropHInput) cropHInput.value = '';
        if (straightenSlider) straightenSlider.value = 0;
        if (straightenVal) straightenVal.textContent = '0 deg';
      }

      if (zoomSlider) zoomSlider.value = state.zoomPct;
      if (zoomVal) zoomVal.textContent = state.zoomPct + '%';

      if (btnLockRatio) {
        btnLockRatio.classList.toggle('is-active', state.ratioLocked);
        btnLockRatio.setAttribute('aria-pressed', state.ratioLocked ? 'true' : 'false');
      }

      if (btnBeforeAfter) {
        btnBeforeAfter.classList.toggle('is-active', state.beforeAfter);
        btnBeforeAfter.setAttribute('aria-pressed', state.beforeAfter ? 'true' : 'false');
      }

      qsa($('aspect-pills'), '[data-ratio]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-ratio') === state.aspectKey);
      });

      qsa($('shape-pills'), '[data-shape]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-shape') === state.shape);
      });

      qsa($('shape-mode-pills'), '[data-shape-mode]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-shape-mode') === state.shapeMode);
      });

      qsa($('circle-size-pills'), '[data-size]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-size') === state.circleSize);
      });

      qsa($('redact-mode-pills'), '[data-redact]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-redact') === state.redactMode);
      });

      qsa($('out-format-pills'), '[data-format]').forEach(function (b) {
        b.classList.toggle('is-active', b.getAttribute('data-format') === state.outFormat);
      });

      if (outQuality) outQuality.value = state.outQuality;
      if (outQualityVal) outQualityVal.textContent = state.outQuality + '%';
    }

    // Numeric X/Y/W/H listeners
    [cropXInput, cropYInput, cropWInput, cropHInput].forEach(function (inp) {
      if (!inp) return;
      inp.addEventListener('change', function () {
        var item = getActiveItem();
        if (!item || !item.srcCanvas) return;
        pushUndo(item);
        var next = {
          x: Number(cropXInput ? cropXInput.value : item.cropRect.x),
          y: Number(cropYInput ? cropYInput.value : item.cropRect.y),
          w: Number(cropWInput ? cropWInput.value : item.cropRect.w),
          h: Number(cropHInput ? cropHInput.value : item.cropRect.h)
        };
        item.cropRect = Engine.clampCropRect(next, item.srcCanvas.width, item.srcCanvas.height, getActiveRatioNum());
        syncNumericInputs(item.cropRect);
        renderStage();
        updateExportMeta();
      });
    });

    function applyAspectRatioChoice(ratioKey, targetW, targetH) {
      state.aspectKey = ratioKey || 'free';
      state.targetWidth = targetW || null;
      state.targetHeight = targetH || null;
      state.ratioLocked = state.aspectKey !== 'free';

      var item = getActiveItem();
      if (item && item.srcCanvas) {
        pushUndo(item);
        var ratioNum = Engine.parseRatio(state.aspectKey);
        if (ratioNum) {
          var sw = item.srcCanvas.width;
          var sh = item.srcCanvas.height;
          var fit = Engine.clampCropRect({ x: 0, y: 0, w: sw, h: sh }, sw, sh, ratioNum);
          fit.x = Math.round((sw - fit.w) / 2);
          fit.y = Math.round((sh - fit.h) / 2);
          item.cropRect = Engine.clampCropRect(fit, sw, sh, ratioNum);
        }
      }
      syncControlsFromState();
      renderStage();
      updateExportMeta();
    }

    qsa($('aspect-pills'), '[data-ratio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (presetSelect) presetSelect.value = 'custom';
        applyAspectRatioChoice(btn.getAttribute('data-ratio'), null, null);
      });
    });

    if (presetSelect) {
      presetSelect.addEventListener('change', function () {
        var val = presetSelect.value;
        state.presetKey = val;
        if (val === 'custom') {
          applyAspectRatioChoice('free', null, null);
          return;
        }
        var spec = Engine.PRESET_SPECS[val];
        if (spec) {
          applyAspectRatioChoice(spec.ratio, spec.width, spec.height);
        } else {
          applyAspectRatioChoice(val, null, null);
        }
      });
    }

    if (btnLockRatio) {
      btnLockRatio.addEventListener('click', function () {
        state.ratioLocked = !state.ratioLocked;
        syncControlsFromState();
      });
    }

    if (chkNoCropPad) {
      chkNoCropPad.addEventListener('change', function () {
        state.noCropPad = chkNoCropPad.checked;
        renderStage();
        updateExportMeta();
      });
    }

    if (noCropBgSelect) {
      noCropBgSelect.addEventListener('change', function () {
        state.noCropBg = noCropBgSelect.value;
        renderStage();
      });
    }

    // Circle & Shapes listeners
    qsa($('shape-pills'), '[data-shape]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.shape = btn.getAttribute('data-shape') || 'circle';
        if (state.shape === 'circle' || state.shape === 'star' || state.shape === 'heart' || state.shape === 'hexagon') {
          state.ratioLocked = true;
          var item = getActiveItem();
          if (item && item.srcCanvas) {
            var side = Math.min(item.cropRect.w, item.cropRect.h);
            item.cropRect = Engine.clampCropRect(
              {
                x: item.cropRect.x + (item.cropRect.w - side) / 2,
                y: item.cropRect.y + (item.cropRect.h - side) / 2,
                w: side,
                h: side
              },
              item.srcCanvas.width,
              item.srcCanvas.height,
              1
            );
          }
        } else {
          state.ratioLocked = false;
        }
        syncControlsFromState();
        renderStage();
        updateExportMeta();
      });
    });

    qsa($('shape-mode-pills'), '[data-shape-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.shapeMode = btn.getAttribute('data-shape-mode') || 'crop';
        syncControlsFromState();
        renderStage();
      });
    });

    if (circleBgSelect) {
      circleBgSelect.addEventListener('change', function () {
        state.circleBg = circleBgSelect.value;
        renderStage();
      });
    }
    if (circleBgColor) {
      circleBgColor.addEventListener('input', function () {
        state.circleBgColor = circleBgColor.value;
        renderStage();
      });
    }
    if (circleBorderWidth) {
      circleBorderWidth.addEventListener('input', function () {
        state.circleBorderWidth = Number(circleBorderWidth.value || 0);
        renderStage();
      });
    }
    if (circleBorderColor) {
      circleBorderColor.addEventListener('input', function () {
        state.circleBorderColor = circleBorderColor.value;
        renderStage();
      });
    }
    if (circleRadius) {
      circleRadius.addEventListener('input', function () {
        state.circleRadius = Number(circleRadius.value || 0);
        renderStage();
      });
    }

    qsa($('circle-size-pills'), '[data-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.circleSize = btn.getAttribute('data-size') || 'orig';
        syncControlsFromState();
        updateExportMeta();
      });
    });

    // Toolbar listeners
    if (zoomSlider) {
      zoomSlider.addEventListener('input', function () {
        state.zoomPct = Number(zoomSlider.value || 100);
        if (zoomVal) zoomVal.textContent = state.zoomPct + '%';
        renderStage();
      });
    }

    if (straightenSlider) {
      straightenSlider.addEventListener('input', function () {
        var item = getActiveItem();
        if (!item) return;
        item.straightenDeg = Number(straightenSlider.value || 0);
        if (straightenVal) straightenVal.textContent = item.straightenDeg + ' deg';
        rebuildItemCanvas(item);
        renderStage();
      });
    }

    function rotateActive(delta) {
      var item = getActiveItem();
      if (!item) return;
      pushUndo(item);
      item.rotateDeg = ((item.rotateDeg + delta) % 360 + 360) % 360;
      rebuildItemCanvas(item);
      initItemCrop(item);
      updateFilesUI();
      syncControlsFromState();
      renderStage();
      updateExportMeta();
    }

    if (btnRotLeft) btnRotLeft.addEventListener('click', function () { rotateActive(-90); });
    if (btnRotRight) btnRotRight.addEventListener('click', function () { rotateActive(90); });

    if (btnFlipH) {
      btnFlipH.addEventListener('click', function () {
        var item = getActiveItem();
        if (!item) return;
        pushUndo(item);
        item.flipH = !item.flipH;
        rebuildItemCanvas(item);
        renderStage();
      });
    }

    if (btnFlipV) {
      btnFlipV.addEventListener('click', function () {
        var item = getActiveItem();
        if (!item) return;
        pushUndo(item);
        item.flipV = !item.flipV;
        rebuildItemCanvas(item);
        renderStage();
      });
    }

    function runAutoTrim() {
      var item = getActiveItem();
      if (!item || !item.srcCanvas) return;
      var sc = item.srcCanvas;
      var sCtx = sc.getContext('2d');
      var imgData = sCtx.getImageData(0, 0, sc.width, sc.height);
      var trimmed = Engine.computeAutoTrimBounds(imgData.data, sc.width, sc.height, 18);
      pushUndo(item);
      item.cropRect = Engine.clampCropRect(trimmed, sc.width, sc.height, getActiveRatioNum());
      syncNumericInputs(item.cropRect);
      renderStage();
      updateExportMeta();
      showToast(msg('trimmed_ok', 'Auto-trimmed borders to ') + item.cropRect.w + ' x ' + item.cropRect.h + ' px.', false);
    }

    if (btnAutoTrim) btnAutoTrim.addEventListener('click', runAutoTrim);
    if (btnTrimSs) btnTrimSs.addEventListener('click', runAutoTrim);

    if (gridSelect) {
      gridSelect.addEventListener('change', function () {
        state.grid = gridSelect.value;
        renderStage();
      });
    }

    if (btnUndo) {
      btnUndo.addEventListener('click', function () {
        var item = getActiveItem();
        if (!item || !item.undoStack.length) {
          showToast(msg('nothing_undo', 'Nothing to undo.'), false);
          return;
        }
        var snap = item.undoStack.pop();
        item.cropRect = snap.cropRect;
        item.rotateDeg = snap.rotateDeg;
        item.straightenDeg = snap.straightenDeg;
        item.flipH = snap.flipH;
        item.flipV = snap.flipV;
        item.redactions = snap.redactions;
        rebuildItemCanvas(item);
        syncControlsFromState();
        renderStage();
        updateExportMeta();
      });
    }

    if (btnResetCrop) {
      btnResetCrop.addEventListener('click', function () {
        var item = getActiveItem();
        if (!item) return;
        pushUndo(item);
        item.rotateDeg = 0;
        item.straightenDeg = 0;
        item.flipH = false;
        item.flipV = false;
        state.zoomPct = 100;
        rebuildItemCanvas(item);
        initItemCrop(item);
        syncControlsFromState();
        renderStage();
        updateExportMeta();
      });
    }

    if (btnBeforeAfter) {
      btnBeforeAfter.addEventListener('click', function () {
        if (!getActiveItem()) return;
        state.beforeAfter = !state.beforeAfter;
        syncControlsFromState();
        renderStage();
      });
    }

    // Screenshot panel controls
    qsa($('redact-mode-pills'), '[data-redact]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.redactMode = btn.getAttribute('data-redact') || 'none';
        syncControlsFromState();
        renderStage();
      });
    });

    if (redactBrushSize) {
      redactBrushSize.addEventListener('input', function () {
        state.redactSize = Number(redactBrushSize.value || 24);
      });
    }

    if (btnClearRedact) {
      btnClearRedact.addEventListener('click', function () {
        var item = getActiveItem();
        if (!item || !item.redactions.length) return;
        pushUndo(item);
        item.redactions = [];
        rebuildItemCanvas(item);
        renderStage();
      });
    }

    if (chkSsShadow) {
      chkSsShadow.addEventListener('change', function () {
        state.ssShadow = chkSsShadow.checked;
        updateExportMeta();
      });
    }

    // Output Format & Quality
    qsa($('out-format-pills'), '[data-format]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.outFormat = btn.getAttribute('data-format') || 'png';
        syncControlsFromState();
        updateExportMeta();
      });
    });

    if (outQuality) {
      outQuality.addEventListener('input', function () {
        state.outQuality = Number(outQuality.value || 100);
        if (outQualityVal) outQualityVal.textContent = state.outQuality + '%';
      });
    }

    /* ========================================================================
       Export, Clipboard Copy, Mobile Sticky Bar & Batch ZIP/PDF
       ======================================================================== */
    function getExportOptionsForItem(item) {
      var circleTargetSize = state.circleSize !== 'orig' ? Number(state.circleSize) : 0;
      return {
        mode: state.mode === 'batch' ? 'rect' : state.mode,
        cropRect: item.cropRect,
        ratio: state.aspectKey,
        noCropPad: state.noCropPad,
        noCropBg: state.noCropBg,
        targetWidth: state.mode === 'rect' ? state.targetWidth : null,
        targetHeight: state.mode === 'rect' ? state.targetHeight : null,
        targetSize: state.mode === 'circle' ? circleTargetSize : 0,
        shape: state.shape,
        shapeMode: state.shapeMode,
        circleBg: state.circleBg,
        circleBgColor: state.circleBgColor,
        circleBorderWidth: state.circleBorderWidth,
        circleBorderColor: state.circleBorderColor,
        circleRadius: state.circleRadius,
        ssShadow: state.ssShadow
      };
    }

    function computeEstimatedDims(item) {
      if (!item || !item.srcCanvas) return { w: 0, h: 0 };
      if (state.mode === 'rect' && state.noCropPad) {
        var pad = Engine.computeNoCropSquare(item.srcCanvas.width, item.srcCanvas.height, Engine.parseRatio(state.aspectKey) || 1);
        return { w: pad.canvasW, h: pad.canvasH };
      }
      var w = item.cropRect.w;
      var h = item.cropRect.h;
      if (state.mode === 'rect' && state.targetWidth && state.targetHeight) {
        w = state.targetWidth;
        h = state.targetHeight;
      } else if (state.mode === 'circle') {
        if (state.shape === 'circle' || state.shape === 'star' || state.shape === 'heart' || state.shape === 'hexagon') {
          var sq = Math.min(w, h);
          if (state.circleSize !== 'orig' && Number(state.circleSize) > 0) sq = Number(state.circleSize);
          w = sq;
          h = sq;
        } else if (state.circleSize !== 'orig' && Number(state.circleSize) > 0) {
          var t = Number(state.circleSize);
          var sc = t / Math.max(w, h);
          w = Math.round(w * sc);
          h = Math.round(h * sc);
        }
      }
      return { w: Math.round(w), h: Math.round(h) };
    }

    function updateExportMeta() {
      var item = getActiveItem();
      var fmtLabel = state.outFormat.toUpperCase();
      if (!item) {
        if (exportMeta) exportMeta.textContent = '0 x 0 px · ' + fmtLabel;
        if (stickyInfo) stickyInfo.textContent = '0 x 0 px · ' + fmtLabel;
        updateStickyBarVisibility();
        return;
      }
      var dims = computeEstimatedDims(item);
      var metaText = dims.w + ' x ' + dims.h + ' px · ' + fmtLabel;
      if (exportMeta) exportMeta.textContent = metaText;
      if (stickyInfo) stickyInfo.textContent = metaText;
      updateStickyBarVisibility();
    }

    function exportActiveSingle() {
      var item = getActiveItem();
      if (!item) {
        showToast(msg('err_no_image', 'Load or paste an image first.'), true);
        return;
      }
      var srcCanvas = item.srcCanvas || rebuildItemCanvas(item);
      var outCanvas = Engine.renderCroppedCanvas(srcCanvas, getExportOptionsForItem(item));
      var baseName = stripExtension(item.name) + '-cropped';

      if (state.outFormat === 'pdf') {
        Engine.exportCanvasToImageBlob(outCanvas, 'jpeg', Math.max(85, state.outQuality)).then(function (res) {
          return res.blob.arrayBuffer().then(function (buf) {
            var pdfBlob = Engine.buildPdfBlob([{
              data: new Uint8Array(buf),
              width: outCanvas.width,
              height: outCanvas.height
            }]);
            triggerBlobDownload(pdfBlob, baseName + '.pdf');
            showToast(msg('dl_ok', 'Cropped PDF downloaded.'), false);
          });
        }).catch(function () {
          showToast(msg('err_export', 'Export failed.'), true);
        });
        return;
      }

      Engine.exportCanvasToImageBlob(outCanvas, state.outFormat, state.outQuality).then(function (res) {
        var ext = res.actualFormat === 'jpeg' ? 'jpg' : res.actualFormat;
        triggerBlobDownload(res.blob, baseName + '.' + ext);
        showToast(outCanvas.width + ' x ' + outCanvas.height + ' px · ' + ext.toUpperCase(), false);
      }).catch(function () {
        showToast(msg('err_export', 'Export failed.'), true);
      });
    }

    function copyActiveToClipboard() {
      var item = getActiveItem();
      if (!item) {
        showToast(msg('err_no_image', 'Load or paste an image first.'), true);
        return;
      }
      if (!navigator.clipboard || typeof navigator.clipboard.write !== 'function' || typeof window.ClipboardItem === 'undefined') {
        showToast(msg('err_clip_copy', 'Clipboard image write is not supported in this browser. Use Download instead.'), true);
        return;
      }
      var srcCanvas = item.srcCanvas || rebuildItemCanvas(item);
      var outCanvas = Engine.renderCroppedCanvas(srcCanvas, getExportOptionsForItem(item));
      Engine.exportCanvasToImageBlob(outCanvas, 'png', 100).then(function (res) {
        return navigator.clipboard.write([new window.ClipboardItem({ 'image/png': res.blob })]);
      }).then(function () {
        showToast(msg('clip_copied', 'Cropped image copied to clipboard!'), false);
      }).catch(function () {
        showToast(msg('err_clip_perm', 'Clipboard write permission denied. Use Download instead.'), true);
      });
    }

    if (btnDownload) btnDownload.addEventListener('click', exportActiveSingle);
    if (stickyDlBtn) stickyDlBtn.addEventListener('click', exportActiveSingle);
    if (btnCopyClip) btnCopyClip.addEventListener('click', copyActiveToClipboard);

    // Mobile sticky bar visibility via IntersectionObserver
    var downloadBtnInView = true;
    function updateStickyBarVisibility() {
      if (!mobileStickyBar) return;
      var shouldShow = state.items.length > 0 && !downloadBtnInView;
      mobileStickyBar.hidden = !shouldShow;
      mobileStickyBar.classList.toggle('is-visible', shouldShow);
    }

    if (mobileStickyBar && btnDownload && typeof window.IntersectionObserver === 'function') {
      var observer = new window.IntersectionObserver(function (entries) {
        if (entries && entries[0]) {
          downloadBtnInView = entries[0].isIntersecting;
          updateStickyBarVisibility();
        }
      }, { threshold: 0.1 });
      observer.observe(btnDownload);
    }

    /* ========================================================================
       Batch Panel Rendering & ZIP / PDF Export
       ======================================================================== */
    function renderBatchPanel() {
      if (batchSummary) {
        batchSummary.textContent = state.items.length
          ? state.items.length + ' / ' + MAX_BATCH_FILES + ' images queued'
          : 'No images queued yet (up to ' + MAX_BATCH_FILES + ')';
      }
      if (!batchList) return;
      batchList.innerHTML = '';
      state.items.forEach(function (it, idx) {
        var row = document.createElement('div');
        row.className = 'batch-item' + (idx === state.activeIndex ? ' is-active' : '');

        var imgEl = document.createElement('img');
        imgEl.src = it.thumbUrl;
        imgEl.alt = it.name;
        imgEl.width = 40;
        imgEl.height = 40;

        var info = document.createElement('div');
        info.className = 'batch-item-info';
        var title = document.createElement('strong');
        title.textContent = it.name;
        var sub = document.createElement('span');
        sub.textContent = it.natW + ' x ' + it.natH + ' px';
        info.appendChild(title);
        info.appendChild(sub);

        row.appendChild(imgEl);
        row.appendChild(info);
        row.addEventListener('click', function () {
          state.activeIndex = idx;
          updateFilesUI();
          syncControlsFromState();
          renderStage();
          updateExportMeta();
        });
        batchList.appendChild(row);
      });
    }

    function renderBatchCanvasForItem(item) {
      var sc = item.srcCanvas || rebuildItemCanvas(item);
      var ratioVal = batchRatioSelect ? batchRatioSelect.value : '1:1';
      var shapeVal = batchShapeSelect ? batchShapeSelect.value : 'rect';
      var outWVal = batchOutW ? Number(batchOutW.value || 0) : 0;

      var cropRect;
      if (ratioVal === 'auto-trim') {
        var sCtx = sc.getContext('2d');
        var imgData = sCtx.getImageData(0, 0, sc.width, sc.height);
        cropRect = Engine.computeAutoTrimBounds(imgData.data, sc.width, sc.height, 18);
      } else {
        var ratioNum = Engine.parseRatio(ratioVal);
        if (ratioNum) {
          var c = Engine.clampCropRect({ x: 0, y: 0, w: sc.width, h: sc.height }, sc.width, sc.height, ratioNum);
          c.x = Math.round((sc.width - c.w) / 2);
          c.y = Math.round((sc.height - c.h) / 2);
          cropRect = Engine.clampCropRect(c, sc.width, sc.height, ratioNum);
        } else {
          cropRect = { x: 0, y: 0, w: sc.width, h: sc.height };
        }
      }

      var isShape = shapeVal && shapeVal !== 'rect';
      return Engine.renderCroppedCanvas(sc, {
        mode: isShape ? 'circle' : 'rect',
        cropRect: cropRect,
        shape: isShape ? shapeVal : 'rect',
        shapeMode: 'crop',
        circleBg: 'transparent',
        targetWidth: !isShape && outWVal > 0 ? outWVal : null,
        targetSize: isShape && outWVal > 0 ? outWVal : 0
      });
    }

    if (btnBatchZip) {
      btnBatchZip.addEventListener('click', function () {
        if (!state.items.length) {
          showToast(msg('err_no_image', 'Load up to 20 images first.'), true);
          return;
        }
        var prefix = batchPrefix && batchPrefix.value ? batchPrefix.value.trim() : 'crop_';
        var fmt = state.outFormat === 'pdf' ? 'png' : state.outFormat;
        var batchSlice = state.items.slice(0, MAX_BATCH_FILES);

        var tasks = batchSlice.map(function (it, idx) {
          var outCanvas = renderBatchCanvasForItem(it);
          return Engine.exportCanvasToImageBlob(outCanvas, fmt, state.outQuality).then(function (res) {
            return res.blob.arrayBuffer().then(function (buf) {
              var ext = res.actualFormat === 'jpeg' ? 'jpg' : res.actualFormat;
              return {
                name: prefix + String(idx + 1).padStart(2, '0') + '_' + stripExtension(it.name) + '.' + ext,
                data: new Uint8Array(buf)
              };
            });
          });
        });

        Promise.all(tasks).then(function (entries) {
          var zipBlob = Engine.buildZipBlob(entries);
          triggerBlobDownload(zipBlob, prefix + 'batch_' + entries.length + '.zip');
          showToast('ZIP ready (' + entries.length + ' files).', false);
        }).catch(function () {
          showToast(msg('err_batch', 'Batch ZIP failed.'), true);
        });
      });
    }

    if (btnBatchPdf) {
      btnBatchPdf.addEventListener('click', function () {
        if (!state.items.length) {
          showToast(msg('err_no_image', 'Load up to 20 images first.'), true);
          return;
        }
        var prefix = batchPrefix && batchPrefix.value ? batchPrefix.value.trim() : 'crop_';
        var batchSlice = state.items.slice(0, MAX_BATCH_FILES);

        var tasks = batchSlice.map(function (it) {
          var outCanvas = renderBatchCanvasForItem(it);
          return Engine.exportCanvasToImageBlob(outCanvas, 'jpeg', Math.max(85, state.outQuality)).then(function (res) {
            return res.blob.arrayBuffer().then(function (buf) {
              return {
                data: new Uint8Array(buf),
                width: outCanvas.width,
                height: outCanvas.height
              };
            });
          });
        });

        Promise.all(tasks).then(function (pages) {
          var pdfBlob = Engine.buildPdfBlob(pages);
          triggerBlobDownload(pdfBlob, prefix + 'batch_' + pages.length + '.pdf');
          showToast('PDF ready (' + pages.length + ' pages).', false);
        }).catch(function () {
          showToast(msg('err_batch', 'Batch PDF failed.'), true);
        });
      });
    }

    // Initialize in exact mode requested by data-initial-mode (with zero pre-loaded image)
    setMode(state.mode);
    updateFilesUI();
  }

  function boot() {
    initThemeToggle();
    initMobileNav();
    initStartButton();
    initLangSwitcher();
    initCropStudio();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
