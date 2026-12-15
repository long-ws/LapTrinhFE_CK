const AVATAR_TONE_COUNT = 6;

export function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000000007;
  }
  const toneIndex = Math.abs(hash) % AVATAR_TONE_COUNT;
  return `avatar-tone-${toneIndex}`;
}
