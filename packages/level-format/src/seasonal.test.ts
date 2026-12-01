import { describe, expect, it } from "vitest";
import {
  christmas,
  halloween,
  isSeasonalEventAvailable,
  isSeasonalEventPublished,
} from "./seasonal";

describe("seasonal event dates", () => {
  it("publishes the Advent calendar at local midnight on December 1", () => {
    const beforeMidnight = new Date(2026, 10, 30, 23, 59, 59);
    const afterMidnight = new Date(2026, 11, 1, 0, 0, 1);

    expect(isSeasonalEventPublished(christmas, beforeMidnight)).toBe(false);
    expect(isSeasonalEventPublished(christmas, afterMidnight)).toBe(true);
    expect(isSeasonalEventAvailable(christmas, beforeMidnight)).toBe(false);
    expect(isSeasonalEventAvailable(christmas, afterMidnight)).toBe(true);
  });

  it("keeps the winter event available across the year boundary", () => {
    expect(isSeasonalEventAvailable(christmas, new Date(2027, 0, 5))).toBe(
      true,
    );
    expect(isSeasonalEventAvailable(christmas, new Date(2027, 2, 20))).toBe(
      true,
    );
    expect(isSeasonalEventAvailable(christmas, new Date(2027, 2, 21))).toBe(
      false,
    );
  });

  it("keeps Halloween publication and availability independent", () => {
    expect(isSeasonalEventPublished(halloween, new Date(2026, 9, 13))).toBe(
      true,
    );
    expect(isSeasonalEventAvailable(halloween, new Date(2026, 9, 12))).toBe(
      false,
    );
    expect(isSeasonalEventAvailable(halloween, new Date(2026, 9, 13))).toBe(
      true,
    );
    expect(isSeasonalEventAvailable(halloween, new Date(2026, 10, 4))).toBe(
      false,
    );
  });
});
