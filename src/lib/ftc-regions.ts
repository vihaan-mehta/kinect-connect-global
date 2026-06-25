// FTC region list — US/Canada regions + major international regions.
export const FTC_REGIONS: { group: string; regions: string[] }[] = [
  {
    group: "United States",
    regions: [
      "Alabama", "Alaska", "Arizona", "Arkansas", "California (NorCal)", "California (SoCal)",
      "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho",
      "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland",
      "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana",
      "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico",
      "New York (Excelsior)", "New York (Hudson Valley)", "New York (Long Island)",
      "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania",
      "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas (North)",
      "Texas (South)", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
      "Wisconsin", "Wyoming", "Washington D.C.",
    ],
  },
  {
    group: "Canada",
    regions: [
      "Alberta", "British Columbia", "Manitoba", "New Brunswick",
      "Newfoundland and Labrador", "Nova Scotia", "Ontario",
      "Prince Edward Island", "Quebec", "Saskatchewan",
    ],
  },
  {
    group: "International",
    regions: [
      "Australia", "Brazil", "Chile", "China", "Egypt", "France", "Germany", "India",
      "Indonesia", "Ireland", "Israel", "Japan", "Kazakhstan", "Korea", "Lebanon",
      "Mexico", "Netherlands", "New Zealand", "Pakistan", "Philippines", "Poland",
      "Romania", "Russia", "Saudi Arabia", "Singapore", "South Africa", "Spain",
      "Taiwan", "Thailand", "Turkey", "United Arab Emirates", "United Kingdom",
      "Vietnam", "Other",
    ],
  },
];

export const ALL_FTC_REGIONS = FTC_REGIONS.flatMap((g) => g.regions);
