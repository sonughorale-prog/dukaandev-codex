import { describe, expect, it } from "vitest";
import { amountToPaise, balanceOf } from "./balance.js";

describe("Khata balances", () => {
  it("adds credit and subtracts payments in integer paise", () => {
    expect(balanceOf([{ entryType: "credit", amountPaise: 12550 }, { entryType: "repayment", amountPaise: 2550 }])).toBe(10000);
  });
  it("rejects malformed or excessive decimal precision", () => {
    expect(amountToPaise("12.345")).toBeNull();
    expect(amountToPaise("12.5")).toBe(1250);
    expect(amountToPaise("1e3")).toBeNull();
  });
});
