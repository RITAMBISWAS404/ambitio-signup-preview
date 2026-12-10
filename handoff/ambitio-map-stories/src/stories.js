// The testimonials shown on the map, in order. Edit freely; see README.md "Stories".
// Paths (avatar, logos) are relative to the page that shows the map.
// Content: the live Ambitio website testimonial cards (Figma "Website" page, marked
// "confirm before use"). Confirm each with the team before shipping.
//
// Each story:
//   name, uni, quote      card text
//   avatar                40x40 photo (shown round)
//   logos                 one or two university logos [{ src, alt }]
//   places                one or two cities [{ at: [lon, lat], label: "City, Country", flag, clip? }]
//                         flag: a key of FLAGS in map-stories.js (gb, us, de, nl, ch), or add your own
//                         clip: optional (lon, lat) => boolean that trims a neighbouring country
//                         which shares the same data bin (see README "Countries")

export const STORIES = [
  {
    name: "Ritvik Foujdar", uni: "University of Cambridge",
    quote: "For an admit as competitive as Cambridge MBA, the margin for error is extremely small. Ambitio helped me position my profile with clear strategy, strong narrative, and sharp execution. Every decision felt deliberate, data backed, and aligned with the school’s expectations.",
    avatar: "assets/ritvik.jpg",
    logos: [{ src: "assets/logo-cambridge-judge.png", alt: "University of Cambridge Judge Business School" }],
    places: [{ at: [0.119, 52.205], label: "Cambridge, United Kingdom", flag: "gb" }],
  },
  {
    name: "Hiranmai Mohan", uni: "Stanford University",
    quote: "The Ambitio team is very helpful in terms of preparation for exams (GRE/TOEFL) and provides content on a daily basis. In terms of counselling services also, they follow up regularly and give a plan of action for each scenario/timeline for university applications and clear doubts effectively.",
    avatar: "assets/hiranmai.jpg",
    logos: [{ src: "assets/logo-stanford.png", alt: "Stanford University" }],
    places: [{ at: [-122.17, 37.427], label: "Stanford, United States", flag: "us" }],
  },
  {
    name: "Ankita Sarda", uni: "Max Planck Institute for Terrestrial Microbiology",
    quote: "Applying for a PhD felt overwhelming after a previous unsuccessful attempt. Ambitio supported me with supervisor shortlisting, proposal refinement, and strategic outreach, turning a complex research application into a structured process. That clarity and depth of guidance helped me secure my PhD admit.",
    avatar: "assets/ankita.jpg",
    logos: [{ src: "assets/logo-max-planck.png", alt: "Max Planck Institute for Terrestrial Microbiology" }],
    places: [{ at: [8.77, 50.81], label: "Marburg, Germany", flag: "de" }],
  },
  {
    name: "Aishwarya", uni: "University of Essex",
    quote: "PhD applications are rigorous and technical, and I wasn’t sure how to approach them alone. Ambitio helped me identify my scholarship potential and guided me through supervisor outreach and proposal strategy, leading to my PhD admit.",
    avatar: "assets/aishwarya.jpg",
    logos: [{ src: "assets/logo-essex.png", alt: "University of Essex" }],
    places: [{ at: [0.947, 51.877], label: "Colchester, United Kingdom", flag: "gb" }],
  },
  {
    name: "Aadrit Aggarwal", uni: "Purdue University and NYU",
    quote: "Applying late while working full-time felt overwhelming. Ambitio personalised every SOP and application based on each university’s requirements, not templates. Even after admits, they supported me with loans and visa steps. Truly student-first guidance throughout.",
    avatar: "assets/aadrit.jpg",
    logos: [{ src: "assets/logo-purdue.png", alt: "Purdue University" }, { src: "assets/logo-nyu.png", alt: "New York University" }],
    places: [
      { at: [-86.921, 40.424], label: "West Lafayette, United States", flag: "us" },
      { at: [-73.997, 40.73], label: "New York, United States", flag: "us" },
    ],
  },
  {
    name: "Raunak Gupta", uni: "ETH Zürich and TU Delft",
    quote: "For a niche field like Environmental Science, Ambitio’s personalised shortlisting and application guidance made all the difference. I received admits from almost every university I applied to, even while managing college and a startup.",
    avatar: "assets/raunak.jpg",
    logos: [{ src: "assets/logo-eth-zurich.png", alt: "ETH Zürich" }, { src: "assets/logo-tu-delft.png", alt: "TU Delft" }],
    places: [
      { at: [8.548, 47.376], label: "Zürich, Switzerland", flag: "ch", clip: (lon) => lon < 10.4 }, // Austria shares the bin
      { at: [4.373, 52.0], label: "Delft, Netherlands", flag: "nl" },
    ],
  },
];
