/**
 * Unit tests for the BookingFlow pure-function logic.
 *
 * These functions are extracted from the in-page script in scenario-a.html so
 * they can be exercised by Vitest without a browser. Each function takes an
 * explicit `state` argument instead of reading from a global, making them
 * pure and deterministic.
 *
 * Requirements: 1.3 (validate before advancing), 7.3 (8-char alphanumeric code)
 */

import { describe, it, expect } from "vitest";

// ── Types ────────────────────────────────────────────────────────────────────

interface PassengerState {
  name: string;
  email: string;
  phone: string;
}

interface FlightOption {
  id: string;
  time?: string;
  airline?: string;
  duration?: string;
  price?: number;
}

interface BookingState {
  currentStep: number;
  selectedFlight: FlightOption | null;
  selectedSeat: string | null;
  passenger: PassengerState;
  bookingCode: string;
}

// ── Constants ────────────────────────────────────────────────────────────────

const BOOKING_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// ── Pure Functions (extracted from scenario-a.html script) ───────────────────

/**
 * Returns the initial (default) booking state — the value every field should
 * have after a full reset.
 */
function initialState(): BookingState {
  return {
    currentStep: 1,
    selectedFlight: null,
    selectedSeat: null,
    passenger: { name: "", email: "", phone: "" },
    bookingCode: "",
  };
}

/**
 * Validates the minimum conditions required to leave `step`.
 * Returns true if the step is satisfactorily completed.
 *
 * Mirrors the `validate(step)` function in scenario-a.html, but accepts
 * `state` explicitly so tests do not depend on global `bookingState`.
 */
function validate(step: number, state: BookingState): boolean {
  if (step === 1) return true;
  if (step === 2) return state.selectedFlight !== null;
  if (step === 3) return state.selectedSeat !== null;
  if (step === 4) {
    const p = state.passenger;
    return (
      p.name.trim() !== "" &&
      p.email.trim() !== "" &&
      p.phone.trim() !== ""
    );
  }
  if (step === 5) return true;
  return true;
}

/**
 * Generates an 8-character alphanumeric booking code using BOOKING_CODE_CHARS.
 * Mirrors `generateBookingCode()` in scenario-a.html.
 */
function generateBookingCode(): string {
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += BOOKING_CODE_CHARS[Math.floor(Math.random() * BOOKING_CODE_CHARS.length)];
  }
  return result;
}

/**
 * Returns a fresh initial state, representing the effect of `resetFlow()`.
 * Mirrors the state-reset portion of `resetFlow()` in scenario-a.html
 * (DOM mutations are excluded — those belong to integration / smoke tests).
 */
