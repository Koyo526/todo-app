import { describe, expect, test } from "vitest";
import { registerSchema, loginSchema } from "@/lib/auth/validation";

describe("registerSchema", () => {
  test("should accept valid registration data", () => {
    // Given
    const validData = {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    };

    // When
    const result = registerSchema.safeParse(validData);

    // Then
    expect(result.success).toBe(true);
  });

  describe("name validation", () => {
    test("should reject empty name", () => {
      // Given
      const data = {
        name: "",
        email: "test@example.com",
        password: "password123",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(false);
    });

    test("should accept single character name", () => {
      // Given
      const data = {
        name: "A",
        email: "test@example.com",
        password: "password123",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(true);
    });
  });

  describe("email validation", () => {
    test("should reject invalid email format", () => {
      // Given
      const data = {
        name: "Test User",
        email: "not-an-email",
        password: "password123",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(false);
    });

    test("should reject empty email", () => {
      // Given
      const data = {
        name: "Test User",
        email: "",
        password: "password123",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(false);
    });

    test("should accept valid email with subdomain", () => {
      // Given
      const data = {
        name: "Test User",
        email: "user@mail.example.com",
        password: "password123",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(true);
    });
  });

  describe("password validation", () => {
    test("should reject password shorter than 8 characters", () => {
      // Given
      const data = {
        name: "Test User",
        email: "test@example.com",
        password: "short",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(false);
    });

    test("should reject password with exactly 7 characters", () => {
      // Given
      const data = {
        name: "Test User",
        email: "test@example.com",
        password: "1234567",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(false);
    });

    test("should accept password with exactly 8 characters", () => {
      // Given
      const data = {
        name: "Test User",
        email: "test@example.com",
        password: "12345678",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(true);
    });

    test("should reject empty password", () => {
      // Given
      const data = {
        name: "Test User",
        email: "test@example.com",
        password: "",
      };

      // When
      const result = registerSchema.safeParse(data);

      // Then
      expect(result.success).toBe(false);
    });
  });

  test("should reject when required fields are missing", () => {
    // Given
    const data = {};

    // When
    const result = registerSchema.safeParse(data);

    // Then
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  test("should accept valid login data", () => {
    // Given
    const validData = {
      email: "test@example.com",
      password: "password123",
    };

    // When
    const result = loginSchema.safeParse(validData);

    // Then
    expect(result.success).toBe(true);
  });

  test("should reject invalid email format", () => {
    // Given
    const data = {
      email: "invalid-email",
      password: "password123",
    };

    // When
    const result = loginSchema.safeParse(data);

    // Then
    expect(result.success).toBe(false);
  });

  test("should reject empty email", () => {
    // Given
    const data = {
      email: "",
      password: "password123",
    };

    // When
    const result = loginSchema.safeParse(data);

    // Then
    expect(result.success).toBe(false);
  });

  test("should reject empty password", () => {
    // Given
    const data = {
      email: "test@example.com",
      password: "",
    };

    // When
    const result = loginSchema.safeParse(data);

    // Then
    expect(result.success).toBe(false);
  });

  test("should reject when required fields are missing", () => {
    // Given
    const data = {};

    // When
    const result = loginSchema.safeParse(data);

    // Then
    expect(result.success).toBe(false);
  });
});
