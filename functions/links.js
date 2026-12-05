// EduNova private links. Only the SHA-256 of each link code is kept here, so the code itself stays secret
// even if this repository is public. A link stops working after "until" (Riyadh time).
// Make a new one with:  python3 tools/new_link.py <days>
export const LINKS = [
  { hash: "2a2160443985ddf67e941600eee9f2307dd1f43216faf3cb04295c45efa8b3b5", until: "2026-12-05T18:26:00+03:00", note: "first link — expired early on request (was 30 days)" },
  { hash: "9b677a63522f25f4856051d42c53566043f8da52234907a786ff257af2615b93", until: "2027-12-05T23:59:59+03:00", note: "long-lived link (1 year)" },
  { hash: "aaa2f041c9d3125f880080149808521548e2cc58b4b5bdcf3e32d0044c175819", until: "2026-12-08T23:59:59+03:00", note: "short link (3 days)" },
];
