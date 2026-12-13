// Approved R6 illustrations and Anckaert et al. (2021), Table 1.
export const FIGURES = {
  "rhythm": {
    "width": 920,
    "height": 528,
    "alt": "Two main ovarian phases, four schematic hormone profiles and five biological events. Not measured concentrations.",
    "title": "The biological rhythm of an illustrative 28-day cycle",
    "caption": "Illustrative 28-day ovulatory cycle. Curves are independently scaled teaching profiles, not individual hormone measurements. Sources [1–3]."
  },
  "cocktail": {
    "width": 920,
    "height": 586,
    "alt": "Seven study categories with separate charts and actual median estradiol, progesterone and LH concentrations from Anckaert et al. 2021. Group medians vary across individuals.",
    "title": "Measured hormone medians across seven cycle subphases",
    "caption": "Measured medians from Anckaert et al. (2021), Table 1 (n = 85 overall). Study bins and assays differ from calendar-based app windows. These are not universal ranges or predictions. Source [3]."
  },
  "context": {
    "width": 920,
    "height": 436,
    "alt": "Hormonal environment and everyday circumstances can jointly shape subjective experience and inform a response.",
    "title": "Biology in context",
    "caption": "A conceptual explanation of how biological context and daily circumstances can interact. No phase-specific emotional outcomes are implied."
  },
  "feedback": {
    "width": 920,
    "height": 407,
    "alt": "Negative feedback during most of the cycle and the preovulatory positive-feedback switch leading to LH surge and ovulation.",
    "title": "The brain–ovary feedback system",
    "caption": "Simplified hypothalamic–pituitary–ovarian feedback. Source [1]."
  },
  "closeness": {
    "width": 920,
    "height": 478,
    "alt": "Observational hormone–affiliation associations and a randomized social closeness experiment provide separate links. Dashed links are associative or hypothesized, solid link experimental. Full loop untested.",
    "title": "The proposed Progesterone–Closeness Loop",
    "caption": "Separate evidence for association and experimentally induced closeness. The complete self-reinforcing cycle in romantic partners remains a hypothesis. Sources [19, 21]."
  },
  "windows": {
    "width": 920,
    "height": 409,
    "alt": "Six practical windows and the biological signal associated with each. The estimated ovulation window can cross the phase boundary.",
    "title": "Six MoodMap windows",
    "caption": "Six practical windows; the estimated ovulation window may cross the biological boundary, and PMS is a symptom window."
  }
};
export const COCKTAIL_DATA = [
  {
    "phase": "Early follicular",
    "description": "Low estradiol and progesterone",
    "n": "n = 78",
    "values": [
      "125 pmol/L",
      "0.38 nmol/L",
      "6.41 IU/L"
    ],
    "ranges": [
      "(75.5–231)",
      "(0.159–1.03)",
      "(3.12–9.79)"
    ]
  },
  {
    "phase": "Mid follicular",
    "description": "Estradiol begins to rise",
    "n": "n = 83",
    "values": [
      "172 pmol/L",
      "0.21 nmol/L",
      "7.36 IU/L"
    ],
    "ranges": [
      "(95.6–294)",
      "(0.159–0.7)",
      "(4.36–13.2)"
    ]
  },
  {
    "phase": "Late follicular",
    "description": "Estradiol rises more sharply",
    "n": "n = 84",
    "values": [
      "464 pmol/L",
      "0.188 nmol/L",
      "8.52 IU/L"
    ],
    "ranges": [
      "(182–858)",
      "(0.159–0.688)",
      "(5.12–16.3)"
    ]
  },
  {
    "phase": "Periovulatory",
    "description": "Estradiol and LH peak around the transition",
    "n": "n = 79",
    "values": [
      "817 pmol/L",
      "1.59 nmol/L",
      "24 IU/L"
    ],
    "ranges": [
      "(222–2212)",
      "(0.159–7.49)",
      "(7.66–71.1)"
    ]
  },
  {
    "phase": "Early luteal",
    "description": "Progesterone rises as estradiol recedes",
    "n": "n = 85",
    "values": [
      "390 pmol/L",
      "22.6 nmol/L",
      "9.66 IU/L"
    ],
    "ranges": [
      "(188–658)",
      "(7.53–48)",
      "(4.9–16.1)"
    ]
  },
  {
    "phase": "Mid luteal",
    "description": "High progesterone; secondary estradiol rise",
    "n": "n = 81",
    "values": [
      "505 pmol/L",
      "39.2 nmol/L",
      "5.36 IU/L"
    ],
    "ranges": [
      "(244–1123)",
      "(15.2–66.5)",
      "(1.97–11.6)"
    ]
  },
  {
    "phase": "Late luteal",
    "description": "Both decline toward the next period",
    "n": "n = 84",
    "values": [
      "396 pmol/L",
      "18.2 nmol/L",
      "5 IU/L"
    ],
    "ranges": [
      "(111–815)",
      "(1.71–43.1)",
      "(1.86–11.7)"
    ]
  }
];
