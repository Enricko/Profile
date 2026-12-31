// Things a visitor can open and use, for the Hosted section. This is not the
// Projects list (src/data/projects.js), which explains the work and links to
// its code: an entry belongs here only if anyone may open it. Private tools
// stay out.
//
// To add one, add an entry and put its picture in public/previews/. One entry
// fills the row; from two on they sit side by side.
//
// url:        the public https address. Leave it null until the site is online:
//             the card then says "Opening soon" and links nowhere.
// category:   what it is, in two to four words.
// summary:    what a visitor does with it, not how it is built.
// highlights: optional, up to three.
// image:      a real picture of the thing itself, 1224 x 765 or the same shape.

export const HOSTED = [
  {
    id: 'pixel-year',
    name: 'Pixel Year',
    url: 'https://git-wrapper-2026.lufria.tech',
    category: 'GitHub year in review',
    summary:
      'Type a GitHub username and watch its year play as a pixel art story, from the biggest month to the busiest day.',
    highlights: [
      'Every day is a lit window, every month a tree, the longest streak a sky of lanterns, and the busiest day a volcano with a surprise',
      'Works for any GitHub username, with nothing to install or sign up for',
      'Download it as a video with music or as pictures, portrait or landscape',
    ],
    image: {
      src: '/previews/pixel-year.webp',
      width: 1224,
      height: 765,
      alt: 'Two Pixel Year screens: a garden with a tree for each month, where the biggest month, December, blossoms pink in front of the moon beside a white cat fox, and the busiest day, September 19, as a volcano with a cat made of lava looking out of it.',
    },
  },
];
