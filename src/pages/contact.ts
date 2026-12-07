import { qs, qsa } from '../lib/dom';

const CONTACT_PHONE = '+263772462198';
const isEmail = (value: string): boolean => /^\S+@\S+\.\S+$/.test(value);

/** Validates the enquiry form and opens a phone dial link with the enquiry summary (no backend required). */
export function initContact(): void {
  const form = qs<HTMLFormElement>('#contactForm');
  const note = qs('#formNote');
  if (!form || !note) return;

  const required = qsa<HTMLInputElement | HTMLTextAreaElement>('input[required], textarea[required]', form);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    for (const field of required) {
      const bad = !field.value.trim() || (field.type === 'email' && !isEmail(field.value));
      field.classList.toggle('is-invalid', bad);
      if (bad) valid = false;
    }
    if (!valid) {
      note.textContent = 'Please complete the highlighted fields.';
      return;
    }

    const data = new FormData(form);
    note.textContent = `Thank you, ${String(data.get('name'))}. Call us on +263 77 246 2198 and we will take it from there.`;
    location.href = `tel:${CONTACT_PHONE}`;
    form.reset();
  });

  for (const field of required) field.addEventListener('input', () => field.classList.remove('is-invalid'));
}
