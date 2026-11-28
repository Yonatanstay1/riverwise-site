'use strict';
// Optional lesson-update sign-up and unsubscribe. Delivery: FormSubmit (no server) to the Sopavo inbox.
// The cheat sheet itself is open to everyone; nothing here gates it.
// The first ever submission makes FormSubmit email the inbox an "Activate" link.
(function () {
  const INBOX = 'yonatanzlit@stayinnovation.com';
  const base = document.querySelector('meta[name="rw-base"]')?.content || '';
  const SITE = 'https://sopavo.com/';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  async function send(payload) {
    const res = await fetch(`https://formsubmit.co/ajax/${INBOX}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.assign({ _template: 'table', _captcha: 'false' }, payload))
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === 'false' || data.success === false) throw new Error(data.message || res.status);
  }

  function wire(form, handler) {
    const status = form.querySelector('.signup-status');
    const show = (message, isError) => { status.textContent = message; status.hidden = false; status.classList.toggle('error', !!isError); };
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (form.company && form.company.value) return; // honeypot
      const email = form.email.value.trim();
      if (!EMAIL_RE.test(email)) { show('Please enter a valid email address.', true); form.email.focus(); return; }
      const problem = handler.validate ? handler.validate(form) : '';
      if (problem) { show(problem, true); return; }
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true; button.dataset.label = button.innerHTML; button.textContent = 'Sending…';
      try {
        await send(handler.payload(form, email));
        form.classList.add('done');
        form.innerHTML = handler.done(email);
      } catch (err) {
        button.disabled = false; button.innerHTML = button.dataset.label;
        show(`That didn’t go through. Please try again, or email ${INBOX}.`, true);
      }
    });
  }

  document.querySelectorAll('form[data-signup]').forEach(form => wire(form, {
    validate: f => !f.adult.checked ? 'Please confirm you are 18 or over.'
      : !f.consent.checked ? 'Please tick the box to confirm you want lesson emails.' : '',
    payload: (f, email) => ({
      _subject: `Sopavo lesson updates sign-up: ${email}`,
      _autoresponse: `Thanks for signing up for Sopavo lesson updates. We'll email you when a new lesson goes up, at most twice a month. Educational content only. To stop at any time, reply "stop" to this or any email, or visit ${SITE}unsubscribe.html`,
      list: 'lesson-updates', email, confirmed_18_plus: 'yes', email_consent: 'yes',
      consent_text: f.consent.closest('label').textContent.replace(/\s+/g, ' ').trim(),
      source: f.dataset.signup, page: location.pathname, signed_up_at: new Date().toISOString()
    }),
    done: () => `<div class="signup-done"><strong>You’re signed up. Thank you.</strong><p>We’ll email you when new lessons are added. To stop, reply “stop” to any email or use our <a href="${base}unsubscribe.html">unsubscribe page</a>.</p></div>`
  }));

  document.querySelectorAll('form[data-unsubscribe]').forEach(form => wire(form, {
    payload: (f, email) => ({
      _subject: `Sopavo UNSUBSCRIBE: ${email}`, request: 'unsubscribe', list: 'lesson-updates', email,
      requested_at: new Date().toISOString()
    }),
    done: email => `<div class="signup-done"><strong>Request received.</strong><p>We’ll remove ${email.replace(/[<>&"]/g, '')} from lesson updates within two working days. You won’t need to do anything else.</p></div>`
  }));
})();
