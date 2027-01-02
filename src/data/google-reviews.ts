// The clinic's Google listing and the last rating and number of reviews checked by hand there. The site updates both by
// itself once a day (src/lib/google-rating.ts); these stay in the HTML and are shown while Google cannot be reached.
// A file of its own: the footer and the rating need these few words in the browser, not every review in reviews.ts.
export const GOOGLE_REVIEWS = {
  rating: 5.0,
  count: 58,
  /** The day Piotr checked them. */
  updated: "2027-01-02",
  url: "https://www.google.com/maps?cid=5379242466351535503",
};
