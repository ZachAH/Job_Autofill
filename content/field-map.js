// Maps profile keys to patterns used to identify form fields on job sites.
// Each pattern is tested against a combined string of name, id, placeholder,
// aria-label, autocomplete, and nearby label text.

export const FIELD_DEFINITIONS = [
  {
    key: "firstName",
    label: "First Name",
    patterns: [
      /\bfirst[\s_-]?name\b/,
      /\bfname\b/,
      /\bgiven[\s_-]?name\b/,
      /\bforename\b/,
    ],
    autocomplete: ["given-name", "fname"],
  },
  {
    key: "lastName",
    label: "Last Name",
    patterns: [
      /\blast[\s_-]?name\b/,
      /\blname\b/,
      /\bsurname\b/,
      /\bfamily[\s_-]?name\b/,
    ],
    autocomplete: ["family-name", "lname"],
  },
  {
    key: "fullName",
    label: "Full Name",
    patterns: [
      /\bfull[\s_-]?name\b/,
      /\bapplicant[\s_-]?name\b/,
      /\bname\b/,
    ],
    autocomplete: ["name"],
    excludePatterns: [
      /\bfirst[\s_-]?name\b/,
      /\blast[\s_-]?name\b/,
      /\bcompany[\s_-]?name\b/,
      /\bschool[\s_-]?name\b/,
      /\buniversity[\s_-]?name\b/,
      /\bemployer[\s_-]?name\b/,
      /\buser[\s_-]?name\b/,
    ],
  },
  {
    key: "email",
    label: "Email",
    patterns: [
      /\be[\s_-]?mail\b/,
      /\bemail[\s_-]?address\b/,
    ],
    autocomplete: ["email"],
    inputTypes: ["email"],
  },
  {
    key: "phone",
    label: "Phone",
    patterns: [
      /\bphone\b/,
      /\bmobile\b/,
      /\bcell\b/,
      /\btel\b/,
      /\btelephone\b/,
      /\bcontact[\s_-]?number\b/,
    ],
    autocomplete: ["tel", "mobile", "tel-national"],
    inputTypes: ["tel"],
  },
  {
    key: "address",
    label: "Street Address",
    patterns: [
      /\bstreet[\s_-]?address\b/,
      /\baddress[\s_-]?line[\s_-]?1\b/,
      /\baddress1\b/,
      /\baddress\b/,
    ],
    autocomplete: ["street-address", "address-line1"],
    excludePatterns: [/\bemail[\s_-]?address\b/],
  },
  {
    key: "city",
    label: "City",
    patterns: [/\bcity\b/, /\blocality\b/, /\btown\b/],
    autocomplete: ["address-level2", "city"],
  },
  {
    key: "state",
    label: "State / Province",
    patterns: [
      /\bstate\b/,
      /\bprovince\b/,
      /\bregion\b/,
    ],
    autocomplete: ["address-level1", "state"],
  },
  {
    key: "zipCode",
    label: "ZIP / Postal Code",
    patterns: [
      /\bzip\b/,
      /\bpostal[\s_-]?code\b/,
      /\bpostcode\b/,
    ],
    autocomplete: ["postal-code", "zip-code"],
  },
  {
    key: "country",
    label: "Country",
    patterns: [/\bcountry\b/],
    autocomplete: ["country", "country-name"],
  },
  {
    key: "linkedIn",
    label: "LinkedIn URL",
    patterns: [
      /\blinkedin\b/,
      /\bli[\s_-]?url\b/,
    ],
  },
  {
    key: "portfolio",
    label: "Portfolio / Website",
    patterns: [
      /\bportfolio\b/,
      /\bpersonal[\s_-]?website\b/,
      /\bwebsite\b/,
      /\burl\b/,
    ],
    excludePatterns: [/\blinkedin\b/],
  },
  {
    key: "github",
    label: "GitHub URL",
    patterns: [/\bgithub\b/],
  },
  {
    key: "currentTitle",
    label: "Current Job Title",
    patterns: [
      /\bcurrent[\s_-]?title\b/,
      /\bjob[\s_-]?title\b/,
      /\btitle\b/,
      /\bposition\b/,
    ],
    excludePatterns: [/\bpage[\s_-]?title\b/],
  },
  {
    key: "currentCompany",
    label: "Current Company",
    patterns: [
      /\bcurrent[\s_-]?company\b/,
      /\bemployer\b/,
      /\bcompany\b/,
      /\borganization\b/,
    ],
    excludePatterns: [/\bcompany[\s_-]?name\b/],
  },
  {
    key: "currentLocation",
    label: "Current Location",
    patterns: [
      /\bcurrent[\s_-]?location\b/,
      /\bwhere[\s_-]?do[\s_-]?you[\s_-]?live\b/,
      /\blocation\b/,
    ],
    excludePatterns: [
      /\bjob[\s_-]?location\b/,
      /\boffice[\s_-]?location\b/,
      /\bwork[\s_-]?location\b/,
    ],
  },
  {
    key: "yearsExperience",
    label: "Years of Experience",
    patterns: [
      /\byears?[\s_-]?(of[\s_-]?)?experience\b/,
      /\bexperience[\s_-]?years?\b/,
    ],
  },
  {
    key: "salary",
    label: "Salary Expectation",
    patterns: [
      /\bsalary\b/,
      /\bcompensation\b/,
      /\bpay[\s_-]?expectation\b/,
      /\bdesired[\s_-]?pay\b/,
    ],
  },
  {
    key: "startDate",
    label: "Earliest Start Date",
    patterns: [
      /\bstart[\s_-]?date\b/,
      /\bavailable[\s_-]?date\b/,
      /\bearliest[\s_-]?start\b/,
    ],
  },
  {
    key: "workAuthorization",
    label: "Work Authorization",
    patterns: [
      /\bwork[\s_-]?authorization\b/,
      /\blegally[\s_-]?authorized\b/,
      /\beligible[\s_-]?to[\s_-]?work\b/,
      /\bauthorized[\s_-]?to[\s_-]?work\b/,
    ],
  },
  {
    key: "requiresSponsorship",
    label: "Requires Sponsorship",
    patterns: [
      /\bsponsorship\b/,
      /\bvisa[\s_-]?sponsor\b/,
      /\brequire[\s_-]?sponsor\b/,
    ],
  },
  {
    key: "howDidYouHear",
    label: "How Did You Hear About Us",
    patterns: [
      /\bhow[\s_-]?did[\s_-]?you[\s_-]?hear\b/,
      /\breferral[\s_-]?source\b/,
      /\bheard[\s_-]?about\b/,
    ],
  },
  {
    key: "coverLetter",
    label: "Cover Letter",
    patterns: [
      /\bcover[\s_-]?letter\b/,
      /\bwhy[\s_-]?interested\b/,
      /\bwhy[\s_-]?this[\s_-]?(company|role|position)\b/,
      /\badditional[\s_-]?info\b/,
      /\badditional information\b/,
    ],
    elementTypes: ["textarea"],
  },
];

export const DEFAULT_PROFILE = Object.fromEntries(
  FIELD_DEFINITIONS.map(({ key }) => [key, ""])
);
