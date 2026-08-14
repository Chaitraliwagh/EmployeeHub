// Deterministically derives an accent color for an initials avatar
// from a person's name, so the same employee always gets the same color.
const PALETTE = [
  { bg: '#eaefff', fg: '#3454d1' }, // brand blue
  { bg: '#fdf1de', fg: '#c98423' }, // amber
  { bg: '#e9f8ee', fg: '#1f9d55' }, // green
  { bg: '#fdeaea', fg: '#d1414a' }, // red
  { bg: '#f1ebfd', fg: '#7c4fd1' }, // violet
  { bg: '#e6f7f7', fg: '#0f9aa3' }, // teal
  { bg: '#fdeef7', fg: '#c94f96' }, // pink
  { bg: '#eef3e2', fg: '#5f8a2c' }, // olive
];

export function getInitials(firstName = '', lastName = '') {
  const a = firstName?.trim()?.[0] ?? '';
  const b = lastName?.trim()?.[0] ?? '';
  const initials = `${a}${b}`.toUpperCase();
  return initials || '?';
}

export function getAvatarColor(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % PALETTE.length;
  return PALETTE[index];
}
