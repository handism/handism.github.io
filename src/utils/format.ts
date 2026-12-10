/** "4件" — shared by the build-time markup and the filter script. */
export const formatProjectCount = (count: number) => `${count}件`;
/** "01" — two-digit numbers for counts and list positions. */
export const formatIndex = (n: number) => String(n).padStart(2, '0');
