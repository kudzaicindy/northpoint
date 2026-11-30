import { qs, qsa } from '../lib/dom';

const CONTACT_EMAIL = 'info@northpointconsultants.co.za';
const isEmail = (value: string): boolean => /^\S+@\S+\.\S+$/.test(value);

/** Validates the enquiry form and opens the visitor's mail client (no backend required). */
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
    const subject = encodeURIComponent(`Project enquiry: ${String(data.get('type'))}`);
    const body = encodeURIComponent(
      `Name: ${String(data.get('name'))}\nEmail: ${String(data.get('email'))}\n\n${String(data.get('msg'))}`,
    );
    location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    note.textContent = 'Thank you. Your email app should open with your enquiry.';
    form.reset();
  });

  for (const field of required) field.addEventListener('input', () => field.classList.remove('is-invalid'));
}
