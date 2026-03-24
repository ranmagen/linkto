/* ── LinkTo Frontend ──────────────────────────────────────────────────────── */

const form      = document.getElementById('shorten-form');
const urlInput  = document.getElementById('url-input');
const btn       = document.getElementById('shorten-btn');
const errorMsg  = document.getElementById('error-msg');
const result    = document.getElementById('result');
const shortLink = document.getElementById('short-link');
const copyBtn   = document.getElementById('copy-btn');
const origUrl   = document.getElementById('original-url');

// ── Form Submit ──────────────────────────────────────────────────────────────
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const longUrl = urlInput.value.trim();

  // Reset UI state
  hideError();
  hideResult();
  setLoading(true);

  try {
    const res = await fetch('/api/shorten', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ longUrl }),
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.error || 'Something went wrong. Please try again.');
      return;
    }

    showResult(data.shortUrl, data.longUrl);
  } catch {
    showError('Network error. Is the server running?');
  } finally {
    setLoading(false);
  }
});

// ── Copy to Clipboard ────────────────────────────────────────────────────────
copyBtn.addEventListener('click', async () => {
  const url = shortLink.href;
  try {
    await navigator.clipboard.writeText(url);
    copyBtn.textContent = 'Copied!';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('copied');
    }, 2000);
  } catch {
    // Fallback for browsers without clipboard API (e.g. non-HTTPS)
    const tmp = document.createElement('textarea');
    tmp.value = url;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    document.body.removeChild(tmp);
    copyBtn.textContent = 'Copied!';
    copyBtn.classList.add('copied');
    setTimeout(() => {
      copyBtn.textContent = 'Copy';
      copyBtn.classList.remove('copied');
    }, 2000);
  }
});

// ── Helpers ──────────────────────────────────────────────────────────────────
function setLoading(loading) {
  btn.disabled = loading;
  btn.textContent = loading ? 'Shortening…' : 'Shorten';
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.hidden = false;
}

function hideError() {
  errorMsg.hidden = true;
  errorMsg.textContent = '';
}

function showResult(shortUrl, longUrl) {
  shortLink.href = shortUrl;
  shortLink.textContent = shortUrl;
  origUrl.textContent = `↳ ${longUrl}`;
  result.hidden = false;
}

function hideResult() {
  result.hidden = true;
}
