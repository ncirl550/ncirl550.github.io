// Simple JavaScript features for the Black Vinyl student project.
document.addEventListener('DOMContentLoaded', function () {
  // Filter products as the visitor types or selects a genre.
  const search = document.getElementById('search');
  const genre = document.getElementById('genre');
  const records = document.querySelectorAll('#record-grid .record');
  function filterRecords() {
    if (!search || !genre) return;
    const text = search.value.trim().toLowerCase();
    let shown = 0;
    records.forEach(function (card) {
      const match = card.dataset.title.includes(text) && (genre.value === 'all' || card.dataset.genre === genre.value);
      card.hidden = !match;
      if (match) shown++;
    });
    document.getElementById('results').textContent = 'Showing ' + shown + ' record(s).';
    document.getElementById('no-results').hidden = shown !== 0;
  }
  if (search) search.addEventListener('input', filterRecords);
  if (genre) genre.addEventListener('change', filterRecords);

  // Favourites saved in this browser (works on Home and Store).
  let favourites = [];
  try { favourites = JSON.parse(localStorage.getItem('vinyl-favourites') || '[]'); if (!Array.isArray(favourites)) favourites = []; } catch (error) { favourites = []; }
  function updateFavourites() {
    document.querySelectorAll('.favourite').forEach(function (button) {
      const saved = favourites.includes(button.dataset.id);
      button.textContent = saved ? '♥ Saved' : '♡ Favourite';
      button.setAttribute('aria-pressed', String(saved));
    });
    const count = document.getElementById('favourites-count');
    if (count) count.textContent = favourites.length + ' favourite(s) saved in this browser.';
  }
  document.querySelectorAll('.favourite').forEach(function (button) {
    button.addEventListener('click', function () {
      const id = button.dataset.id;
      favourites = favourites.includes(id) ? favourites.filter(function (item) { return item !== id; }) : favourites.concat(id);
      try { localStorage.setItem('vinyl-favourites', JSON.stringify(favourites)); } catch (error) { /* Storage may be disabled. */ }
      updateFavourites();
    });
  });
  updateFavourites();

  // Change the details section based on the selected record or URL hash.
  const itemSelect = document.getElementById('item-select');
  if (itemSelect) {
    function showItem() {
      const id = location.hash.substring(1);
      const chosen = document.getElementById(id) ? id : 'rock';
      document.querySelectorAll('.item-detail').forEach(function (item) { item.hidden = item.id !== chosen; });
      itemSelect.value = chosen;
    }
    itemSelect.addEventListener('change', function () { location.hash = itemSelect.value; showItem(); });
    window.addEventListener('hashchange', showItem);
    showItem();
  }

  // HTML5 constraints plus custom, field-specific JavaScript feedback.
  const form = document.getElementById('contact-form');
  if (form) {
    const fields = ['name', 'email', 'topic', 'message'];
    function validateField(id) {
      const input = document.getElementById(id);
      const value = input.value.trim();
      let error = '';
      if (!value) error = 'Please enter your ' + (id === 'topic' ? 'enquiry type' : id) + '.';
      else if (id === 'name' && value.length < 2) error = 'Name must be at least 2 characters.';
      else if (id === 'email' && !input.validity.valid) error = 'Enter a valid email address, such as name@example.com.';
      else if (id === 'message' && value.length < 10) error = 'Message must be at least 10 characters.';
      document.getElementById(id + '-error').textContent = error;
      input.classList.toggle('is-invalid', Boolean(error));
      input.setAttribute('aria-invalid', String(Boolean(error)));
      return !error;
    }
    fields.forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () { validateField(id); });
      document.getElementById(id).addEventListener('change', function () { validateField(id); });
    });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      let valid = true;
      fields.forEach(function (id) { if (!validateField(id)) valid = false; });
      const status = document.getElementById('form-status');
      if (!valid) { status.textContent = 'Please correct the highlighted fields.'; document.querySelector('.is-invalid').focus(); return; }
      status.textContent = 'Thank you! Your demo enquiry passed validation. No message was sent.';
      form.reset();
      fields.forEach(function (id) { document.getElementById(id).setAttribute('aria-invalid', 'false'); });
    });
  }
});
