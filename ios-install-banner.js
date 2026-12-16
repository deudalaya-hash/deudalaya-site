(function () {
  'use strict';

  var mount = document.getElementById('iosInstallBannerRoot');
  if (!mount || !/iPhone|iPod/i.test(navigator.userAgent || '')) return;

  var isStandalone = navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  if (isStandalone) return;

  var dismissedKey = 'deudalaya-ios-install-banner-dismissed-v1';
  try {
    if (window.localStorage.getItem(dismissedKey) === 'true') return;
  } catch (error) {
    // The banner can still be dismissed for this page when storage is unavailable.
  }

  mount.innerHTML = [
    '<aside class="ios-install-banner" aria-label="Install Deudalaya on iPhone">',
    '  <div class="ios-install-banner__top">',
    '    <span class="ios-install-banner__mark" aria-hidden="true">＋</span>',
    '    <div class="ios-install-banner__heading"><strong>Install Deudalaya on iPhone</strong><span>Keep it on your Home Screen</span></div>',
    '    <button class="ios-install-banner__close" type="button" aria-label="Dismiss install instructions">×</button>',
    '  </div>',
    '  <button class="ios-install-banner__toggle" type="button" aria-expanded="false" aria-controls="iosInstallSteps">View the 2 steps</button>',
    '  <ol class="ios-install-banner__steps" id="iosInstallSteps" hidden>',
    '    <li>Open the website in Safari on your iPhone and tap <strong>Share</strong>.</li>',
    '    <li>Select <strong>“Add to Home Screen”</strong> and tap <strong>“Add”</strong>.</li>',
    '  </ol>',
    '</aside>'
  ].join('');
  mount.hidden = false;

  var toggle = mount.querySelector('.ios-install-banner__toggle');
  var steps = mount.querySelector('.ios-install-banner__steps');
  var close = mount.querySelector('.ios-install-banner__close');

  toggle.addEventListener('click', function () {
    var expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    steps.hidden = expanded;
  });

  close.addEventListener('click', function () {
    mount.hidden = true;
    try {
      window.localStorage.setItem(dismissedKey, 'true');
    } catch (error) {
      // Keep the dismissal for the current page if persistent storage is blocked.
    }
  });
})();
