/**
 * The people behind GeNIE. Edit names, links and introductions here;
 * the landing page and the profile pages both read from this list.
 */
export interface Creator {
  /** Used in the address: /creators/<slug> */
  slug: string;
  firstName: string;
  lastName: string;
  github: string;
  linkedin: string;
  /** A short introduction in the creator's own words. Without one, a placeholder is shown. */
  intro?: string;
}

export const CREATORS: Creator[] = [
  {
    slug: "aditi-singh",
    firstName: "Aditi",
    lastName: "Singh",
    github: "https://github.com/iamaditisingh04-png",
    linkedin: "https://www.linkedin.com/in/aditi-singh-31231a327",
    intro: "No fluff, way too chill.",
  },
  {
    slug: "shrihan-reddy",
    firstName: "Shrihan",
    lastName: "Reddy",
    github: "https://github.com/ShrihandoesGIT",
    linkedin: "https://in.linkedin.com/in/shrihan-reddy-336427329",
    intro:
      "Yes, I know she got four words and I got a paragraph, that's pretty much the dynamic. Probably overcomplicating something simple as we speak. First-year CS student running on curiosity, mild impatience, and the firm belief that if something takes more than three clicks, it deserves to be rebuilt from scratch. I will turn a casual 'wouldn't it be cool if...' into a 2 AM rabbit hole, break it twice, fix it once, and somehow still have three more ideas before the tab finishes loading. Very much the opposite of chill.",
  },
];
