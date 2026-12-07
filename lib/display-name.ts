// Stored names can be empty or a placeholder such as "None" (seen in real data),
// so fall back to the email's local part, then a neutral label.
const placeholderNames = new Set(["none", "null", "undefined", "n/a"]);

export function displayFirstName(
  name: string | null | undefined,
  email: string | null | undefined,
): string {
  const trimmed = name?.trim() ?? "";
  if (trimmed && !placeholderNames.has(trimmed.toLowerCase())) {
    return trimmed.split(/\s+/)[0];
  }
  const fromEmail = email?.split("@")[0]?.trim();
  return fromEmail || "Account";
}
