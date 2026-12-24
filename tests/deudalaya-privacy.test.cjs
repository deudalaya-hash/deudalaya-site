const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

test('privacy policy provides an email deletion request without claiming immediate deletion', () => {
  const policy = read('privacy.html');
  assert.match(policy, /id="account-deletion"/);
  assert.match(policy, /mailto:deudalaya@gmail\.com/);
  assert.match(policy, /does not immediately delete your account/);
  assert.match(policy, /Never send your password/);
});

test('sign-up and profile receive privacy links and profile has a deletion request link', () => {
  const social = read('social.js');
  assert.match(social, /getElementById\('authModal'\)\?\.querySelector\('form'\)/);
  assert.match(social, /querySelector\('#profilePanel \.profile-summary'\)/);
  assert.match(social, /request\.href = 'privacy\.html#account-deletion'/);
  assert.match(social, /policy\.href = 'privacy\.html'/);
});
