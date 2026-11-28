/**
 * Plain-language notes for the latest change, emailed by the monitor when a
 * new version goes live. Replace the list with each user-visible change.
 */
export const RELEASE_NOTES: { change: string; userImpact: string }[] = [
  {
    change: "Stopped false \"A request could not reach the server\" alerts.",
    userImpact:
      "Nothing changes for users. The monitor no longer raises an alert when a page moves on (for example straight after sign-in) or when a background visitor-statistics call is dropped; a genuine lost connection is now reported as a warning rather than critical.",
  },
];
