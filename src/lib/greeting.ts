export function extractFirstName(profileName?: string | null): string | null {
  if (!profileName) return null;
  const trimmed = profileName.trim();
  if (!trimmed) return null;
  const [first] = trimmed.split(/\s+/);
  return first && first.length > 0 ? first : null;
}

export function getTimeOfDayGreeting(hour: number): "Good morning" | "Good afternoon" | "Good evening" {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  if (normalized < 12) return "Good morning";
  if (normalized < 18) return "Good afternoon";
  return "Good evening";
}

export function formatHomeGreeting(hour: number, profileName?: string | null): string {
  const base = getTimeOfDayGreeting(hour);
  const firstName = extractFirstName(profileName);
  return firstName ? `${base}, ${firstName}` : base;
}

export function getProfileInitial(profileName?: string | null): string | null {
  const firstName = extractFirstName(profileName);
  return firstName ? firstName.charAt(0).toUpperCase() : null;
}