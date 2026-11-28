# Pillar HR Work-Ready Programme 1.0 Quiz

This package creates a shareable 20-question assessment using Google Apps Script and Google Sheets.

## What it does
- Collects each participant's full name.
- Presents 20 multiple-choice questions, progressing from foundational to more challenging.
- Marks each question automatically (5 marks each; total 100%).
- Displays the participant's score and whether they reached 85%.
- Records submissions in a Google Sheet.
- Maintains a leaderboard ordered by percentage, with earlier submission breaking a tie.
- Marks only the top two participants who achieve at least 85% as `WINNER`. Additional participants who reach 85% are marked `Qualified – reserve`.

## Set it up (Google account required)
1. On a computer or phone browser, sign in to the Google account that Pillar HR will use to own the results.
2. Visit https://script.google.com and choose **New project**.
3. Rename the project, for example: `Pillar HR Work-Ready Quiz`.
4. Open the default `Code.gs`, remove its contents, and paste the contents of the supplied `Code.gs` file.
5. Click **+** beside Files, choose **HTML**, name it exactly `Index`, and paste the contents of `Index.html`.
6. Save the project.
7. In the function selector, choose `setup` and click **Run**. Approve Google's permissions. The function creates the results spreadsheet.
8. To get the spreadsheet link, choose `getAdminResults` and click **Run**. In Apps Script, open **Execution log** to copy the returned Google Sheets URL. Keep this link for Pillar HR administrators.
9. Click **Deploy → New deployment**. Select the gear beside type and choose **Web app**.
10. Set **Execute as** to **Me**. Set **Who has access** to **Anyone** (or the broadest option your Google account permits). Click **Deploy** and authorize if asked.
11. Copy the Web app URL ending in `/exec`. This is the link to share with participants.

## Viewing results
Open the Google Sheets URL created in step 7. The **Responses** tab records each submission. The **Leaderboard** tab ranks participants from highest percentage to lowest and identifies the top two qualifying winners.

## Important administration notes
- Keep the Google Sheet private to authorised Pillar HR administrators. Only share the `/exec` quiz link with participants.
- Do not share the Apps Script editor link with participants.
- The quiz allows a participant to submit more than once. If repeat attempts are not allowed, tell participants to submit only once; a stricter identity/one-attempt control would require collecting and verifying an email address or another unique identifier.
- The current ranking uses score percentage, then earliest submission time as the tie-breaker. This makes the maximum number of winners two.
- The quiz is based on the supplied Work-Ready Programme schedule and speaker topic outline. The assessment uses practical application of those themes.
- The 85% rule means a participant must score at least 17/20. The top two among those participants are marked winners.
