'use strict';
(function () {
  const API = String(window.ADMIN_API_URL || '').replace(/\/$/, '');
  const $ = (id) => document.getElementById(id);
  const status = $('status');
  const view = $('view');

  // Builds elements with textContent only, so server data is never parsed as HTML.
  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (
        key === 'onclick' ||
        key === 'onchange' ||
        key === 'onerror' ||
        key === 'onsubmit'
      ) {
        el[key] = value;
      } else if (value === true) {
        el.setAttribute(key, '');
      } else if (value !== false && value != null) {
        el.setAttribute(key, value);
      }
    }
    for (const child of children.flat()) {
      el.append(
        child instanceof Node ? child : document.createTextNode(String(child)),
      );
    }
    return el;
  }

  function say(message, kind) {
    status.textContent = message || '';
    status.className = kind || '';
  }

  const store = {
    get: (k) => sessionStorage.getItem(k),
    set: (k, v) => sessionStorage.setItem(k, v),
    clear: () => sessionStorage.clear(),
  };

  async function request(method, path, body, raw) {
    const isFormData = body instanceof FormData;
    const send = () =>
      fetch(API + path, {
        method,
        headers: {
          ...(store.get('access') && {
            Authorization: 'Bearer ' + store.get('access'),
          }),
          ...(raw && { 'Content-Type': 'text/csv' }),
          ...(body !== undefined && !raw && !isFormData && {
            'Content-Type': 'application/json',
          }),
        },
        body:
          body === undefined
            ? undefined
            : raw || isFormData
              ? body
              : JSON.stringify(body),
      });
    let response;
    try {
      response = await send();
      if (
        response.status === 401 &&
        store.get('refresh') &&
        path !== '/auth/login'
      ) {
        const refreshed = await fetch(API + '/auth/refresh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: store.get('refresh') }),
        });
        if (refreshed.ok) {
          const tokens = await refreshed.json();
          store.set('access', tokens.accessToken);
          store.set('refresh', tokens.refreshToken);
          response = await send();
        }
      }
    } catch {
      throw new Error('Server unreachable');
    }
    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 && path !== '/auth/login') logout();
      throw new Error(
        (data && data.error) || 'Request failed (' + response.status + ')',
      );
    }
    return data;
  }

  function logout() {
    store.clear();
    setAdminPasswordVisible(false);
    $('login').hidden = false;
    view.hidden = true;
    $('sidebar').hidden = true;
    document.body.classList.remove('signed-in');
    $('whoami').textContent = '';
    view.replaceChildren();
  }

  // Title row shared by every view: optional eyebrow, heading, subtitle, actions.
  function pageHead(title, subtitle, actions, eyebrow) {
    return h(
      'div',
      { class: 'page-head' },
      h(
        'div',
        {},
        eyebrow ? h('span', { class: 'eyebrow' }, eyebrow) : '',
        h('h2', {}, title),
        subtitle ? h('p', {}, subtitle) : '',
      ),
      actions ? h('div', { class: 'row tight' }, actions) : '',
    );
  }

  function table(columns, rows, emptyText) {
    return h(
      'div',
      { class: 'table-wrap' },
      h(
        'table',
        {},
        h(
          'thead',
          {},
          h(
            'tr',
            {},
            columns.map((t) =>
              t
                ? h('th', { scope: 'col' }, t)
                : h('th', { scope: 'col' }, h('span', { class: 'sr-only' }, 'Actions')),
            ),
          ),
        ),
        h(
          'tbody',
          {},
          rows.length
            ? rows
            : h(
                'tr',
                {},
                h('td', { class: 'empty', colspan: columns.length }, emptyText),
              ),
        ),
      ),
    );
  }

  const badge = (text, tone) =>
    h('span', { class: 'badge' + (tone ? ' ' + tone : '') }, text);

  async function guard(action) {
    try {
      await action();
    } catch (error) {
      say(error.message, 'error');
    }
  }

  // ---- Offers ----

  const OFFER_FIELDS = [
    ['title_sr', 'Title (SR)', 'text', true],
    ['title_en', 'Title (EN)', 'text'],
    ['category_sr', 'Category (SR)', 'text'],
    ['category_en', 'Category (EN)', 'text'],
    ['location_sr', 'Location (SR)', 'text'],
    ['location_en', 'Location (EN)', 'text'],
    ['priceAmount', 'Price', 'number'],
    ['startDate', 'Start date', 'date'],
    ['endDate', 'End date', 'date'],
    ['applicationDeadline', 'Application deadline', 'date'],
    ['availablePlaces', 'Available places', 'number'],
  ];
  const IMAGE_FIELDS = [
    'imageUrl',
    'imageUrl2',
    'imageUrl3',
    'imageUrl4',
    'imageUrl5',
  ];

  async function showOffers() {
    const offers = await request('GET', '/offers');
    view.replaceChildren(
      pageHead(
        'Offers',
        offers.length === 1 ? '1 offer' : offers.length + ' offers',
        h(
          'button',
          { class: 'primary', type: 'button', onclick: () => offerForm(null) },
          'New offer',
        ),
      ),
      table(
        ['ID', 'Offer', 'Dates', 'Price', 'Places', ''],
        offers.map((o) =>
          h(
            'tr',
            {},
            h('td', { class: 'mono muted' }, o.id),
            h(
              'td',
              {},
              h('div', { class: 'cell-title' }, o.title_sr),
              o.location_sr || o.category_sr
                ? h(
                    'div',
                    { class: 'cell-sub' },
                    [o.location_sr, o.category_sr].filter(Boolean).join(' · '),
                  )
                : '',
            ),
            h(
              'td',
              { class: 'mono' },
              [o.startDate, o.endDate].filter(Boolean).join(' – '),
            ),
            h(
              'td',
              {},
              o.isPriceComingSoon
                ? badge('Coming soon')
                : o.priceAmount != null
                  ? h(
                      'span',
                      { class: 'mono' },
                      o.priceAmount + ' ' + (o.currency || ''),
                    )
                  : '',
            ),
            h(
              'td',
              {},
              o.availablePlaces == null
                ? ''
                : badge(
                    String(o.availablePlaces),
                    o.availablePlaces > 0 ? 'success' : 'accent',
                  ),
            ),
            h(
              'td',
              { class: 'actions' },
              h(
                'button',
                {
                  type: 'button',
                  class: 'sm',
                  'aria-label': 'Edit ' + o.title_sr,
                  onclick: () => offerForm(o),
                },
                'Edit',
              ),
              h(
                'button',
                {
                  type: 'button',
                  class: 'sm danger',
                  'aria-label': 'Delete ' + o.title_sr,
                  onclick: () => guard(() => removeOffer(o)),
                },
                'Delete',
              ),
            ),
          ),
        ),
        'No offers yet. Create one or import a CSV file.',
      ),
    );
  }

  async function removeOffer(offer) {
    if (
      !confirm(
        'Delete "' +
          offer.title_sr +
          '"? Favorites pointing to it are removed too.',
      )
    )
      return;
    await request('DELETE', '/offers/' + offer.id);
    say('Offer deleted', 'ok');
    await showOffers();
  }

  // SVG icons need their own namespace, so h() cannot build them.
  function icon(paths) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    for (const [key, value] of Object.entries({
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    }))
      svg.setAttribute(key, value);
    for (const [tag, attrs] of paths) {
      const child = document.createElementNS(NS, tag);
      for (const [key, value] of Object.entries(attrs))
        child.setAttribute(key, value);
      svg.append(child);
    }
    return svg;
  }

  const EYE = [
    ['path', { d: 'M2.0625 12C3.732 7.944 7.523 5.5 12 5.5s8.268 2.444 9.9375 6.5c-1.6695 4.056-5.46 6.5-9.9375 6.5S3.732 16.056 2.0625 12Z' }],
    ['circle', { cx: '12', cy: '12', r: '3' }],
  ];
  const EYE_OFF = [
    ['path', { d: 'M3 3l18 18' }],
    ['path', { d: 'M10.6 10.6a2 2 0 0 0 2.8 2.8' }],
    ['path', { d: 'M9.9 5.2A10.7 10.7 0 0 1 12 5c4.5 0 8.3 2.4 10 7a11.8 11.8 0 0 1-3.1 4.2M6.2 6.2A12 12 0 0 0 2 12c1.7 4.6 5.5 7 10 7 1.1 0 2.1-.2 3.1-.5' }],
  ];

  // Password input with a show/hide toggle, like the sign-in form.
  function passwordField(id, label, required) {
    const input = h('input', {
      id,
      type: 'password',
      autocomplete: 'new-password',
      required: !!required,
    });
    const eye = icon(EYE);
    const eyeOff = icon(EYE_OFF);
    eyeOff.setAttribute('hidden', '');
    const toggle = h(
      'button',
      {
        type: 'button',
        class: 'password-toggle',
        'aria-label': 'Show password',
        'aria-pressed': 'false',
        'aria-controls': id,
        onclick: () => {
          const visible = input.type === 'password';
          input.type = visible ? 'text' : 'password';
          toggle.setAttribute('aria-pressed', String(visible));
          toggle.setAttribute(
            'aria-label',
            visible ? 'Hide password' : 'Show password',
          );
          eye.toggleAttribute('hidden', visible);
          eyeOff.toggleAttribute('hidden', !visible);
        },
      },
      eye,
      eyeOff,
    );
    return h(
      'div',
      {},
      h('label', { for: id }, label),
      h('div', { class: 'password-field' }, input, toggle),
    );
  }

  function field(id, label, type, value, required) {
    return h(
      'div',
      {},
      h('label', { for: id }, label),
      h('input', {
        id,
        type,
        value: value ?? '',
        required: !!required,
        step: type === 'number' ? 'any' : null,
      }),
    );
  }

  async function uploadOfferImage(slot, file) {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      say('Choose a JPEG, PNG, or WebP image', 'error');
      slot.fileInput.value = '';
      return;
    }
    if (file.size === 0 || file.size > 9 * 1024 * 1024) {
      say('Images must be smaller than 9 MB', 'error');
      slot.fileInput.value = '';
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    slot.preview.src = previewUrl;
    slot.preview.hidden = false;
    slot.placeholder.hidden = true;
    slot.uploadButton.disabled = true;
    slot.removeButton.disabled = true;
    const saveButton = $('offer-save');
    if (saveButton) saveButton.disabled = true;
    say('Uploading image…');

    try {
      const body = new FormData();
      body.append('image', file, file.name);
      const result = await request('POST', '/admin/offers/images', body);
      if (typeof result?.url !== 'string') {
        throw new Error('Image upload did not return a URL');
      }
      slot.currentUrl = result.url;
      slot.urlField.value = result.url;
      slot.preview.src = result.url;
      slot.uploadButton.textContent = 'Change picture';
      slot.uploadButton.setAttribute(
        'aria-label',
        'Change picture ' + slot.index,
      );
      slot.removeButton.hidden = false;
      say('Image uploaded', 'ok');
    } catch (error) {
      slot.preview.src = slot.currentUrl || '';
      slot.preview.hidden = !slot.currentUrl;
      slot.placeholder.hidden = !!slot.currentUrl;
      slot.placeholder.textContent = slot.currentUrl
        ? 'Image preview unavailable'
        : 'Choose an image file';
      say(error.message || 'Image upload failed', 'error');
    } finally {
      URL.revokeObjectURL(previewUrl);
      slot.fileInput.value = '';
      slot.uploadButton.disabled = false;
      slot.removeButton.disabled = false;
      if (saveButton) saveButton.disabled = false;
    }
  }

  function imageManager(offer) {
    const imageSlots = [];
    const lastUsedIndex = IMAGE_FIELDS.reduce(
      (last, key, index) => (offer[key] ? index : last),
      -1,
    );
    const initialVisibleCount = Math.min(
      IMAGE_FIELDS.length,
      Math.max(1, lastUsedIndex + 2),
    );
    const list = h('div', { class: 'image-slots' });
    let addButton;

    const updateAddButton = () => {
      addButton.disabled = !imageSlots.some((slot) => slot.element.hidden);
    };

    IMAGE_FIELDS.forEach((key, index) => {
      const initialUrl = offer[key] || '';
      const slot = { index: index + 1, currentUrl: initialUrl };
      const slotElement = h('div', {
        class: 'image-slot',
        hidden: index >= initialVisibleCount,
      });
      const placeholder = h(
        'div',
        { class: 'image-placeholder', hidden: !!initialUrl },
        'Choose an image file',
      );
      const preview = h('img', {
        class: 'image-preview',
        alt: 'Offer image ' + (index + 1),
        src: initialUrl || null,
        hidden: !initialUrl,
        onerror: () => {
          preview.hidden = true;
          placeholder.textContent = 'Image preview unavailable';
          placeholder.hidden = false;
        },
      });
      const urlField = h('input', {
        id: 'f-' + key,
        type: 'hidden',
        value: initialUrl,
      });
      const fileInput = h('input', {
        type: 'file',
        accept: 'image/jpeg,image/png,image/webp',
        hidden: true,
        'aria-label': 'Choose image file ' + (index + 1),
        onchange: () => {
          const file = fileInput.files?.[0];
          if (file) void uploadOfferImage(slot, file);
        },
      });
      const uploadButton = h(
        'button',
        {
          type: 'button',
          'aria-label': (initialUrl ? 'Change' : 'Choose') + ' picture ' + (index + 1),
          onclick: () => fileInput.click(),
        },
        initialUrl ? 'Change picture' : 'Choose picture',
      );
      const removeButton = h(
        'button',
        {
          type: 'button',
          class: 'danger',
          hidden: !initialUrl,
          'aria-label': 'Remove picture ' + (index + 1),
          onclick: () => {
            urlField.value = '';
            slot.currentUrl = '';
            preview.removeAttribute('src');
            preview.hidden = true;
            placeholder.textContent = 'Choose an image file';
            placeholder.hidden = false;
            uploadButton.textContent = 'Choose picture';
            uploadButton.setAttribute(
              'aria-label',
              'Choose picture ' + (index + 1),
            );
            removeButton.hidden = true;
            slotElement.hidden = true;
            updateAddButton();
          },
        },
        'Remove picture',
      );
      Object.assign(slot, {
        element: slotElement,
        urlField,
        fileInput,
        preview,
        placeholder,
        uploadButton,
        removeButton,
      });

      slotElement.append(
        preview,
        placeholder,
        urlField,
        fileInput,
        h('div', { class: 'image-actions' }, uploadButton, removeButton),
      );
      list.append(slotElement);
      imageSlots.push(slot);
    });

    addButton = h(
      'button',
      {
        type: 'button',
        onclick: () => {
          const slot = imageSlots.find((image) => image.element.hidden);
          if (!slot) return;
          slot.element.hidden = false;
          slot.urlField.value = '';
          slot.currentUrl = '';
          slot.uploadButton.textContent = 'Choose picture';
          slot.uploadButton.setAttribute(
            'aria-label',
            'Choose picture ' + slot.index,
          );
          slot.removeButton.hidden = true;
          slot.preview.removeAttribute('src');
          slot.preview.hidden = true;
          slot.placeholder.textContent = 'Choose an image file';
          slot.placeholder.hidden = false;
          slot.fileInput.click();
          updateAddButton();
        },
      },
      'Add picture',
    );
    updateAddButton();

    return h(
      'div',
      {},
      list,
      h('div', { class: 'row' }, addButton),
    );
  }

  function offerForm(offer) {
    const o = offer || { currency: 'EUR' };
    const fieldsFor = (keys) =>
      OFFER_FIELDS.filter(([key]) => keys.includes(key)).map(
        ([key, label, type, req]) => field('f-' + key, label, type, o[key], req),
      );
    const form = h(
      'form',
      {
        class: 'card',
        onsubmit: (event) => {
          event.preventDefault();
          guard(() => saveOffer(offer));
        },
      },
      h(
        'div',
        { class: 'section' },
        h('h3', {}, 'Details'),
        h(
          'div',
          { class: 'grid' },
          fieldsFor([
            'title_sr',
            'title_en',
            'category_sr',
            'category_en',
            'location_sr',
            'location_en',
          ]),
        ),
      ),
      h(
        'div',
        { class: 'section' },
        h('h3', {}, 'Dates and places'),
        h(
          'div',
          { class: 'grid' },
          fieldsFor([
            'startDate',
            'endDate',
            'applicationDeadline',
            'availablePlaces',
          ]),
        ),
      ),
      h(
        'div',
        { class: 'section' },
        h('h3', {}, 'Price'),
        h(
          'div',
          { class: 'grid' },
          fieldsFor(['priceAmount']),
          h(
            'div',
            {},
            h('label', { for: 'f-currency' }, 'Currency'),
            h(
              'select',
              { id: 'f-currency' },
              ['EUR', 'RSD'].map((c) =>
                h('option', { value: c, selected: o.currency === c }, c),
              ),
            ),
          ),
        ),
        h(
          'div',
          { class: 'check' },
          h('input', {
            id: 'f-soon',
            type: 'checkbox',
            checked: !!o.isPriceComingSoon,
          }),
          h('label', { for: 'f-soon' }, 'Price coming soon'),
        ),
      ),
      h(
        'div',
        { class: 'section' },
        h('h3', {}, 'Description'),
        h('label', { for: 'f-description_sr' }, 'Description (SR)'),
        h(
          'textarea',
          { id: 'f-description_sr', rows: 5 },
          o.description_sr || '',
        ),
        h('label', { for: 'f-description_en' }, 'Description (EN)'),
        h(
          'textarea',
          { id: 'f-description_en', rows: 5 },
          o.description_en || '',
        ),
      ),
      h(
        'div',
        { class: 'section' },
        h('h3', {}, 'Images'),
        h('p', {}, 'Up to 5 pictures. The first one is the cover.'),
        imageManager(o),
      ),
      h(
        'div',
        { class: 'row form-actions' },
        h(
          'button',
          { type: 'button', onclick: () => guard(showOffers) },
          'Cancel',
        ),
        h(
          'button',
          { id: 'offer-save', class: 'primary', type: 'submit' },
          offer ? 'Save changes' : 'Create offer',
        ),
      ),
    );
    view.replaceChildren(
      pageHead(
        offer ? offer.title_sr || 'Edit offer' : 'New offer',
        offer ? 'Offer ' + offer.id : 'Fill in the details, then save.',
        h(
          'button',
          { type: 'button', onclick: () => guard(showOffers) },
          '← All offers',
        ),
        offer ? 'Edit offer' : 'Offers',
      ),
      form,
    );
    $('f-title_sr').focus();
  }

  async function saveOffer(existing) {
    const val = (id) => $(id).value.trim();
    const body = {
      currency: $('f-currency').value,
      isPriceComingSoon: $('f-soon').checked,
    };
    for (const [key] of OFFER_FIELDS) body[key] = val('f-' + key) || null;
    for (const key of ['description_sr', 'description_en'])
      body[key] = val('f-' + key) || null;
    for (const key of IMAGE_FIELDS) body[key] = val('f-' + key) || null;
    if (body.priceAmount !== null) body.priceAmount = Number(body.priceAmount);
    if (body.availablePlaces !== null)
      body.availablePlaces = Number(body.availablePlaces);
    await request(
      existing ? 'PUT' : 'POST',
      existing ? '/offers/' + existing.id : '/offers',
      body,
    );
    say('Offer saved', 'ok');
    await showOffers();
  }

  // ---- CSV import ----

  function showImport() {
    const result = h('div', { class: 'result', 'aria-live': 'polite' });
    view.replaceChildren(
      pageHead(
        'CSV import',
        'Add or update many offers at once from a spreadsheet export.',
      ),
      h(
        'div',
        { class: 'card' },
        h(
          'div',
          { class: 'section' },
          h('h3', {}, 'File format'),
          h(
            'p',
            {},
            'A header row is required. Columns: ',
            h(
              'span',
              { class: 'mono' },
              'title_sr, title_en, priceAmount, currency, category_sr, category_en, location_sr, location_en, startDate, endDate, description_sr, description_en, imageUrl, imageUrl2–5, availablePlaces, applicationDeadline, isPriceComingSoon',
            ),
            '.',
          ),
          h(
            'p',
            {},
            'Rows matching an existing offer (same title_sr and startDate) are updated; others are inserted. Offers missing from the file are never deleted.',
          ),
        ),
        h(
          'div',
          { class: 'section' },
          h('h3', {}, 'Upload'),
          h('label', { for: 'csv-file' }, 'CSV file'),
          h('input', { id: 'csv-file', type: 'file', accept: '.csv,text/csv' }),
        ),
        h(
          'div',
          { class: 'row form-actions' },
          h(
            'button',
            {
              class: 'primary',
              type: 'button',
              onclick: () =>
                guard(async () => {
                  const file = $('csv-file').files[0];
                  if (!file) throw new Error('Choose a CSV file first');
                  const summary = await request(
                    'POST',
                    '/offers/import',
                    await file.text(),
                    true,
                  );
                  say('Import finished', 'ok');
                  result.replaceChildren(
                    h(
                      'div',
                      { class: 'row tight' },
                      badge('Inserted: ' + summary.inserted, 'success'),
                      badge('Updated: ' + summary.updated, 'success'),
                      badge(
                        'Failed: ' + summary.failed,
                        summary.failed ? 'accent' : '',
                      ),
                    ),
                    h(
                      'ul',
                      {},
                      summary.errors.map((e) => h('li', {}, e)),
                    ),
                  );
                }),
            },
            'Import',
          ),
        ),
        result,
      ),
    );
  }

  // ---- Users ----

  async function showUsers() {
    const users = await request('GET', '/users');
    const me = store.get('username');
    const admins = users.filter((u) => u.isAdmin).length;
    view.replaceChildren(
      pageHead(
        'Users',
        users.length +
          (users.length === 1 ? ' account' : ' accounts') +
          ' · ' +
          admins +
          (admins === 1 ? ' administrator' : ' administrators'),
        h(
          'button',
          { class: 'primary', type: 'button', onclick: () => userForm(null) },
          'New user',
        ),
      ),
      table(
        ['Username', 'Name', 'Email', 'Role', 'Status', ''],
        users.map((u) =>
          h(
            'tr',
            {},
            h(
              'td',
              {},
              h('span', { class: 'cell-title' }, u.username),
              u.username === me ? h('div', { class: 'cell-sub' }, 'You') : '',
            ),
            h('td', {}, [u.name, u.surname].filter(Boolean).join(' ')),
            h('td', {}, u.email),
            h('td', {}, u.isAdmin ? badge('Admin', 'accent') : badge('Member')),
            h(
              'td',
              {},
              u.isActive ? badge('Active', 'success') : badge('Inactive'),
            ),
            h(
              'td',
              { class: 'actions' },
              h(
                'button',
                {
                  type: 'button',
                  class: 'sm',
                  'aria-label': 'Edit ' + u.username,
                  onclick: () => userForm(u),
                },
                'Edit',
              ),
              u.username === me
                ? ''
                : h(
                    'button',
                    {
                      type: 'button',
                      class: 'sm danger',
                      'aria-label': 'Delete ' + u.username,
                      onclick: () => guard(() => removeUser(u)),
                    },
                    'Delete',
                  ),
            ),
          ),
        ),
        'No users yet.',
      ),
    );
  }

  async function removeUser(user) {
    if (!confirm('Delete user "' + user.username + '" and their favorites?'))
      return;
    await request('DELETE', '/users/' + encodeURIComponent(user.username));
    say('User deleted', 'ok');
    await showUsers();
  }

  function userForm(user) {
    const u = user || { isActive: true };
    const self = user && user.username === store.get('username');
    view.replaceChildren(
      pageHead(
        user ? user.username : 'New user',
        self
          ? 'This is your account. Your username, role and status cannot be changed here.'
          : user
            ? 'Update profile details, role or password.'
            : 'Create a member or administrator account.',
        h(
          'button',
          { type: 'button', onclick: () => guard(showUsers) },
          '← All users',
        ),
        user ? 'Edit user' : 'Users',
      ),
      h(
        'form',
        {
          class: 'card',
          onsubmit: (event) => {
            event.preventDefault();
            guard(() => saveUser(user));
          },
        },
        h('h3', {}, 'Account'),
        h('div', { class: 'grid' }, [
          field('u-username', 'Username', 'text', u.username, true),
          field('u-name', 'Name', 'text', u.name),
          field('u-surname', 'Surname', 'text', u.surname),
          field('u-email', 'Email', 'email', u.email, true),
          passwordField(
            'u-password',
            user ? 'New password (leave empty to keep)' : 'Password',
            !user,
          ),
        ]),
        h(
          'div',
          { class: 'check' },
          h('input', {
            id: 'u-admin',
            type: 'checkbox',
            checked: !!u.isAdmin,
            disabled: !!self,
          }),
          h('label', { for: 'u-admin' }, 'Administrator'),
        ),
        h(
          'div',
          { class: 'check' },
          h('input', {
            id: 'u-active',
            type: 'checkbox',
            checked: u.isActive !== false,
            disabled: !!self,
          }),
          h('label', { for: 'u-active' }, 'Active'),
        ),
        h(
          'div',
          { class: 'row form-actions' },
          h(
            'button',
            { type: 'button', onclick: () => guard(showUsers) },
            'Cancel',
          ),
          h(
            'button',
            { class: 'primary', type: 'submit' },
            user ? 'Save changes' : 'Create user',
          ),
        ),
      ),
    );
    $('u-username').focus();
    if (self) $('u-username').disabled = true;
  }

  async function saveUser(existing) {
    const val = (id) => $(id).value.trim();
    const body = {
      username: val('u-username'),
      name: val('u-name'),
      surname: val('u-surname'),
      email: val('u-email'),
      isAdmin: $('u-admin').checked,
      isActive: $('u-active').checked,
    };
    const password = $('u-password').value;
    if (existing) {
      if (existing.username === store.get('username')) {
        delete body.username;
        delete body.isAdmin;
        delete body.isActive;
      }
      if (password) body.newPassword = password;
      await request(
        'PATCH',
        '/users/' + encodeURIComponent(existing.username),
        body,
      );
    } else {
      body.password = password;
      await request('POST', '/users', body);
    }
    say('User saved', 'ok');
    await showUsers();
  }

  // ---- Shell ----

  const tabs = {
    offers: showOffers,
    import: async () => showImport(),
    users: showUsers,
  };

  function openTab(name) {
    say('');
    for (const button of document.querySelectorAll('#tabs button')) {
      if (button.dataset.tab === name)
        button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    }
    guard(tabs[name]);
  }

  for (const button of document.querySelectorAll('#tabs button')) {
    button.onclick = () => openTab(button.dataset.tab);
  }
  $('logout').onclick = () => {
    logout();
    say('');
  };

  function setAdminPasswordVisible(visible) {
    $('login-password').type = visible ? 'text' : 'password';
    $('toggle-admin-password').setAttribute('aria-pressed', String(visible));
    $('toggle-admin-password').setAttribute(
      'aria-label',
      visible ? 'Hide password' : 'Show password',
    );
    $('admin-password-eye').hidden = visible;
    $('admin-password-eye-off').hidden = !visible;
  }

  $('toggle-admin-password').onclick = () => {
    setAdminPasswordVisible($('login-password').type === 'password');
  };

  function enter() {
    $('login').hidden = true;
    view.hidden = false;
    $('sidebar').hidden = false;
    document.body.classList.add('signed-in');
    $('whoami').textContent = store.get('username')
      ? 'Signed in as ' + store.get('username')
      : '';
    openTab('offers');
  }

  $('login-form').onsubmit = (event) => {
    event.preventDefault();
    guard(async () => {
      const data = await request('POST', '/auth/login', {
        username: $('login-username').value.trim(),
        password: $('login-password').value,
      });
      if (!data.user.isAdmin) {
        throw new Error('This account is not an administrator');
      }
      store.set('access', data.accessToken);
      store.set('refresh', data.refreshToken);
      store.set('username', data.user.username);
      $('login-password').value = '';
      setAdminPasswordVisible(false);
      say('');
      enter();
    });
  };

  if (store.get('access')) enter();
})();