function resetState(_current: BookingState): BookingState {
  return initialState();
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe("validate()", () => {
  describe("Step 1 — Cari Penerbangan", () => {
    it("always returns true regardless of state", () => {
      expect(validate(1, initialState())).toBe(true);
    });
  });

  describe("Step 2 — Pilih Penerbangan", () => {
    it("returns false when no flight is selected", () => {
      const state: BookingState = { ...initialState(), selectedFlight: null };
      expect(validate(2, state)).toBe(false);
    });

    it("returns true when a flight is selected", () => {
      const state: BookingState = {
        ...initialState(),
        selectedFlight: { id: "GA001" },
      };
      expect(validate(2, state)).toBe(true);
    });

    it("returns true for any non-null flight object", () => {
      const flight: FlightOption = {
        id: "QG002",
        time: "09:35 → 11:25",
        airline: "Citilink",
        duration: "1h 50m",
        price: 749000,
      };
      expect(validate(2, { ...initialState(), selectedFlight: flight })).toBe(true);
    });
  });

  describe("Step 3 — Pilih Kursi", () => {
    it("returns false when no seat is selected", () => {
      const state: BookingState = { ...initialState(), selectedSeat: null };
      expect(validate(3, state)).toBe(false);
    });

    it("returns true when a seat is selected", () => {
      const state: BookingState = { ...initialState(), selectedSeat: "2B" };
      expect(validate(3, state)).toBe(true);
    });

    it("returns true for any non-null seat string", () => {
      for (const seat of ["1A", "1F", "3C", "4F"]) {
        expect(validate(3, { ...initialState(), selectedSeat: seat })).toBe(true);
      }
    });
  });

  describe("Step 4 — Data Penumpang", () => {
    it("returns false when name is empty", () => {
      const state: BookingState = {
        ...initialState(),
        passenger: { name: "", email: "a@b.com", phone: "08123" },
      };
      expect(validate(4, state)).toBe(false);
    });

    it("returns false when name is only whitespace", () => {
      const state: BookingState = {
        ...initialState(),
        passenger: { name: "   ", email: "a@b.com", phone: "08123" },
      };
      expect(validate(4, state)).toBe(false);
    });

    it("returns false when email is empty", () => {
      const state: BookingState = {
        ...initialState(),
        passenger: { name: "Budi", email: "", phone: "08123" },
      };
      expect(validate(4, state)).toBe(false);
    });

    it("returns false when phone is empty", () => {
      const state: BookingState = {
        ...initialState(),
        passenger: { name: "Budi", email: "budi@email.com", phone: "" },
      };
      expect(validate(4, state)).toBe(false);
    });

    it("returns true when all three fields are filled", () => {
      const state: BookingState = {
        ...initialState(),
        passenger: {
          name: "Budi Santoso",
          email: "budi@email.com",
          phone: "08123456789",
        },
      };
      expect(validate(4, state)).toBe(true);
    });

    it("returns false when all three fields are empty", () => {
      const state: BookingState = {
        ...initialState(),
        passenger: { name: "", email: "", phone: "" },
      };
      expect(validate(4, state)).toBe(false);
    });
  });

  describe("Step 5 — Ringkasan & Bayar", () => {
    it("always returns true", () => {
      expect(validate(5, initialState())).toBe(true);
    });
  });
});

describe("generateBookingCode()", () => {
  const validChars = new Set(BOOKING_CODE_CHARS.split(""));

  it("returns a string of exactly 8 characters", () => {
    expect(generateBookingCode()).toHaveLength(8);
  });

  it("contains only characters from BOOKING_CODE_CHARS", () => {
    const code = generateBookingCode();
    for (const ch of code) {
      expect(validChars.has(ch)).toBe(true);
    }
  });

  it("called 100 times always produces 8-character codes from the valid alphabet", () => {
    for (let i = 0; i < 100; i++) {
      const code = generateBookingCode();
      expect(code).toHaveLength(8);
      for (const ch of code) {
        expect(validChars.has(ch)).toBe(true);
      }
    }
  });

  it("does not include ambiguous characters (0, O, 1, I)", () => {
    // Run enough times to exercise the full character set statistically.
    const ambiguous = new Set(["0", "O", "1", "I"]);
    for (let i = 0; i < 500; i++) {
      const code = generateBookingCode();
      for (const ch of code) {
        expect(ambiguous.has(ch)).toBe(false);
      }
    }
  });

  it("produces codes that are not all identical (randomness check)", () => {
    const codes = new Set(Array.from({ length: 20 }, () => generateBookingCode()));
    // With 32^8 ≈ 1 trillion possibilities, the chance of any collision in 20
    // draws is negligible. More than 1 unique value confirms non-trivial randomness.
    expect(codes.size).toBeGreaterThan(1);
  });
});

describe("resetState()", () => {
  it("resets currentStep to 1", () => {
    const filled: BookingState = {
      currentStep: 5,
      selectedFlight: { id: "GA001" },
      selectedSeat: "2B",
      passenger: { name: "Budi", email: "budi@email.com", phone: "08123456789" },
      bookingCode: "ABC12345",
    };
    expect(resetState(filled).currentStep).toBe(1);
  });

  it("clears selectedFlight to null", () => {
    const filled: BookingState = {
      ...initialState(),
      selectedFlight: { id: "QG002" },
    };
    expect(resetState(filled).selectedFlight).toBeNull();
  });

  it("clears selectedSeat to null", () => {
    const filled: BookingState = { ...initialState(), selectedSeat: "3D" };
    expect(resetState(filled).selectedSeat).toBeNull();
  });

  it("resets all passenger fields to empty strings", () => {
    const filled: BookingState = {
      ...initialState(),
      passenger: { name: "Budi", email: "budi@email.com", phone: "08123" },
    };
    const result = resetState(filled);
    expect(result.passenger.name).toBe("");
    expect(result.passenger.email).toBe("");
    expect(result.passenger.phone).toBe("");
  });

  it("clears bookingCode to empty string", () => {
    const filled: BookingState = { ...initialState(), bookingCode: "XYZ98765" };
    expect(resetState(filled).bookingCode).toBe("");
  });

  it("matches the full initialState() shape exactly after a step-5 reset", () => {
    const atStep5: BookingState = {
      currentStep: 5,
      selectedFlight: { id: "ID003", time: "13:20 → 15:15", airline: "Batik Air", duration: "1h 55m", price: 905000 },
      selectedSeat: "4F",
      passenger: { name: "Sari", email: "sari@test.com", phone: "0812000000" },
      bookingCode: "",
    };
    expect(resetState(atStep5)).toEqual(initialState());
  });
});
