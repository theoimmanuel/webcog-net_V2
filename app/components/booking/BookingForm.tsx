"use client";

/**
 * BookingForm — step 4 of the shared Booking_Task (Req 10.2, 10.4).
 *
 * Collects passenger contact data: full name, email address, and Indonesian
 * mobile phone number. Card-payment details are intentionally absent — payment
 * simulation in this research prototype is handled through the order-summary
 * confirmation step (prototype step 5 → 6), not via real card entry.
 *
 * All three fields are required; the form validates on submit using client-side
 * logic so it can show a message for EACH affected field plus a summary, retain
 * every entered value on failure, and leave the task not done (Req 10.4,
 * Property 26). Only when every field is valid does it call `onSubmit` to
 * advance to the order-summary step.
 */

import { useState } from "react";

/**
 * Passenger data collected in this step.
 * Passengers count is always 1 in this study context.
 */
export interface BookingFormValues {
  fullName: string;
  email: string;
  phone: string;
}

export interface BookingFormProps {
  /** Called with the validated values when every required field is valid. */
  onSubmit: (values: BookingFormValues) => void;
  /** Optional back navigation to the seat-selection step. */
  onBack?: () => void;
}

/** Per-field error messages, keyed by field. Absent key means that field is valid. */
type FieldErrors = Partial<Record<keyof BookingFormValues, string>>;

const EMPTY_VALUES: BookingFormValues = {
  fullName: "",
  email: "",
  phone: "",
};

/** Field metadata driving rendering and keeping label/input/error wired together. */
interface FieldDef {
  name: keyof BookingFormValues;
  label: string;
  type: "text" | "email" | "tel";
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel";
  placeholder?: string;
}

const FIELDS: readonly FieldDef[] = [
  {
    name: "fullName",
    label: "Nama Lengkap",
    type: "text",
    autoComplete: "name",
    placeholder: "Contoh: Budi Santoso",
  },
  {
    name: "email",
    label: "Alamat Email",
    type: "email",
    autoComplete: "email",
    inputMode: "email",
    placeholder: "Contoh: budi@email.com",
  },
  {
    name: "phone",
    label: "Nomor HP",
    type: "tel",
    autoComplete: "tel",
    inputMode: "tel",
    placeholder: "Contoh: 08123456789",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/**
 * Indonesian mobile number: starts with "08" or "+62", 10–13 total digits.
 * Allows optional spaces/dashes for readability (stripped before validation).
 */
const PHONE_RE = /^(\+62|08)\d{8,11}$/;

/**
 * Validate all fields, returning a message for each invalid field. An empty
 * returned object means the whole form is valid. Validation never mutates the
 * supplied values, so callers can safely retain them on failure (Req 10.4).
 */
export function validateBookingForm(values: BookingFormValues): FieldErrors {
  const errors: FieldErrors = {};

  if (values.fullName.trim() === "") {
    errors.fullName = "Masukkan nama lengkap penumpang.";
  }

  if (values.email.trim() === "") {
    errors.email = "Masukkan alamat email.";
  } else if (!EMAIL_RE.test(values.email.trim())) {
    errors.email = "Masukkan alamat email yang valid.";
  }

  const phone = values.phone.replace(/[\s\-]/g, "");
  if (phone === "") {
    errors.phone = "Masukkan nomor HP.";
  } else if (!PHONE_RE.test(phone)) {
    errors.phone =
      "Masukkan nomor HP yang valid (08xxx atau +62xxx, 10–13 digit).";
  }

  return errors;
}

export default function BookingForm({ onSubmit, onBack }: BookingFormProps) {
  const [values, setValues] = useState<BookingFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function handleChange(name: keyof BookingFormValues, value: string): void {
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (submitted) {
        setErrors(validateBookingForm(next));
      }
      return next;
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validateBookingForm(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    onSubmit(values);
  }

  const errorEntries = Object.entries(errors) as [keyof BookingFormValues, string][];
  const hasErrors = errorEntries.length > 0;
  const labelFor = (name: keyof BookingFormValues): string =>
    FIELDS.find((f) => f.name === name)?.label ?? name;

  return (
    <section aria-labelledby="booking-form-heading" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id="booking-form-heading" className="text-xl font-semibold">
          Data Penumpang
        </h2>
        <p className="text-sm text-neutral-400">
          Isi data kontak penumpang. Semua field wajib diisi.
        </p>
      </div>

      {hasErrors && (
        <div
          role="alert"
          data-testid="form-error-summary"
          className="rounded-md border border-red-500/60 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <p className="font-medium">Harap perbaiki hal berikut:</p>
          <ul className="mt-1 list-inside list-disc">
            {errorEntries.map(([name, message]) => (
              <li key={name}>
                {labelFor(name)}: {message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
        {FIELDS.map((field) => {
          const error = errors[field.name];
          const errorId = `${field.name}-error`;
          return (
            <div key={field.name} className="flex flex-col gap-1">
              <label
                htmlFor={field.name}
                className="text-sm font-medium text-neutral-200"
              >
                {field.label}
              </label>
              <input
                id={field.name}
                name={field.name}
                type={field.type}
                inputMode={field.inputMode}
                autoComplete={field.autoComplete}
                placeholder={field.placeholder}
                value={values[field.name]}
                onChange={(e) => handleChange(field.name, e.target.value)}
                aria-required="true"
                aria-invalid={error ? "true" : undefined}
                aria-describedby={error ? errorId : undefined}
                className={`rounded-md border bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 ${
                  error ? "border-red-500" : "border-neutral-700"
                }`}
              />
              {error && (
                <p id={errorId} role="alert" className="text-sm text-red-300">
                  {error}
                </p>
              )}
            </div>
          );
        })}

        <div className="mt-2 flex flex-wrap gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center rounded-md border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-neutral-200 transition hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400"
            >
              ← Kembali
            </button>
          )}
          <button
            type="submit"
            className="inline-flex items-center rounded-md bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            Lanjutkan ke Ringkasan →
          </button>
        </div>
      </form>
    </section>
  );
}
