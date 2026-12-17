// Real Ambitio admits, for "students like you got in" in the signup and on the dashboard.
// The first six are the success stories with photos; the rest come from the success-stories map
// (the Atlas section): the school, the degree and the program each student was admitted to, and
// the student's first name where the map gives one.
//
// A school shows only for the degree a student was admitted to, so a Master's student never sees a
// business school's MBA, an MBA student never sees a research institute, and a PhD student only
// sees PhD offers. Within the degree, the countries the student picked come first, taken in turn so
// each of them shows near the top, then the rest.
//
// Each admit: degree, the school (uni, and short for tight spots), its country, its logo (assets/
// stories/logo-<logo>.png, and the symbol alone in mark-<logo>.png), the program, the student's
// first name (and with an initial, short), their photo (assets/stories/<photo>.jpg), a campus image
// for the large cards (assets/stories/<campus>.webp), and other schools they got into.

export const DEGREE_KEYS = ["Bachelor’s", "Master’s", "PhD", "MBA"];

export const ADMITS = [
  // ---------- MBA ----------
  { degree: "MBA", uni: "Cambridge Judge Business School", short: "Cambridge Judge", country: "gb", logo: "cambridge-judge", course: "MBA", name: "Ritvik", shortName: "Ritvik F.", photo: "ritvik", campus: "cambridge" },
  { degree: "MBA", uni: "Darden School of Business", short: "UVA Darden", country: "us", logo: "uva-darden", course: "MBA" },
  { degree: "MBA", uni: "Warwick Business School", short: "Warwick", country: "gb", logo: "wbs", course: "MBA" },
  { degree: "MBA", uni: "Grenoble Ecole de Management", short: "Grenoble EM", country: "fr", logo: "grenoble-em", course: "MBA" },

  // ---------- Master's ----------
  { degree: "Master’s", uni: "Stanford University", short: "Stanford", country: "us", logo: "stanford", course: "Master’s", name: "Hiranmai", shortName: "Hiranmai M.", photo: "hiranmai" },
  { degree: "Master’s", uni: "Purdue University", short: "Purdue", country: "us", logo: "purdue", course: "Master’s", name: "Aadrit", shortName: "Aadrit A.", photo: "aadrit", others: ["nyu"] },
  { degree: "Master’s", uni: "ETH Zürich", short: "ETH Zürich", country: "ch", logo: "eth-zurich", course: "Master’s", name: "Raunak", shortName: "Raunak G.", photo: "raunak", others: ["tu-delft"] },
  { degree: "Master’s", uni: "Johns Hopkins University", short: "Johns Hopkins", country: "us", logo: "jhu", course: "Master’s in Biomedical", name: "Parnika" },
  { degree: "Master’s", uni: "Saarland University", short: "Saarland", country: "de", logo: "saarland", course: "Master’s in Data Science and AI", name: "Anisha" },
  { degree: "Master’s", uni: "University of Twente", short: "Twente", country: "nl", logo: "twente", course: "MSc in Computer Science", name: "Namay" },
  { degree: "Master’s", uni: "Dublin City University", short: "DCU", country: "ie", logo: "dcu", course: "MSc in Artificial Intelligence", name: "Vidhu" },
  { degree: "Master’s", uni: "University of Edinburgh", short: "Edinburgh", country: "gb", logo: "edinburgh", course: "Master’s in Finance" },
  { degree: "Master’s", uni: "University College London", short: "UCL", country: "gb", logo: "ucl", course: "Master of Laws (LLM)" },
  { degree: "Master’s", uni: "TU Delft", short: "TU Delft", country: "nl", logo: "tu-delft", course: "Master’s in Chemical Engineering" },
  { degree: "Master’s", uni: "National University of Singapore", short: "NUS", country: "sg", logo: "nus", course: "Master’s in Computer Science" },
  { degree: "Master’s", uni: "University of Sydney", short: "Sydney", country: "au", logo: "sydney", course: "Master’s in Finance" },
  { degree: "Master’s", uni: "Politecnico di Torino", short: "Polito", country: "it", logo: "polito", course: "Master’s in Civil Engineering" },
  { degree: "Master’s", uni: "Audencia Business School", short: "Audencia", country: "fr", logo: "audencia", course: "Master in Management" },
  { degree: "Master’s", uni: "University of Illinois Urbana-Champaign", short: "UIUC", country: "us", logo: "uiuc", course: "Master’s in Computer Science" },
  { degree: "Master’s", uni: "University of Pennsylvania", short: "Penn", country: "us", logo: "upenn", course: "Master’s in Robotics" },
  { degree: "Master’s", uni: "TU Dresden", short: "TU Dresden", country: "de", logo: "tu-dresden", course: "MSc in Computational Modelling" },
  { degree: "Master’s", uni: "University of the Arts London", short: "UAL", country: "gb", logo: "ual", course: "Master’s in Industrial Design" },
  { degree: "Master’s", uni: "Leiden University", short: "Leiden", country: "nl", logo: "leiden", course: "Master’s in International Studies" },

  // ---------- PhD ----------
  { degree: "PhD", uni: "Max Planck Institute", short: "Max Planck", country: "de", logo: "max-planck", course: "PhD", name: "Ankita", shortName: "Ankita S.", photo: "ankita", campus: "max-planck" },
  { degree: "PhD", uni: "University of Essex", short: "Essex", country: "gb", logo: "essex", course: "PhD", name: "Aishwarya", shortName: "Aishwarya", photo: "aishwarya", campus: "essex" },
  { degree: "PhD", uni: "University of Pennsylvania", short: "Penn", country: "us", logo: "upenn", course: "PhD in Educational Linguistics", name: "Aparajita" },
  { degree: "PhD", uni: "University of Bristol", short: "Bristol", country: "gb", logo: "bristol", course: "PhD in Composites Engineering", name: "Sravanth" },
  { degree: "PhD", uni: "University of Bordeaux", short: "Bordeaux", country: "fr", logo: "bordeaux", course: "PhD in Optical Amplifiers", name: "Rishabh" },
  { degree: "PhD", uni: "Macquarie University", short: "Macquarie", country: "au", logo: "macquarie", course: "PhD in Marketing", name: "Sajid" },
  { degree: "PhD", uni: "Stevens Institute of Technology", short: "Stevens", country: "us", logo: "stevens", course: "PhD in Chemical Biology" },
  { degree: "PhD", uni: "Utrecht University", short: "Utrecht", country: "nl", logo: "utrecht", course: "PhD in Pharmaceutics" },
  { degree: "PhD", uni: "University of Auckland", short: "Auckland", country: "nz", logo: "auckland", course: "PhD in Chemistry" },
  { degree: "PhD", uni: "Monash University", short: "Monash", country: "au", logo: "monash", course: "PhD in Aerospace Engineering" },
  { degree: "PhD", uni: "University of Birmingham", short: "Birmingham", country: "gb", logo: "birmingham", course: "PhD in Biomolecular Science" },
  { degree: "PhD", uni: "University of Florida", short: "Florida", country: "us", logo: "florida", course: "PhD in Electrical Engineering" },
  { degree: "PhD", uni: "University of York", short: "York", country: "gb", logo: "york", course: "PhD in English" },
  { degree: "PhD", uni: "Central Queensland University", short: "CQU", country: "au", logo: "cqu", course: "PhD in Explainable AI" },
  { degree: "PhD", uni: "University of Illinois Chicago", short: "UIC", country: "us", logo: "uic", course: "PhD in Physiotherapy" },

  // ---------- Bachelor's ----------
  { degree: "Bachelor’s", uni: "University College London", short: "UCL", country: "gb", logo: "ucl", course: "Bachelor’s in Economics", name: "Swarnima" },
  { degree: "Bachelor’s", uni: "Purdue University", short: "Purdue", country: "us", logo: "purdue", course: "Bachelor’s in Computer Science", name: "Thirumala" },
  { degree: "Bachelor’s", uni: "Warwick Business School", short: "Warwick", country: "gb", logo: "wbs", course: "BSc in Marketing", name: "Saanvi" },
  { degree: "Bachelor’s", uni: "Rutgers University", short: "Rutgers", country: "us", logo: "rutgers", course: "BBA", name: "Nehal" },
  { degree: "Bachelor’s", uni: "University of Glasgow", short: "Glasgow", country: "gb", logo: "glasgow", course: "Bachelor’s in International Relations", name: "Katyayani" },
  { degree: "Bachelor’s", uni: "NYU Abu Dhabi", short: "NYU Abu Dhabi", country: "ae", logo: "nyu-abu-dhabi", course: "BSc in Business and Economics", name: "Avantika" },
  { degree: "Bachelor’s", uni: "University of Toronto", short: "Toronto", country: "ca", logo: "toronto", course: "BSc in Biochemistry" },
  { degree: "Bachelor’s", uni: "Northeastern University", short: "Northeastern", country: "us", logo: "northeastern", course: "BA in Economics" },
  { degree: "Bachelor’s", uni: "ESCP Business School", short: "ESCP", country: "fr", logo: "escp", course: "Bachelor in Management" },
  { degree: "Bachelor’s", uni: "Dublin City University", short: "DCU", country: "ie", logo: "dcu", course: "Bachelor’s in Computer Science" },
  { degree: "Bachelor’s", uni: "University of Pittsburgh", short: "Pittsburgh", country: "us", logo: "pitt", course: "BSc in Neuroscience" },
  { degree: "Bachelor’s", uni: "Australian National University", short: "ANU", country: "au", logo: "anu", course: "BA in Psychology" },
  { degree: "Bachelor’s", uni: "University of Illinois Urbana-Champaign", short: "UIUC", country: "us", logo: "uiuc", course: "Bachelor’s in Industrial Engineering" },
  { degree: "Bachelor’s", uni: "University of Waikato", short: "Waikato", country: "nz", logo: "waikato", course: "Bachelor’s in Supply Chain Management" },
];

export const logoSrc = (k) => `assets/stories/logo-${k}.png`;
// In a square, only the school's symbol (its crest, letter or shield), cut from the full logo.
export const markSrc = (k) => `assets/stories/mark-${k}.png`;
export const photoSrc = (x) => `assets/stories/${x.photo}.jpg`;
export const campusSrc = (x) => `assets/stories/${x.campus}.webp`;
// The student's name where the map gives one: first name, or with an initial where we have it.
export const who = (x) => x.shortName || x.name || "";

// This degree's admits, the picked countries first (one from each in turn), then the rest.
// No degree yet (a screen opened on its own) counts as a Master's, the most common answer.
export const matchAdmits = (degree, countries = []) => {
  const d = DEGREE_KEYS.includes(degree) ? degree : "Master’s";
  const own = ADMITS.filter((x) => x.degree === d);
  const groups = countries.map((c) => own.filter((x) => x.country === c)).filter((g) => g.length);
  const first = [];
  for (let k = 0; groups.some((g) => k < g.length); k++) groups.forEach((g) => { if (k < g.length) first.push(g[k]); });
  return [...first, ...own.filter((x) => !first.includes(x))];
};
