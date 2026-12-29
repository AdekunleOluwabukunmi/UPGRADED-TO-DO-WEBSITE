const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username.trim());
}

export function isValidUuid(id: string): boolean {
  return UUID_REGEX.test(id);
}

export function validatePassword(password: string): string | null {
  if (!password) return "Password is required.";
  if (password.length < 8) return "Password must be at least 8 characters.";
  return null;
}

export function validateName(value: string, label: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length > 50) return `${label} must be 50 characters or fewer.`;
  return null;
}

export function validateListName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "List name cannot be empty.";
  if (trimmed.length > 100) return "List name must be 100 characters or fewer.";
  return null;
}

export function validateItemText(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return "Task text cannot be empty.";
  if (trimmed.length > 500) return "Task text must be 500 characters or fewer.";
  return null;
}
