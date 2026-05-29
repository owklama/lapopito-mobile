// English translations for the fixed set of neighborhood and city names that
// appear in `places.json`. The JSON only carries `*_he` values for these
// fields (the `*_en` variants are sparse), so without this map the English UI
// would fall back to Hebrew. Ported from the web app's
// src/i18n/place-locations.ts — keep in sync with the unique values in
// `src/data/places.json`: every Hebrew value used there should have an entry.
const neighborhoodEn: Record<string, string> = {
  "לב תל אביב": "Lev Tel Aviv",
  פלורנטין: "Florentin",
  "מתחם שרונה": "Sarona Complex",
  "מרכז רמת גן": "Central Ramat Gan",
  "מתחם תוצרת הארץ": "Totzeret HaAretz Complex",
  "גני התערוכה": "Exhibition Gardens",
  "מתחם הבורסה": "Diamond Exchange District",
  מונטיפיורי: "Montefiore",
  שרונה: "Sarona",
  התקווה: "HaTikva",
  "מתחם הארבעה": "HaArba'a Complex",
  "יד אליהו": "Yad Eliyahu",
  לבונטין: "Levontin",
  הקריה: "HaKirya",
  יפו: "Jaffa",
  "שכונת החשמל": "Electric Quarter",
  "צפון תל אביב": "North Tel Aviv",
  "נווה שאנן": "Neve Sha'anan",
  שפירא: "Shapira",
  "רמת אביב": "Ramat Aviv",
};

const cityEn: Record<string, string> = {
  "תל אביב-יפו": "Tel Aviv-Jaffa",
  "רמת גן": "Ramat Gan",
};

export function neighborhoodEnglish(he: string): string | undefined {
  return neighborhoodEn[he];
}

export function cityEnglish(he: string): string | undefined {
  return cityEn[he];
}
