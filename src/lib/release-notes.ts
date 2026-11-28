/**
 * Plain-language notes for the latest change, emailed by the monitor when a
 * new version goes live. Replace the list with each user-visible change.
 */
export const RELEASE_NOTES: { change: string; userImpact: string }[] = [
  {
    change: "Fixed repeat email warnings caused by old failed emails and repeated monitoring checks.",
    userImpact:
      "Old failures are excluded after three days, and a previously emailed warning stays suppressed throughout its promised notification window, even after hundreds of checks; genuine new failures still produce alerts.",
  },
];
