import type { TourStep } from "@/hooks/useTour";

/** Only tour progress is stored under these keys. Never credentials. */
export const LOGIN_TOUR_KEY = "nie-attendance:tour:login:v1";
export const DASHBOARD_TOUR_KEY = "nie-attendance:tour:dashboard:v1";

export const LOGIN_TOUR_STEPS: TourStep[] = [
  {
    target: '[data-tour="usn"]',
    title: "Start with your USN",
    body: "Your 10-character University Seat Number tells Contineo which student record to open. Type it as it appears on your college ID.",
  },
  {
    target: '[data-tour="dob"]',
    title: "Add your date of birth",
    body: "Contineo checks your date of birth at sign-in. It is sent only with this request and never saved in browser storage.",
  },
  {
    target: '[data-tour="last4"]',
    title: "Enter the last four digits",
    body: "This is the last part of the sign-in check on Contineo. The field stays hidden while you type. Tap the eye icon to check it.",
  },
  {
    target: '[data-tour="id-type"]',
    title: "Pick your verification type",
    body: "Choose the same verification type registered in Contineo: father, mother or guardian mobile last four digits.",
  },
  {
    target: '[data-tour="submit"]',
    title: "Open your attendance",
    body: "Submit when the details are ready. The first request can take up to a minute if the server is asleep, so a clear status will keep you informed.",
  },
  {
    target: '[data-tour="privacy"]',
    title: "Private by design",
    body: "Your details are used only to fetch attendance. They are not saved in browser storage, and the session clears when you reload or close the page.",
  },
];

export const DASHBOARD_TOUR_STEPS: TourStep[] = [
  {
    target: '[data-tour="hero"]',
    title: "Your attendance at a glance",
    body: "This header shows your USN, overall percentage, classes attended and conducted, and your current target.",
  },
  {
    target: '[data-tour="overall"]',
    title: "Your overall standing",
    body: "The ring shows your combined attendance across all subjects. Green means you are at or above target. Red means you are below it.",
  },
  {
    target: '[data-tour="bunk-stats"]',
    title: "Safe bunks and classes needed",
    body: "Safe bunks are classes you can still miss and stay on target. Classes needed are the classes you must attend without a break to reach it.",
  },
  {
    target: '[data-tour="target"]',
    title: "Switch your target",
    body: "Choose 85% or 75%. Every card, safe bunk count and recommendation updates at once, with no new server request.",
  },
  {
    target: '[data-tour="subjects"]',
    title: "Open any subject",
    body: "Each card shows subject attendance, status and its own safe bunk count. Tap View breakdown to see classes missed and how the numbers are worked out.",
  },
  {
    target: '[data-tour="refresh"]',
    title: "Refresh or log out",
    body: "Refresh fetches the latest attendance from Contineo. Log out clears your session from this tab. You can replay this tour anytime from the help button.",
  },
];
