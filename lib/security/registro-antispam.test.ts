import assert from 'node:assert/strict';
import {
  canonicalizeRegistroEmail,
  isBlockedEmailDomain,
  isLikelyHumanName,
} from './registro-antispam.ts';

assert.equal(isLikelyHumanName('María López'), true);
assert.equal(isLikelyHumanName('Ana'), true);
assert.equal(isLikelyHumanName('LzqHnUbfjPVqghKB'), false);
assert.equal(isLikelyHumanName('waXjfidSJYixaTyDMgOzz'), false);
assert.equal(isLikelyHumanName('User123'), false);

assert.equal(isBlockedEmailDomain('foo@tmomail.net'), true);
assert.equal(isBlockedEmailDomain('foo@vtext.com'), true);
assert.equal(isBlockedEmailDomain('foo@gmail.com'), false);

assert.equal(
  canonicalizeRegistroEmail('a.b.c+promo@gmail.com'),
  'abc@gmail.com',
);
assert.equal(
  canonicalizeRegistroEmail('A.B.C@googlemail.com'),
  'abc@gmail.com',
);

console.log('registro-antispam.test.ts: ok');
