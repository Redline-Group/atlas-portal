import type { EnvGroup } from "./types.ts";

export const feedbackTriage: EnvGroup = {
  title: "Feedback triage (atlas worker tail: sync:feedback-triage)",
  note: "Classifies new feedback rows, groups duplicates and opens one GitHub issue per group. Off under ATLAS_WORKER_NO_FETCH=1, in PR environments and without OPENROUTER_API_KEY. Without the App variables reports are still classified, and no issue is opened.",
  vars: [
    { name: "FEEDBACK_TRIAGE_MODEL", doc: "OpenRouter model that classifies each report. Empty turns the pass off.", default: "google/gemini-3.8-flash" },
    { name: "FEEDBACK_TRIAGE_PER_RUN", doc: "Reports classified per worker run. 0 turns the pass off.", default: "20" },
    { name: "FEEDBACK_TRIAGE_MONTHLY_USD", doc: "Spend cap per UTC month, from the cost OpenRouter reports.", default: "1" },
    { name: "FEEDBACK_TRIAGE_RESERVE_USD", doc: "What a request is assumed to cost before it reports one, and what a timed-out request is charged.", default: "0.01" },
    { name: "FEEDBACK_GITHUB_REPO", doc: "owner/name the issues are opened in.", default: "Redline-Group/atlas-portal" },
    {
      name: "FEEDBACK_GITHUB_APP_ID",
      doc: "The redline-atlas-updater App (Issues: read & write), the same one as the ATLAS_BOT_APP_ID repository secret. claude.yml allow-lists it, so issue bodies never carry a live mention.",
      default: "",
    },
    { name: "FEEDBACK_GITHUB_APP_PRIVATE_KEY", doc: "PEM key of the same App. Literal \\n escapes and a base64-encoded PEM are accepted.", default: "" },
  ],
};
