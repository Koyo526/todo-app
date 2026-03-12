import { describe, expect, test, vi, beforeEach } from "vitest";

const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockFrom = vi.fn();
const mockWhere = vi.fn();
const mockThen = vi.fn();
const mockValues = vi.fn();

vi.mock("@/db", () => ({
  getDb: () => ({
    select: mockSelect,
    insert: mockInsert,
  }),
}));

vi.mock("@/lib/auth/password", () => ({
  hashPassword: vi.fn((password: string) =>
    Promise.resolve(`hashed_${password}`),
  ),
}));

function setupSelectChain(result: unknown) {
  mockSelect.mockReturnValue({ from: mockFrom });
  mockFrom.mockReturnValue({ where: mockWhere });
  mockWhere.mockReturnValue({ then: mockThen });
  mockThen.mockImplementation((cb: (rows: unknown[]) => unknown) =>
    Promise.resolve(cb(result ? [result] : [])),
  );
}

function setupInsertChain() {
  mockInsert.mockReturnValue({ values: mockValues });
  mockValues.mockResolvedValue(undefined);
}

function createFormData(data: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(data)) {
    formData.set(key, value);
  }
  return formData;
}

describe("registerUser", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("should return error when validation fails", async () => {
    // Given
    const formData = createFormData({
      name: "",
      email: "invalid",
      password: "short",
    });

    // When
    const { registerUser } = await import("@/lib/auth/actions");
    const result = await registerUser(formData);

    // Then
    expect(result).toEqual({
      success: false,
      error: "入力内容に誤りがあります。",
    });
    expect(mockSelect).not.toHaveBeenCalled();
  });

  test("should return error when email already exists", async () => {
    // Given
    setupSelectChain({ id: "existing-user-id" });
    const formData = createFormData({
      name: "Test User",
      email: "existing@example.com",
      password: "password123",
    });

    // When
    const { registerUser } = await import("@/lib/auth/actions");
    const result = await registerUser(formData);

    // Then
    expect(result).toEqual({
      success: false,
      error: "このメールアドレスは既に登録されています。",
    });
    expect(mockInsert).not.toHaveBeenCalled();
  });

  test("should register user successfully with hashed password", async () => {
    // Given
    setupSelectChain(null);
    setupInsertChain();
    const formData = createFormData({
      name: "New User",
      email: "new@example.com",
      password: "password123",
    });

    // When
    const { registerUser } = await import("@/lib/auth/actions");
    const result = await registerUser(formData);

    // Then
    expect(result).toEqual({ success: true });
    expect(mockValues).toHaveBeenCalledWith({
      name: "New User",
      email: "new@example.com",
      password: "hashed_password123",
    });
  });

  test("should not store plain text password", async () => {
    // Given
    setupSelectChain(null);
    setupInsertChain();
    const plainPassword = "mySecretPass";
    const formData = createFormData({
      name: "User",
      email: "user@example.com",
      password: plainPassword,
    });

    // When
    const { registerUser } = await import("@/lib/auth/actions");
    await registerUser(formData);

    // Then
    const storedValues = mockValues.mock.calls[0][0];
    expect(storedValues.password).not.toBe(plainPassword);
    expect(storedValues.password).toBe(`hashed_${plainPassword}`);
  });
});
