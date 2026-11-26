# Requirements Analysis Questions: Weekly Summary Screen

Initial description: "Add a weekly summary screen to DailyBell showing completed tasks per day. This list has to show all the recent week in the top and by tapping we need to see the summary of the tasks per day."

Context from the code scan: a "task" in DailyBell is an activity in the daily timetable. The same timetable repeats every day, and an activity counts as "completed" only because the clock has passed its end time today. The app keeps no record of past days, so the summary needs a source for past days' data.

## Q1. [Product owner] Where should past days' completed tasks come from?

Today the app forgets each day once it ends. This decides whether the weekly summary shows real history or a calculated view.

A. Start saving a daily history: each time the app is open on a day, record that day's activities and which of them finished. Days from before the feature shipped, or days the app was never opened, show "No data". (Recommended: past days show what really happened, and it fits the app's on-device design.)
B. Work each day out from the current timetable: every past day shows all of today's activities as completed, and today shows its live progress. Simple, but every past day looks the same, and edits to the timetable change every past day too.
C. Add an explicit "Mark as done" action on each activity and save completions with their date and time. Only activities the user marked count as completed.
X. Other (please specify)

[Answer]: A

## Q2. [Product owner] What does "the recent week" mean?

This sets which 7 days appear at the top of the screen.

A. The last 7 days, ending today (rolling).
B. The current calendar week, Monday to Sunday.
C. The current calendar week, Sunday to Saturday.
X. Other (please specify)

[Answer]: A

## Q3. [Designer] How should the week and a day's summary be laid out?

You described the week shown at the top, with a tap opening the summary for that day.

A. One screen: a row of 7 day tiles across the top, each showing the date and a "done / total" count. Tapping a tile shows that day's summary underneath, and today is selected when the screen opens.
B. Two screens: a list of the 7 days, each with its "done / total" count. Tapping a day opens a separate day-summary screen.
C. One screen with a row of 7 day tiles at the top and, underneath, an expandable section per day. Tapping a tile scrolls to that day and expands it.
X. Other (please specify)

[Answer]: A

## Q4. [Designer] How does the user open the weekly summary, and what does a day's summary show?

The Home screen header already has buttons for Settings and Timetable.

A. A new header button on Home opens the summary. A day's summary shows "N of M done", a progress bar, and the list of that day's activities with their times, each marked done or not done.
B. Same as A, plus the total time completed that day (for example "5 h 30 min of 9 h").
C. Tapping the "completed / total" count on Home's timeline opens it (no new header button). The day's summary is the same as A.
X. Other (please specify)

[Answer]: A

## Q5. [Product owner] With a saved daily history (your answer to Q1), what makes an activity "done" for a day?

Follow-up to Q1. Today "done" only means the clock has passed the activity's end time. Once a day is over, that rule marks every activity done, so a saved history would show nearly every past day as fully done.

A. Keep the clock rule: an activity is done once its end time has passed that day. The history saves that day's timetable, so later timetable edits don't change past days. Past days the app was used will usually show everything done.
B. Done only if its end time passed while the app was in use that day: the app saves the last time it was open each day, and activities ending after that show not done.
C. Done when the user tapped "Got it" on that activity's bell (start or end bell) that day. Activities whose bell wasn't acknowledged show not done.
X. Other (please specify)

[Answer]: A
