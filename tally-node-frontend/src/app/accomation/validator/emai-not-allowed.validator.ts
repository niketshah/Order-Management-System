import { AbstractControl, ValidationErrors } from '@angular/forms';

export function emailNotAllowed(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  // Match any email-like substring in the input
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,}\b/i;
  return emailRegex.test(value) ? { emailNotAllowed: true } : null;
}
