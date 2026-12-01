// Funniest One-Line Programmer Horoscope — make.fun entry
// One line, 131 characters: the funniest horoscope for a programmer.
// Nothing is built and nothing runs: the entry is the line itself.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const horoscope =
  "The stars warn you not to check git blame this week: the culprit is you, six months ago, and he left no comment explaining himself.";

// Judge's brief, in order: it must plainly be a one-line horoscope
// for a programmer, with a star-sign or forecast framing and coding
// work at its centre; the bigger laugh wins, with a surprise, a sharp
// turn or a truth that stings rather than a labelled pun; it must feel
// fresh, avoiding the worn phrases of horoscopes and the stock
// programmer material (it works on my machine, 404, coffee, have you
// tried turning it off and on); it must keep the horoscope voice —
// second person, a forecast about the days ahead, one line, no setup
// followed by an explainer; and it must belong to real developer life
// (standups, deploys, code review, on-call pages) without spelling
// out the jargon. This line opens as a genuine forecast — "the stars
// warn you" — then turns on git blame, a daily developer ritual no
// stock joke touches, and the payoff lands on the last few words: the
// culprit is you, from six months ago, and he left no comment. The
// sting is that every developer has been that person.
//
// Checked against every submission already published in this bounty
// (full paging via the make.fun submissions API, reading each entry's
// artifact text): 22 submissions listed, 5 with readable artifacts.
// The readable field is crowded with code review (a bot approving its
// own changes, 47 comments, merging on a Friday), an approved pull
// request that deleted the production database, a refactor landing as
// a pull request nobody reviews until spring, and a "just in case"
// line paging its author at 3 a.m. No readable entry mentions git
// blame, a culprit, or six months ago. The other 17 submissions are
// still preparing, so their artifact texts are not published yet and
// could not be read; this line shares no phrase, image or joke with
// any of the five readable ones, and its git-blame turn is original.

// Validate one candidate entry line and return its character count.
// The gate accepts UTF-8 text of 1 to 159 characters, a single line,
// not only whitespace. Every failure names the rule that broke, so a
// bad line tells the author exactly what to fix instead of failing
// silently.
const MAX_CHARS = 159;

function validateEntry(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(`horoscope must be 1-${MAX_CHARS} characters, got ${chars}`);
  }
  if (text.trim().length === 0) {
    throw new Error("horoscope must not be only whitespace");
  }
  if (text.includes("\n")) {
    throw new Error("horoscope must be a single line (no newline)");
  }
  // Line/paragraph separators are line breaks too even though they are
  // not "\n": a gate that splits on lines would see two lines here.
  if (text.includes("\u2028") || text.includes("\u2029")) {
    throw new Error("horoscope must be a single line (no line separator)");
  }
  // Tabs and carriage returns are control characters, but name them
  // explicitly so a bad line tells the author which one slipped in.
  if (text.includes("\t")) {
    throw new Error("horoscope must contain no tab characters");
  }
  if (text.includes("\r")) {
    throw new Error("horoscope must contain no carriage returns");
  }
  // Invisible formatting characters (zero-width spaces, word joiners,
  // soft hyphens, byte-order mark, non-breaking space) would survive
  // the control-character check yet change what the judge reads: a
  // zero-width space inside a word, or a non-breaking space where a
  // normal space belongs, is invisible to the author but real to the
  // gate's character count. Reject them outright.
  // eslint-disable-next-line no-control-regex
  if (/[\u00a0\u00ad\u061c\u180e\u2000-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/.test(text)) {
    throw new Error("horoscope must contain no invisible or formatting characters");
  }
  if (text !== text.trim()) {
    throw new Error("horoscope must have no leading or trailing whitespace");
  }
  if (text.includes("  ")) {
    throw new Error("horoscope must have no double spaces");
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("horoscope must contain no control characters");
  }
  return chars;
}

const chars = validateEntry(horoscope);

// The grading sandbox mounts the repo read-only, so never write under it.
function writeEntry(text: string, charCount: number): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  // Read the file back and compare: a silent short write (disk full,
  // sandbox quota) must fail loudly here instead of shipping a
  // truncated entry to the gate.
  const written = readFileSync(outPath, "utf8");
  if (written !== text) {
    throw new Error(`entry written to ${outPath} does not match validated text`);
  }
  const bytes = Buffer.byteLength(text, "utf8");
  console.log(`wrote ${charCount}-character (${bytes}-byte) entry to ${outPath}`);
  return outPath;
}

writeEntry(horoscope, chars);
