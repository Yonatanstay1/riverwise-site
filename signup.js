'use strict';
// Optional lesson-update sign-up and unsubscribe. Delivery: the visitor's own email app (mailto), no third-party service.
// The cheat sheet itself is open to everyone; nothing here gates it.
(function () {
  const INBOX = 'yonatanzlit@stayinnovation.com';
  const base = document.querySelector('meta[name="rw-base"]')?.content || '';
  const SITE = 'https://sopavo.com/';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const clean = s => String(s).replace(/[<>&"]/g, '');

  // Builds the ready-made email and opens the visitor's email app. QA can replace window.__openMail.
  function mailto(subject, lines) {
    return `mailto:${INBOX}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  }
  const open = url => (window.__openMail || (u => { window.location.href = u; }))(url);

  function wire(form, handler) {
    const status = form.querySelector('.signup-status');
    const show = (message, isError) => { status.textContent = message; status.hidden = false; status.classList.toggle('error', !!isError); };
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (form.company && form.company.value) return; // honeypot
      const email = form.email.value.trim();
      if (!EMAIL_RE.test(email)) { show('Please enter a valid email address.', true); form.email.focus(); return; }
      const problem = handler.validate ? handler.validate(form) : '';
      if (problem) { show(problem, true); return; }
      const url = handler.mail(form, email);
      open(url);
      form.classList.add('done');
      form.innerHTML = handler.done(email, url);
    });
  }

  const fallback = url => `<p class="signup-fallback">Email app didn’t open? <a class="mailto-link" href="${url.replace(/"/g, '&quot;')}">Open the email again</a>, or write to <a href="mailto:${INBOX}">${INBOX}</a>.</p>`;

  document.querySelectorAll('form[data-signup]').forEach(form => wire(form, {
    validate: f => !f.adult.checked ? 'Please confirm you are 18 or over.'
      : !f.consent.checked ? 'Please tick the box to confirm you want lesson emails.' : '',
    mail: (f, email) => mailto('Sopavo lesson updates: sign me up', [
      'Please add me to Sopavo lesson updates.', '',
      `Email: ${email}`,
      'I confirm I am 18 or over.',
      `I agree: ${f.consent.closest('label').textContent.replace(/\s+/g, ' ').trim()}`,
      `Signed up on: ${SITE}${location.pathname.replace(/^\//, '')} (${f.dataset.signup})`, '',
      `To stop at any time, reply "stop" or visit ${SITE}unsubscribe.html`
    ]),
    done: (email, url) => `<div class="signup-done"><strong>One last step: press send.</strong><p>Your email app should now show a ready-made sign-up email to us. Send it and we’ll add ${clean(email)} to lesson updates. To stop later, reply “stop” to any email or use our <a href="${base}unsubscribe.html">unsubscribe page</a>.</p>${fallback(url)}</div>`
  }));

  document.querySelectorAll('form[data-unsubscribe]').forEach(form => wire(form, {
    mail: (f, email) => mailto('Sopavo UNSUBSCRIBE', [`Please remove ${email} from Sopavo lesson updates.`]),
    done: (email, url) => `<div class="signup-done"><strong>Press send to finish.</strong><p>Your email app should now show the unsubscribe request. Once you send it, we’ll remove ${clean(email)} from lesson updates within two working days. You won’t need to do anything else.</p>${fallback(url)}</div>`
  }));
})();
