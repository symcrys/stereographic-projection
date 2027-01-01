# Security

Only the latest version is supported.

## Reporting a vulnerability

Please do **not** open a public issue. Open a private report under
**Security → Report a vulnerability**
([how this works](https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing-information-about-vulnerabilities/privately-reporting-a-security-vulnerability)).
Helpful are the affected version, browser and device, and the steps that show the problem.

## What the app assumes

- A static web page: no server code, no account, no data sent anywhere. The web host receives the
  usual request data.
- In the browser are stored the state of the app (`stereographic-projection-state`), the language and
  the colour theme (`stereographic-projection-language`, `-theme`), the progress of the quiz and the
  chosen view of unreviewed questions (`stereographic-projection-quiz-v1`, `-draft`), the running quiz
  until the tab is closed (`-quiz-run`), the progress of the experiments (`stereographic-projection-experiments`), and the files for offline use.
- Nothing is loaded from third parties: no fonts, scripts or analytics.
- Values from the address and from storage are untrusted: they are checked before use and put into the
  page as text.
