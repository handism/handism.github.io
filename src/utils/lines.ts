/** Names with a space, and words that would look wrong when split. */
const names = [
  'VS Code',
  'GitHub Pages',
  'GitHub Actions',
  'Claude Code',
  'Google Cloud',
  'Cloud Run',
  'Cloud SQL',
  'MacBook Air',
  '水風呂',
];
/** Katakana words up to five characters; longer ones would leave uneven lines. */
const shortKatakana = '(?<![ァ-ヶー])[ァ-ヶー]{2,5}(?![ァ-ヶー])';
/** The last few words of each sentence, so that no line starts with "す。". */
const ending =
  '(?<=[ぁ-ん、。])[^ぁ-ん、。「」（）][^、。「」（）]{4,7}。|[^、。]{1,5}。';
const unbreakable = new RegExp(
  `(${[ending, ...names, shortKatakana].join('|')})`,
);

/** Body text as pieces; the pieces at odd positions must stay on one line. */
export const splitProse = (text: string) => text.split(unbreakable);

/** Short text as phrases: split after punctuation and at each "|". */
export const splitPhrases = (text: string) =>
  text.split(/\||(?<=[、。])(?=[^|])/);
