(() => {
  const cfg = window.PORTFOLIO_CONFIG || {};
  const configured = cfg.supabaseUrl && !cfg.supabaseUrl.startsWith('YOUR_');
  const client = configured ? supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  const BUCKET = 'portfolio-media';
  const isLogin = location.pathname.endsWith('/login.html');

  const $ = (id) => document.getElementById(id);

  if (isLogin) {
    const loginForm = $('loginForm');
    const emailInput = $('email');
    const passwordInput = $('password');
    const loginMsg = $('loginMsg');

    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      if (!client) {
        loginMsg.textContent = 'Add Supabase credentials in assets/js/config.js first.';
        return;
      }
      const { error } = await client.auth.signInWithPassword({
        email: emailInput.value,
        password: passwordInput.value
      });
      if (error) loginMsg.textContent = error.message;
      else location.href = 'index.html';
    };
    return;
  }

  // Explicit DOM references. Do not rely on browser globals such as window.status.
  const entryIdInput = $('entryId');
  const titleInput = $('title');
  const dateInput = $('date');
  const sectionInput = $('section');
  const statusInput = $('status');
  const orientationInput = $('orientation');
  const descriptionInput = $('description');
  const mediaTypeInput = $('media_type');
  const mediaUrlInput = $('media_url');
  const videoUrlInput = $('video_url');
  const externalUrlInput = $('external_url');
  const externalLinkInput = $('external_link');
  const visibleInput = $('visible');
  const imageFileInput = $('imageFile');
  const videoFileInput = $('videoFile');
  const deckFileInput = $('deckFile');
  const imageUploadState = $('imageUploadState');
  const videoUploadState = $('videoUploadState');
  const deckUploadState = $('deckUploadState');
  const imagePreview = $('imagePreview');
  const videoPreview = $('videoPreview');
  const deckPreview = $('deckPreview');
  const addEntryBtn = $('addEntry');
  const entryForm = $('entryForm');
  const logoutBtn = $('logoutBtn');
  const adminStats = $('adminStats');
  const entriesTable = $('entriesTable');
  const entryModalEl = $('entryModal');

  async function guard() {
    if (client) {
      const { data } = await client.auth.getSession();
      if (!data.session) {
        location.href = 'login.html';
        return false;
      }
    }
    return true;
  }

  let rows = [];
  const q = (d) => 'Q' + (Math.floor(new Date(d).getMonth() / 3) + 1);
  const slug = (s) => (s || 'file')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'file';
  const safeName = (name) => {
    const parts = name.split('.');
    const ext = parts.length > 1 ? '.' + parts.pop().toLowerCase() : '';
    return slug(parts.join('.')) + ext;
  };

  function showExisting(containerId, url, type) {
    const el = $(containerId);
    if (!el) return;
    if (!url) {
      el.innerHTML = '';
      return;
    }

    if (type === 'image') {
      el.innerHTML = `<img src="${url}" alt="Current upload"><button type="button" class="btn btn-sm btn-outline-secondary clear-upload" data-target="media_url" data-preview="imagePreview">Remove</button>`;
    } else if (type === 'video') {
      el.innerHTML = `<video src="${url}" controls preload="metadata"></video><button type="button" class="btn btn-sm btn-outline-secondary clear-upload" data-target="video_url" data-preview="videoPreview">Remove</button>`;
    } else {
      el.innerHTML = `<a class="btn btn-sm btn-outline-secondary" href="${url}" target="_blank" rel="noopener"><i class="bi bi-file-earmark-arrow-down me-1"></i>Current deck</a><button type="button" class="btn btn-sm btn-outline-secondary clear-upload" data-target="external_url" data-preview="deckPreview">Remove</button>`;
    }
  }

  function bindClear() {
    document.querySelectorAll('.clear-upload').forEach((b) => {
      b.onclick = () => {
        const target = $(b.dataset.target);
        const preview = $(b.dataset.preview);
        if (target) target.value = '';
        if (preview) preview.innerHTML = '';
      };
    });
  }

  async function load() {
    if (!(await guard())) return;
    if (client) {
      const { data, error } = await client
        .from('portfolio_entries')
        .select('*')
        .order('date', { ascending: false });
      if (error) alert(error.message);
      rows = data || [];
    } else {
      rows = window.SAMPLE_ENTRIES || [];
    }
    render();
  }

  function render() {
    adminStats.innerHTML = [
      ['Total', rows.length],
      ['Published', rows.filter((x) => x.status === 'Published').length],
      ['On Hold', rows.filter((x) => x.status === 'Liked — On Hold').length],
      ['Rejected', rows.filter((x) => x.status === 'Rejected').length]
    ].map((x) => `<div class="col-6 col-lg-3"><div class="stat-admin"><strong>${x[1]}</strong><div class="small text-secondary">${x[0]}</div></div></div>`).join('');

    entriesTable.innerHTML = rows.map((x) => `<tr>
      <td><strong>${x.title}</strong></td>
      <td>${x.section}</td>
      <td>${x.quarter || q(x.date)} ${x.year || new Date(x.date).getFullYear()}</td>
      <td><span class="badge badge-soft">${x.status || '—'}</span></td>
      <td>${x.visible !== false ? 'Yes' : 'No'}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-light edit" data-id="${x.id}"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-light toggle" data-id="${x.id}"><i class="bi bi-eye${x.visible !== false ? '-slash' : ''}"></i></button>
        <button class="btn btn-sm btn-light text-danger del" data-id="${x.id}"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`).join('');
    bind();
  }

  function fill(x = {}) {
    entryIdInput.value = x.id || '';
    titleInput.value = x.title || '';
    dateInput.value = x.date || new Date().toISOString().slice(0, 10);
    sectionInput.value = x.section || 'Moment Marketing';
    statusInput.value = x.status || 'Published';
    orientationInput.value = x.orientation || 'landscape';
    descriptionInput.value = x.description || '';
    mediaTypeInput.value = x.media_type || 'image';
    mediaUrlInput.value = x.media_url || '';
    videoUrlInput.value = x.video_url || '';
    externalUrlInput.value = x.external_url || '';
    externalLinkInput.value = x.external_link || '';
    visibleInput.checked = x.visible !== false;

    imageFileInput.value = '';
    videoFileInput.value = '';
    deckFileInput.value = '';
    imageUploadState.textContent = '';
    videoUploadState.textContent = '';
    deckUploadState.textContent = '';

    showExisting('imagePreview', x.media_url, 'image');
    showExisting('videoPreview', x.video_url, 'video');
    showExisting('deckPreview', x.external_url, 'deck');
    bindClear();
  }

  function bind() {
    document.querySelectorAll('.edit').forEach((b) => {
      b.onclick = () => {
        fill(rows.find((x) => String(x.id) === b.dataset.id));
        bootstrap.Modal.getOrCreateInstance(entryModalEl).show();
      };
    });

    document.querySelectorAll('.toggle').forEach((b) => {
      b.onclick = async () => {
        const x = rows.find((item) => String(item.id) === b.dataset.id);
        if (client) await client.from('portfolio_entries').update({ visible: !x.visible }).eq('id', x.id);
        else x.visible = !x.visible;
        load();
      };
    });

    document.querySelectorAll('.del').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Delete this contribution?')) return;
        if (client) await client.from('portfolio_entries').delete().eq('id', b.dataset.id);
        else rows = rows.filter((x) => String(x.id) !== b.dataset.id);
        load();
      };
    });
  }

  async function uploadFile(file, kind, stateEl) {
    if (!file) return null;
    if (!client) throw new Error('Supabase is not configured. Add credentials in assets/js/config.js.');

    const { data: { user } } = await client.auth.getUser();
    if (!user) throw new Error('Your session has expired. Please sign in again.');

    stateEl.textContent = 'Uploading…';
    const year = (dateInput.value || new Date().toISOString().slice(0, 10)).slice(0, 4);
    const path = `${year}/${user.id}/${Date.now()}-${kind}-${safeName(file.name)}`;

    const { error } = await client.storage.from(BUCKET).upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined
    });
    if (error) throw error;

    const { data } = client.storage.from(BUCKET).getPublicUrl(path);
    stateEl.textContent = 'Uploaded';
    return data.publicUrl;
  }

  function validateFiles() {
    const image = imageFileInput.files[0];
    const video = videoFileInput.files[0];
    const deck = deckFileInput.files[0];
    if (image && image.size > 15 * 1024 * 1024) throw new Error('Image exceeds 15 MB.');
    if (video && video.size > 250 * 1024 * 1024) throw new Error('Video exceeds 250 MB.');
    if (deck && deck.size > 100 * 1024 * 1024) throw new Error('Deck exceeds 100 MB.');
  }

  imageFileInput.onchange = () => {
    const f = imageFileInput.files[0];
    if (f) {
      const u = URL.createObjectURL(f);
      imagePreview.innerHTML = `<img src="${u}" alt="Selected image preview"><span class="small text-secondary">${f.name}</span>`;
    }
  };

  videoFileInput.onchange = () => {
    const f = videoFileInput.files[0];
    if (f) {
      const u = URL.createObjectURL(f);
      videoPreview.innerHTML = `<video src="${u}" controls preload="metadata"></video><span class="small text-secondary">${f.name}</span>`;
    }
  };

  deckFileInput.onchange = () => {
    const f = deckFileInput.files[0];
    if (f) {
      deckPreview.innerHTML = `<div class="file-chip"><i class="bi bi-file-earmark-slides"></i><span>${f.name}</span></div>`;
    }
  };

  addEntryBtn.onclick = () => fill();

  entryForm.onsubmit = async (e) => {
    e.preventDefault();
    const saveBtn = entryForm.querySelector('button[type="submit"], .modal-footer button:not([type])');
    const original = saveBtn.innerHTML;

    try {
      validateFiles();

      if (!statusInput.value) {
        throw new Error('Please select a status before saving.');
      }

      saveBtn.disabled = true;
      saveBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Saving';

      let imageUrl = mediaUrlInput.value || null;
      let videoUrl = videoUrlInput.value || null;
      let deckUrl = externalUrlInput.value || null;

      if (imageFileInput.files[0]) imageUrl = await uploadFile(imageFileInput.files[0], 'image', imageUploadState);
      if (videoFileInput.files[0]) videoUrl = await uploadFile(videoFileInput.files[0], 'video', videoUploadState);
      if (deckFileInput.files[0]) deckUrl = await uploadFile(deckFileInput.files[0], 'deck', deckUploadState);

      const d = new Date(`${dateInput.value}T00:00:00`);
      const payload = {
        title: titleInput.value.trim(),
        section: sectionInput.value,
        date: dateInput.value,
        year: d.getFullYear(),
        quarter: q(dateInput.value),
        description: descriptionInput.value.trim(),
        status: statusInput.value,
        orientation: orientationInput.value,
        media_type: mediaTypeInput.value,
        media_url: imageUrl,
        video_url: videoUrl,
        external_url: deckUrl,
        external_link: externalLinkInput.value.trim() || null,
        visible: visibleInput.checked
      };

      if (client) {
        const id = entryIdInput.value;
        const result = id
          ? await client.from('portfolio_entries').update(payload).eq('id', id)
          : await client.from('portfolio_entries').insert(payload);
        if (result.error) throw result.error;
      } else if (entryIdInput.value) {
        Object.assign(rows.find((x) => String(x.id) === entryIdInput.value), payload);
      } else {
        rows.unshift({ ...payload, id: Date.now() });
      }

      bootstrap.Modal.getInstance(entryModalEl).hide();
      load();
    } catch (err) {
      alert(err.message || String(err));
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = original;
    }
  };

  logoutBtn.onclick = async () => {
    if (client) await client.auth.signOut();
    location.href = 'login.html';
  };

  load();
})();
