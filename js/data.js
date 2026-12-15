// All quiz content comes from the "Global Housing Crisis" Upstander presentation.

// Round 1: general questions about the worldwide housing situation.
window.GENERAL_QUESTIONS = [
  {
    q: "Article 25 of the Universal Declaration of Human Rights says everyone has the right to…",
    answers: [
      "Free university education",
      "An adequate standard of living, including housing",
      "Own a car",
      "Travel to any country",
    ],
    correct: 1,
    blurb:
      "Article 25 covers the essentials for health and well-being: housing, food, clothing, medical care and social services like police and firefighters.",
  },
  {
    q: "About how many people worldwide don't have access to secure, safe and adequate housing?",
    answers: ["34 million", "340 million", "1 billion", "3.4 billion"],
    correct: 3,
    blurb: "Around 3.4 billion people, close to half of humanity, lack secure, safe and adequate housing.",
  },
  {
    q: "What share of households worldwide spend more than 30% of their income on housing?",
    answers: ["About 10%", "About 25%", "About 44%", "About 80%"],
    correct: 2,
    blurb:
      "Around 44% of households spend over 30% of their income on housing, leaving less money for food, healthcare and transportation.",
  },
  {
    q: "How many people live in informal settlements or slums?",
    answers: ["Around 50 million", "Around 200 million", "Over 1 billion", "Over 5 billion"],
    correct: 2,
    blurb:
      "Over 1 billion people live in informal settlements. They are often overcrowded, with insecure land rights, poor sanitation and more exposure to climate hazards.",
  },
  {
    q: "How many affordable homes does the world need to build every day to meet the 2030 goals?",
    answers: ["960", "9,600", "96,000", "960,000"],
    correct: 2,
    blurb:
      "The world needs about 96,000 new affordable homes every day. Population growth and rapid urbanization are outpacing construction.",
  },
  {
    q: "Which of these is NOT a cause of the global housing crisis?",
    answers: [
      "Rapid urbanization",
      "Home prices rising faster than wages",
      "Labour and material shortages",
      "Too many affordable homes being built",
    ],
    correct: 3,
    blurb:
      "The problem is the opposite: not enough homes. Construction delays, labour and material shortages and high land costs limit new supply.",
  },
];

