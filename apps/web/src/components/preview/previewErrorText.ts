// What the reader is told when a preview fails, by PreviewErrorCode (src/server/preview/build.ts).
export const ERROR_TEXT: Record<string, string> = {
  "gate-rejected": "Open a draft PR against next-gen-atlas to preview this branch.",
  "not-found": "No such PR, branch, or pinned commit.",
  "not-a-fork":
    "This repo can't be compared against the atlas (it's not in its fork network). Fork sky-ecosystem/next-gen-atlas and push your branch there.",
  "not-derived":
    "This branch shares no history with the atlas, so there's nothing to redline it against. Branch from the atlas's history and push again.",
  "fork-not-trusted": "This fork's owner has no contribution history with the Sky ecosystem — open a draft PR to preview it.",
  "trust-check-failed": "We couldn't check this preview's author on GitHub — try again in a few minutes.",
  "source-gone": "The source is gone (the fork may have been deleted).",
  "cap-exceeded": "This atlas is too large to preview.",
  "folder-unknown": "This server has not opened that folder. Enter its path again on the Preview page.",
  "build-failed": "This proposal could not be built into a preview.",
  "rate-limited": "Too many preview requests — try again shortly.",
  "quota-exceeded": "The daily preview limit is reached — try again tomorrow.",
  unavailable: "The access check is temporarily unavailable — try again shortly.",
  // Neutral fallbacks — dedicated screens below handle these codes, but a
  // harmless entry here keeps the generic fallback sane if that ever changes.
  "auth-required": "Sign in with GitHub to view this private preview.",
  forbidden: "You don't have access to this repository.",
  // Public name in the UI; internal short name is SAbR.
  "app-not-installed": "The Sky Atlas by Redline GitHub App isn't installed on this repository.",
};
