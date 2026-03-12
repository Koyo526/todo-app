import { describe, expect, test } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

describe("hashPassword", () => {
  test("should return a hashed string different from the original password", async () => {
    // Given
    const password = "secureP@ssw0rd";

    // When
    const hashed = await hashPassword(password);

    // Then
    expect(hashed).not.toBe(password);
    expect(typeof hashed).toBe("string");
    expect(hashed.length).toBeGreaterThan(0);
  });

  test("should produce different hashes for the same password due to salt", async () => {
    // Given
    const password = "secureP@ssw0rd";

    // When
    const hash1 = await hashPassword(password);
    const hash2 = await hashPassword(password);

    // Then
    expect(hash1).not.toBe(hash2);
  });

  test("should produce different hashes for different passwords", async () => {
    // Given
    const password1 = "password123!";
    const password2 = "differentPass456!";

    // When
    const hash1 = await hashPassword(password1);
    const hash2 = await hashPassword(password2);

    // Then
    expect(hash1).not.toBe(hash2);
  });
});

describe("verifyPassword", () => {
  test("should return true when password matches the hash", async () => {
    // Given
    const password = "secureP@ssw0rd";
    const hashed = await hashPassword(password);

    // When
    const result = await verifyPassword(password, hashed);

    // Then
    expect(result).toBe(true);
  });

  test("should return false when password does not match the hash", async () => {
    // Given
    const password = "secureP@ssw0rd";
    const wrongPassword = "wrongPassword!";
    const hashed = await hashPassword(password);

    // When
    const result = await verifyPassword(wrongPassword, hashed);

    // Then
    expect(result).toBe(false);
  });

  test("should return false for empty password against a valid hash", async () => {
    // Given
    const password = "secureP@ssw0rd";
    const hashed = await hashPassword(password);

    // When
    const result = await verifyPassword("", hashed);

    // Then
    expect(result).toBe(false);
  });
});
