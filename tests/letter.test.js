import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { LIMITS, emptyLetter, validateLetter } from '../shared/letter.js';

const validInput = {
  recipient: '  Crisha  ',
  eyebrow: 'a little something',
  headline: '',
  kicker: 'My dearest Crisha,',
  date: '',
  paragraphs: ['  Hello there.  ', '', 'Second one.'],
  closing: 'Always yours,',
  signature: 'me',
  ps: 'P.S. ♡',
  envelope: { to: '', from: 'me', note: '' },
};

describe('validateLetter', () => {
  test('normalizes text, drops empty paragraphs, fills default headline and envelope', () => {
    const result = validateLetter(validInput);
    assert.equal(result.ok, true);
    assert.deepEqual(result.errors, []);
    assert.equal(result.value.recipient, 'Crisha');
    assert.equal(result.value.headline, 'My beloved Crisha');
    assert.deepEqual(result.value.paragraphs, ['Hello there.', 'Second one.']);
    assert.equal(result.value.envelope.to, 'Crisha');
    assert.equal(result.value.envelope.from, 'me');
    assert.equal(result.value.envelope.note, 'tap to open');
  });

  test('keeps an explicit headline and envelope note', () => {
    const result = validateLetter({
      ...validInput,
      headline: 'For my Crisha',
      envelope: { to: 'Crisha ♡', from: 'me', note: 'open me' },
    });
    assert.equal(result.ok, true);
    assert.equal(result.value.headline, 'For my Crisha');
    assert.equal(result.value.envelope.to, 'Crisha ♡');
    assert.equal(result.value.envelope.note, 'open me');
  });

  test('rejects non-objects', () => {
    for (const bad of [null, undefined, 'hello', 42, []]) {
      const result = validateLetter(bad);
      assert.equal(result.ok, false);
      assert.equal(result.value, null);
      assert.ok(result.errors.length > 0);
    }
  });

  test('requires recipient, kicker, and at least one paragraph', () => {
    const result = validateLetter({ recipient: ' ', kicker: '', paragraphs: ['  ', ''] });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => /Recipient/.test(e)));
    assert.ok(result.errors.some((e) => /opening/i.test(e)));
    assert.ok(result.errors.some((e) => /at least one paragraph/i.test(e)));
  });

  test('enforces length limits', () => {
    const longRecipient = validateLetter({ ...validInput, recipient: 'a'.repeat(LIMITS.recipient + 1) });
    assert.equal(longRecipient.ok, false);
    assert.ok(longRecipient.errors.some((e) => /Recipient/.test(e)));

    const longParagraph = validateLetter({ ...validInput, paragraphs: ['a'.repeat(LIMITS.paragraph + 1)] });
    assert.equal(longParagraph.ok, false);
    assert.ok(longParagraph.errors.some((e) => /Paragraph 1/.test(e)));

    const longPs = validateLetter({ ...validInput, ps: 'a'.repeat(LIMITS.ps + 1) });
    assert.equal(longPs.ok, false);
    assert.ok(longPs.errors.some((e) => /P\.S\./.test(e)));
  });

  test('rejects wrong types', () => {
    const result = validateLetter({
      ...validInput,
      recipient: 123,
      paragraphs: 'not a list',
      envelope: 'nope',
    });
    assert.equal(result.ok, false);
    assert.ok(result.errors.some((e) => /Recipient/.test(e)));
    assert.ok(result.errors.some((e) => /list of paragraphs/.test(e)));
    assert.ok(result.errors.some((e) => /Envelope/.test(e)));
  });

  test('normalizes CRLF newlines', () => {
    const result = validateLetter({ ...validInput, paragraphs: ['line one\r\nline two'] });
    assert.equal(result.ok, true);
    assert.equal(result.value.paragraphs[0], 'line one\nline two');
  });

  test('emptyLetter has the shape the studio expects', () => {
    const blank = emptyLetter();
    assert.equal(blank.recipient, '');
    assert.deepEqual(blank.paragraphs, ['']);
    assert.deepEqual(blank.envelope, { to: '', from: '', note: '' });
  });
});
