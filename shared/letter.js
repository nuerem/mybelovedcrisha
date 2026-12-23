/**
 * Shared letter schema + validation, used by both the Express API
 * and the React studio editor.
 */

export const LIMITS = {
  recipient: 60,
  eyebrow: 120,
  headline: 90,
  kicker: 140,
  date: 60,
  paragraph: 2500,
  paragraphs: 40,
  totalParagraphs: 15000,
  closing: 80,
  signature: 80,
  ps: 500,
  envelopeField: 90,
};

const LABELS = {
  recipient: "Recipient's name",
  eyebrow: 'The tiny label above the title',
  headline: 'Headline',
  kicker: 'Letter opening',
  date: 'Date line',
  paragraphs: 'Letter paragraphs',
  closing: 'Sign-off',
  signature: 'Signature',
  ps: 'P.S.',
  envelope: 'Envelope details',
};

export function emptyLetter() {
  return {
    recipient: '',
    eyebrow: '',
    headline: '',
    kicker: '',
    date: '',
    paragraphs: [''],
    closing: '',
    signature: '',
    ps: '',
    envelope: { to: '', from: '', note: '' },
  };
}

/**
 * Validate and normalize arbitrary input into a clean letter object.
 * @param {unknown} input
 * @returns {{ ok: boolean, errors: string[], value: object | null }}
 */
export function validateLetter(input) {
  const errors = [];
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, errors: ['Letter data must be an object.'], value: null };
  }

  const readText = (key, max, { required = false } = {}) => {
    const raw = input[key];
    if (raw !== undefined && raw !== null && typeof raw !== 'string') {
      errors.push(`${LABELS[key] || key} must be text.`);
      return '';
    }
    const value = typeof raw === 'string' ? raw.replace(/\r\n/g, '\n').trim() : '';
    if (required && !value) errors.push(`${LABELS[key] || key} is required.`);
    if (value.length > max) errors.push(`${LABELS[key] || key} must be ${max} characters or fewer.`);
    return value;
  };

  const recipient = readText('recipient', LIMITS.recipient, { required: true });
  const eyebrow = readText('eyebrow', LIMITS.eyebrow);
  const headlineRaw = readText('headline', LIMITS.headline);
  const kicker = readText('kicker', LIMITS.kicker, { required: true });
  const date = readText('date', LIMITS.date);
  const closing = readText('closing', LIMITS.closing);
  const signature = readText('signature', LIMITS.signature);
  const ps = readText('ps', LIMITS.ps);

  let paragraphs = [];
  if (!Array.isArray(input.paragraphs)) {
    errors.push('Letter paragraphs must be a list of paragraphs.');
  } else {
    const cleaned = input.paragraphs.map((p) => {
      if (typeof p !== 'string') {
        errors.push('Each paragraph must be text.');
        return '';
      }
      return p.replace(/\r\n/g, '\n').trim();
    });
    paragraphs = cleaned.filter(Boolean);
    if (paragraphs.length === 0) errors.push('Write at least one paragraph for the letter.');
    if (paragraphs.length > LIMITS.paragraphs) errors.push(`Please keep it to ${LIMITS.paragraphs} paragraphs or fewer.`);
    for (const [i, p] of paragraphs.entries()) {
      if (p.length > LIMITS.paragraph) {
        errors.push(`Paragraph ${i + 1} must be ${LIMITS.paragraph} characters or fewer.`);
      }
    }
    const total = paragraphs.reduce((sum, p) => sum + p.length, 0);
    if (total > LIMITS.totalParagraphs) {
      errors.push(`The letter is a little too long (${LIMITS.totalParagraphs} characters max in total).`);
    }
  }

  let envelope = { to: '', from: '', note: '' };
  if (input.envelope !== undefined && input.envelope !== null) {
    if (typeof input.envelope !== 'object' || Array.isArray(input.envelope)) {
      errors.push('Envelope details must be an object.');
    } else {
      const field = (key) => {
        const raw = input.envelope[key];
        if (raw !== undefined && raw !== null && typeof raw !== 'string') {
          errors.push(`Envelope ${key} must be text.`);
          return '';
        }
        const value = typeof raw === 'string' ? raw.trim() : '';
        if (value.length > LIMITS.envelopeField) {
          errors.push(`Envelope ${key} must be ${LIMITS.envelopeField} characters or fewer.`);
        }
        return value;
      };
      envelope = { to: field('to'), from: field('from'), note: field('note') };
    }
  }

  if (errors.length > 0) return { ok: false, errors, value: null };

  const headline = headlineRaw || `My beloved ${recipient}`;
  const value = {
    recipient,
    eyebrow,
    headline,
    kicker,
    date,
    paragraphs,
    closing,
    signature,
    ps,
    envelope: {
      to: envelope.to || recipient,
      from: envelope.from,
      note: envelope.note || 'tap to open',
    },
  };

  return { ok: true, errors: [], value };
}