// Round 2: countries on the map. lat/lon place the pin; id is the ISO 3166 numeric code used by the world map.
window.COUNTRIES = [
  {
    key: "japan",
    id: "392",
    name: "Japan",
    flag: "🇯🇵",
    region: "Asia",
    rank: "best",
    lat: 36.2,
    lon: 138.3,
    summary:
      "Japan offers a strong balance of affordability, quality, convenience and livability, with a focus on safe and comfortable places to live.",
    points: [
      ["Affordable", "Homes have more accessible prices than in many rich countries."],
      ["Great infrastructure", "Excellent public transportation and convenient neighbourhoods."],
      ["Quality construction", "Strong building standards and earthquake-resistant designs."],
      ["Smart design", "Space-efficient, practical and functional homes."],
      ["Clean and organized", "Tidy environments and well-organized communities."],
      ["Close to services", "Schools, hospitals and shops are easy to reach."],
    ],
    photos: ["japan-1", "japan-2", "japan-3"],
    why: {
      q: "Why does Japan have good, affordable housing?",
      answers: [
        "Its population is growing fast, so builders are rushing to keep up",
        "Flexible zoning, efficient construction and government support",
        "Most families build their own homes without permits",
        "Homes are treated as investments, so prices keep rising",
      ],
      correct: 1,
      blurb:
        "Building homes in Japan is easier, faster and more efficient. Flexible zoning allows more apartments and houses, which keeps a steady supply of new housing coming. Prices rise slowly, and government policy supports construction. Japan focuses on making homes available rather than on property getting more expensive.",
    },
  },
  {
    key: "morocco",
    id: "504",
    name: "Morocco",
    flag: "🇲🇦",
    region: "Africa",
    rank: "best",
    lat: 31.8,
    lon: -7.1,
    summary:
      "Morocco is recognized for attractive housing developments thanks to modern architecture and improved infrastructure, though affordability and quality are still challenges.",
    points: [
      ["Modern architecture", "Apartments, villas and residential complexes."],
      ["Help to own a home", "The government helps families become homeowners."],
      ["Green neighbourhoods", "Landscaped communities with gardens."],
      ["Unique style", "A blend of traditional Moroccan and contemporary design."],
    ],
    photos: ["morocco-1", "morocco-2", "morocco-3"],
    why: {
      q: "How has Morocco improved its housing?",
      answers: [
        "Government-funded affordable housing programs and urban investment",
        "Its population is so small that there is plenty of land",
        "Oil money lets the government give every family a free house",
        "It stopped building in cities so people moved to the countryside",
      ],
      correct: 0,
      blurb:
        "Strong government involvement, affordable housing programs and investment in urban development made homes more accessible to lower-income families. Construction increased and living conditions improved for millions of people, though overcrowding and poor-quality homes remain.",
    },
  },
  {
    key: "costa-rica",
    id: "188",
    name: "Costa Rica",
    flag: "🇨🇷",
    region: "North America",
    rank: "best",
    lat: 9.9,
    lon: -84.1,
    summary:
      "Costa Rica is one of the better countries for housing because the government helps ordinary families afford decent homes.",
    points: [
      ["Financial help", "Housing subsidies and financial assistance for families."],
      ["Safe communities", "Many neighbourhoods offer safe, comfortable places to live."],
      ["Built for families", "The focus is on decent homes for ordinary people."],
    ],
    photos: ["costa-rica-1", "costa-rica-2", "costa-rica-3"],
    why: {
      q: "What helped Costa Rica improve its housing?",
      answers: [
        "Banning banks from giving mortgages",
        "Only building luxury homes for tourists",
        "Government subsidies through its National Housing Finance System (1986)",
        "Letting people build without any rules",
      ],
      correct: 2,
      blurb:
        "Since 1986, Costa Rica's National Housing Finance System has given subsidies to eligible low-income families to buy land or a home. The government partnered with banks and housing organizations to build more and make ownership accessible, helping thousands of families and shrinking the housing shortage.",
    },
  },
  {
    key: "canada",
    id: "124",
    name: "Canada",
    flag: "🇨🇦",
    region: "North America",
    rank: "middle",
    lat: 56.1,
    lon: -106.3,
    summary:
      "Canada is a good country to own property in, but a difficult one to afford a home in. It has strong building standards and services, but not the best affordability.",
    points: [
      ["Strengths", "A stable economy, strong property rights and good building standards."],
      ["Expensive homes", "High house prices and high mortgage costs."],
      ["Rising rent", "Renting keeps getting more expensive."],
      ["The main problem", "Demand has grown faster than affordable supply."],
    ],
    photos: ["canada-1", "canada-2", "canada-3"],
    why: {
      q: "Why are homes so hard to afford in Canada?",
      answers: [
        "Buildings are poorly made and must be replaced often",
        "Very few people want to move to Canada",
        "Earthquakes destroy thousands of homes every year",
        "Population growth outpaced construction, and homes became investments",
      ],
      correct: 3,
      blurb:
        "As more people moved to Canada, demand for homes grew faster than supply, so prices and rents went up. Land prices are high, and housing became a major investment, which made homes less affordable for ordinary families. Not enough affordable homes were built to meet the demand.",
    },
  },
  {
    key: "bangladesh",
    id: "050",
    name: "Bangladesh",
    flag: "🇧🇩",
    region: "Asia",
    rank: "worst",
    lat: 23.7,
    lon: 90.4,
    summary:
      "Bangladesh has severe housing problems. Many people have no access to safe, adequate and affordable housing.",
    points: [
      ["Overcrowding", "Less privacy and personal space."],
      ["Poor sanitation", "Greater risk of illness."],
      ["Unsafe buildings", "Risk of injury or collapse."],
      ["High rent", "Less money for food and education."],
      ["Flooding", "Families lose their homes and belongings."],
      ["Homelessness", "No safety or stability."],
      ["Poor ventilation", "Uncomfortable and unhealthy living conditions."],
    ],
    photos: ["bangladesh-1", "bangladesh-2"],
    why: {
      q: "How did Bangladesh's housing crisis develop?",
      answers: [
        "Strict rules slowed down the building of luxury homes",
        "After 1971: population growth, poverty, migration to Dhaka and frequent floods",
        "Most people moved out of the cities into the countryside",
        "Homes were built too large for most families",
      ],
      correct: 1,
      blurb:
        "After independence from Pakistan in 1971, Bangladesh inherited widespread poverty and damaged infrastructure. Rapid population growth and migration into cities like Dhaka pushed demand faster than the government could keep up, so informal settlements spread. Expensive land, low incomes and few mortgages put decent homes out of reach, and floods and cyclones keep damaging homes.",
    },
  },
  {
    key: "nigeria",
    id: "566",
    name: "Nigeria",
    flag: "🇳🇬",
    region: "Africa",
    rank: "worst",
    lat: 9.1,
    lon: 8.7,
    summary:
      "Nigeria cannot meet the demand for affordable, safe housing. A large population combined with widespread poverty is at the root of it.",
    points: [
      ["Overpopulation", "Families are forced into small spaces with too many people."],
      ["Poverty", "Many people can't afford to buy or rent, which pushes low-income families into unsafe situations."],
      ["Poor urban planning", "Houses are built without proper planning approval."],
    ],
    photos: ["nigeria-1", "nigeria-2"],
    why: {
      q: "What caused Nigeria's housing crisis?",
      answers: [
        "Mortgages are so cheap that everyone owns several homes",
        "Its population has been shrinking since 1960",
        "After 1960: fast population growth, weak infrastructure, inflation and few mortgages",
        "The government built too many homes and ran out of buyers",
      ],
      correct: 2,
      blurb:
        "Nigeria gained independence from Britain in 1960, inheriting unequal infrastructure and poorly developed cities. Its population grew quickly, from about 45 million to 56 million by 1970, so demand rose faster than the government could build. Inflation, low incomes and limited access to mortgages made safe, comfortable housing unaffordable for many Nigerians.",
    },
  },
  {
    key: "mexico",
    id: "484",
    name: "Mexico",
    flag: "🇲🇽",
    region: "North America",
    rank: "worst",
    lat: 23.6,
    lon: -102.5,
    summary:
      "Mexico has talented construction workers, engineers and building materials. What holds it back from affordable, safe housing for everyone is its economic situation.",
    points: [
      ["Rich–poor gap", "Wealthy, safe neighbourhoods sit next to unfinished ones."],
      ["Rapid urbanization", "Many people have moved from rural areas to cities looking for work."],
      ["Informal construction", "Many families buy land and build homes themselves because they can't afford professionals."],
    ],
    photos: ["mexico-1", "mexico-2", "mexico-3"],
    why: {
      q: "Why does Mexico struggle to provide decent housing?",
      answers: [
        "It doesn't have skilled workers or building materials",
        "Inequality since colonization, poverty, and cheap homes built far from jobs",
        "Its population is too small to need new homes",
        "Building codes are so strict that no homes get built",
      ],
      correct: 1,
      blurb:
        "Mexico's housing problems began with Spanish colonization, which created deep inequality. Even after independence and the Revolution, unequal land and poverty remained, and the government didn't provide roads, plumbing or electricity. Later, home-buying programs led developers to build cheap houses far from cities, leaving people far from jobs and services. Mexico does have skilled workers and materials.",
    },
  },
];

window.SOURCES = [
  ["UN-Habitat: Nearly half of humanity caught in a global housing crisis", "https://unhabitat.org/media/news/nearly-half-of-humanity-caught-in-a-global-housing-crisis"],
  ["World Economic Forum: How to fix the global housing crisis", "https://www.weforum.org/stories/global-cooperation/how-to-fix-global-housing-crisis"],
  ["EBSCO: International housing comparisons", "https://www.ebsco.com/research-starters/business-and-management/international-housing-comparisons/"],
];

window.DONATE = ["World Housing", "https://worldhousing.org/wh-donations/"];
