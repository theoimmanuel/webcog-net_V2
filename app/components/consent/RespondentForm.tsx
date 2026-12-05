"use client";

/**
 * RespondentForm — collects participant demographic data after consent and
 * before calibration.
 *
 * Four required fields:
 *   1. Usia (age)              — integer 15–80
 *   2. Asal Daerah (region)    — free text
 *   3. Pekerjaan (occupation)  — free text
 *   4. Rata-rata Penggunaan Gadget per Hari — select from GADGET_USAGE_OPTIONS
 *
 * All fields are validated on submit; partial entries are retained on failure
 * so the participant only needs to correct the invalid fields. Submitting a
 * valid form calls `onSubmit(data)` exactly once.
 *
 * Styled with the same dark Tailwind theme as ConsentScreen.
 */

import { useState } from "react";
import {
  GADGET_USAGE_OPTIONS,
  type GadgetUsageCategory,
  type RespondentData,
} from "@/lib/harness/respondent";

export interface RespondentFormProps {
  /**
   * Called with the validated demographic data when the form is submitted
   * successfully.
   */
  onSubmit: (data: RespondentData) => void;
}

interface FormState {
  age: string;
  region: string;
  occupation: string;
  gadgetUsage: GadgetUsageCategory | "";
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const EMPTY: FormState = {
  age: "",
  region: "",
  occupation: "",
  gadgetUsage: "",
};

function validate(values: FormState): FieldErrors {
  const errors: FieldErrors = {};

  const ageNum = parseInt(values.age, 10);
  if (values.age.trim() === "") {
    errors.age = "Masukkan usia Anda.";
  } else if (!Number.isInteger(ageNum) || ageNum < 15 || ageNum > 80) {
    errors.age = "Usia harus berupa angka antara 15 dan 80 tahun.";
  }

  if (values.region.trim() === "") {
    errors.region = "Masukkan asal daerah Anda.";
  }

  if (values.occupation.trim() === "") {
    errors.occupation = "Masukkan pekerjaan Anda.";
  }

  if (values.gadgetUsage === "") {
    errors.gadgetUsage = "Pilih rata-rata penggunaan gadget per hari.";
  }

  return errors;
}

export default function RespondentForm({ onSubmit }: RespondentFormProps) {
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function handleChange(field: keyof FormState, value: string): void {
    setValues((prev) => {
      const next = { ...prev, [field]: value };
      if (submitted) setErrors(validate(next));
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    onSubmit({
      age: parseInt(values.age, 10),
      region: values.region.trim(),
      occupation: values.occupation.trim(),
      gadgetUsage: values.gadgetUsage as GadgetUsageCategory,
    });
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-8 px-6 py-16">
      <section
        aria-labelledby="respondent-heading"
        className="flex flex-col gap-8 rounded-xl border border-neutral-800 bg-neutral-950/60 p-8 shadow-lg"
      >
        <header className="flex flex-col gap-3">
          <p className="text-sm font-medium uppercase tracking-widest text-neutral-400">
            Profil Responden
          </p>
          <h1 id="respondent-heading" className="text-3xl font-semibold sm:text-4xl">
            Data Diri Responden
          </h1>
          <p className="text-neutral-300">
            Informasi ini digunakan untuk keperluan analisis demografis studi.
            Semua data bersifat anonim dan hanya disimpan di perangkat ini.
          </p>
        </header>

        {hasErrors && submitted && (
          <div
            role="alert"
            className="rounded-md border border-red-500/60 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            <p className="font-medium">Harap lengkapi semua field berikut:</p>
            <ul className="mt-1 list-inside list-disc">
              {Object.entries(errors).map(([field, msg]) => (
                <li key={field}>{msg as string}</li>
              ))}
            </ul>
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Usia */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="resp-age"
              className="text-sm font-medium text-neutral-200"
            >
              Usia
            </label>
            <input
              id="resp-age"
              type="number"
              inputMode="numeric"
              min={15}
              max={80}
              value={values.age}
              onChange={(e) => handleChange("age", e.target.value)}
              placeholder="Contoh: 22"
              aria-required="true"
              aria-invalid={errors.age ? "true" : undefined}
              className={`w-32 rounded-md border bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 ${
                errors.age ? "border-red-500" : "border-neutral-700"
              }`}
            />
            {errors.age && (
              <p role="alert" className="text-sm text-red-300">
                {errors.age}
              </p>
            )}
          </div>

          {/* Asal Daerah */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="resp-region"
              className="text-sm font-medium text-neutral-200"
            >
              Asal Daerah
            </label>
            <input
              id="resp-region"
              type="text"
              value={values.region}
              onChange={(e) => handleChange("region", e.target.value)}
              placeholder="Contoh: Jawa Barat"
              aria-required="true"
              aria-invalid={errors.region ? "true" : undefined}
              className={`rounded-md border bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 ${
                errors.region ? "border-red-500" : "border-neutral-700"
              }`}
            />
            {errors.region && (
              <p role="alert" className="text-sm text-red-300">
                {errors.region}
              </p>
            )}
          </div>

          {/* Pekerjaan */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="resp-occupation"
              className="text-sm font-medium text-neutral-200"
            >
              Pekerjaan
            </label>
            <input
              id="resp-occupation"
              type="text"
              value={values.occupation}
              onChange={(e) => handleChange("occupation", e.target.value)}
              placeholder="Contoh: Mahasiswa"
              aria-required="true"
              aria-invalid={errors.occupation ? "true" : undefined}
              className={`rounded-md border bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 ${
                errors.occupation ? "border-red-500" : "border-neutral-700"
              }`}
            />
            {errors.occupation && (
              <p role="alert" className="text-sm text-red-300">
                {errors.occupation}
              </p>
            )}
          </div>

          {/* Rata-rata Penggunaan Gadget */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="resp-gadget"
              className="text-sm font-medium text-neutral-200"
            >
              Rata-rata Penggunaan Gadget per Hari
            </label>
            <select
              id="resp-gadget"
              value={values.gadgetUsage}
              onChange={(e) =>
                handleChange("gadgetUsage", e.target.value)
              }
              aria-required="true"
              aria-invalid={errors.gadgetUsage ? "true" : undefined}
              className={`rounded-md border bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 ${
                errors.gadgetUsage ? "border-red-500" : "border-neutral-700"
              }`}
            >
              <option value="" disabled>
                — Pilih durasi —
              </option>
              {GADGET_USAGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.gadgetUsage && (
              <p role="alert" className="text-sm text-red-300">
                {errors.gadgetUsage}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex w-fit items-center justify-center rounded-md bg-neutral-100 px-5 py-3 text-sm font-semibold text-neutral-900 transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-100 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950"
          >
            Lanjutkan ke Kalibrasi →
          </button>
        </form>
      </section>
    </main>
  );
}
