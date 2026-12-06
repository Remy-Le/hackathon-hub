const AI = "Artificial Intelligence (AI)";
const DX = "Developer Tools / DX";
const OS = "Open Source";
const HW = "Hardware & Embedded Systems";
const ROB = "Robotics & Autonomous Systems";
const GAME = "Gaming & Game Development";
const HEALTH = "HealthTech / Digital Health";

module.exports = {
  week: "SINCE 30 NOV 2026",
  regions: [
    {
      name: "DACH",
      codes: ["at", "de"],
      countries: [
        { code: "at", name: "Austria", events: [
          { name: "Open Data Nexus Austria 2027: Policy Hackathon", loc: "Vienna", date: "16 Feb", tags: ["GovTech / Public Sector", "Social Impact", OS, "Data Science & Analytics"] },
        ]},
        { code: "de", name: "Germany", events: [
          { name: "Sync Night x Factory Berlin | Mini- Hackathon", loc: "Berlin", date: "16 Dec", tags: [AI, "ClimateTech", "Energy Systems", "MarTech / AdTech"] },
          { name: "AI Natives December Hackathon", loc: "Leipzig", date: "19 Dec", tags: [AI, HW, ROB, "Internet of Things (IoT)", "Industry 4.0 / Smart Manufacturing"] },
          { name: "CloudFest Hackathon 2027", loc: "Rust", date: "12-14 Mar", tags: [OS, "DevOps & Cloud Computing", DX] },
          { name: "AI X ROBOTICS HACKATHON #3 - HACKLAB", loc: "Berlin", date: "13-14 Mar", tags: [AI, ROB, HW] },
          { name: "Hacklab x GEIA Physical AI Hackathon Munich", loc: "Munich", date: "13-14 May", tags: [AI, ROB, HW] },
        ]},
      ],
    },
    {
      name: "Western Europe",
      codes: ["be", "fr", "nl", "gb"],
      countries: [
        { code: "be", name: "Belgium", events: [
          { name: "Military Medicine Hackathon", loc: "Bruges", date: "22-23 Mar", tags: ["Defense & Security Tech", "GovTech / Public Sector"] },
        ]},
        { code: "fr", name: "France", events: [
          { name: "Eiffel Founders <> Swanbase Hack 1", loc: "Paris", date: "12 Dec", tags: [HEALTH, AI, "Life Sciences & Biotechnology"] },
          { name: "Pixel to Planet: STEM Hackathon for Girls in Paris", loc: "Paris", date: "16-17 Dec", tags: ["Women in Tech / Diversity", GAME, "Sustainability", "CleanTech", "Social Impact"] },
          { name: "Applied AI Hackathon", loc: "Paris", date: "16 Jan", tags: [AI] },
          { name: "Buildathon Paris by MongoDB & HYPE", loc: "Paris", date: "25 Jan", tags: [AI, DX, "Data Science & Analytics"] },
        ]},
        { code: "nl", name: "Netherlands", events: [
          { name: "Utrecht Ecosystem Hackathon 2027", loc: "Utrecht", date: "17-18 Feb", tags: [OS, "Internet of Things (IoT)", HW, DX] },
          { name: "The EdTech Way AI Hackathon for Teachers", loc: "'s-Hertogenbosch", date: "31 Mar", tags: [AI, "EdTech / Education Technology"] },
          { name: "Hyvä Hackathon (MageTitans Groningen 2027)", loc: "Groningen", date: "27 May", tags: [OS, "Retail & E-Commerce", DX] },
          { name: "RustWeek 2027 Hackathon", loc: "Utrecht", date: "27 May", tags: [OS, DX] },
        ]},
        { code: "gb", name: "United Kingdom", events: [
          { name: "Code of Law: The Legal Tech Hackathon", loc: "London", date: "9-12 Dec", tags: ["LegalTech / Legal AI", "Data Science & Analytics", AI] },
          { name: "slurp 'n Learn: the slurp Christmas Hackathon", loc: "York", date: "9 Dec", tags: [AI, "Social Impact"] },
          { name: "AI GTM Hackathon London", loc: "London", date: "23 Jan", tags: [AI, "MarTech / AdTech"] },
          { name: "LeedsHack 2027", loc: "Leeds", date: "30-31 Jan", tags: [OS, DX] },
          { name: "Bloomhack", loc: "Southampton", date: "6-7 Feb", perks: ["✈️ Travel"], tags: [AI, "Bioinformatics", HEALTH, "EdTech / Education Technology", "NeuroTech / Neuroinformatics"] },
          { name: "Interactive Cinema Hackathon: The Hack Weekend", loc: "London", date: "6-7 Feb", tags: [AI, GAME, "HCI / UX Innovation"] },
          { name: "Girls Who Code Hackathon", loc: "London", date: "8-9 Mar", tags: ["Women in Tech / Diversity"] },
          { name: "CRUK RadNet Hackathon 2027", loc: "London", date: "12-20 Apr", price: "£10,000", perks: ["✈️ Travel", "🏨 Stay"], tags: [HEALTH, "Life Sciences & Biotechnology", "Bioinformatics"] },
        ]},
      ],
    },
    {
      name: "Northern Europe",
      codes: ["ee", "se"],
      countries: [
        { code: "ee", name: "Estonia", events: [
          { name: "Delta Build - Hackathon", loc: "Tartu", date: "29-31 Jan", tags: [DX, OS] },
        ]},
        { code: "se", name: "Sweden", events: [
          { name: "Hack-Nation 8th Global AI Hackathon · Stockholm", loc: "Huddinge", date: "27-28 Feb", price: "US$30,000", tags: [AI, DX, "API & Platform Engineering"] },
        ]},
      ],
    },
    {
      name: "Southern Europe",
      codes: ["cy", "gr", "it", "es"],
      countries: [
        { code: "cy", name: "Cyprus", events: [
          { name: "KINGDOM JAM", loc: "Famagusta", date: "11-13 Dec", tags: [GAME] },
        ]},
        { code: "gr", name: "Greece", events: [
          { name: "HackTheChristmas 2026: AI for Good Hackathon", loc: "Athens", date: "22 Dec", tags: [AI, "Social Impact", "ClimateTech", "Smart Cities"] },
        ]},
        { code: "it", name: "Italy", events: [
          { name: "Hack the Future · Robotics & Physical AI Hackathon · Turin", loc: "Turin", date: "19 Dec", price: "€500", tags: [AI, ROB, HW] },
        ]},
        { code: "es", name: "Spain", events: [
          { name: "Hack Your Gift HackNight powered by Lovable and Hanse", loc: "Barcelona", date: "14 Dec", tags: [AI, DX] },
        ]},
      ],
    },
    {
      name: "Central & Eastern Europe",
      codes: ["bg", "pl", "ro", "tr"],
      countries: [
        { code: "bg", name: "Bulgaria", events: [
          { name: "Devin Hackathon Sofia", loc: "Sofia", date: "23 Jan", tags: [AI, DX] },
        ]},
        { code: "pl", name: "Poland", events: [
          { name: "Codex for GTM Engineering Hackathon - Warsaw", loc: "Warsaw", date: "19 Dec", tags: [AI, "MarTech / AdTech", DX, "API & Platform Engineering"] },
        ]},
        { code: "ro", name: "Romania", events: [
          { name: "Lightning Hackathon: Build for Hospice", loc: "Oradea", date: "19 Dec", tags: ["Social Impact", HEALTH, AI, OS] },
        ]},
        { code: "tr", name: "Türkiye", events: [
          { name: "HKU Game Jam Winter '26", loc: "Gaziantep", date: "4-6 Dec", tags: [GAME] },
          { name: "Cosmopol Hackathon", loc: "Istanbul", date: "12 Dec", tags: ["Blockchain", "Web3"] },
          { name: "Team1 Hackhane #02: AI Hack Night", loc: "Elazığ", date: "12-13 Dec", tags: [AI, "Blockchain", "Web3", GAME] },
        ]},
      ],
    },
    {
      name: "Online / Remote",
      codes: ["online"],
      countries: [
        { code: "online", name: "Online", events: [
          { name: "PICO Space Program: Build with AI Competition", loc: "Online", date: "18 Nov - 1 Feb", price: "US$50,000", perks: ["✈️ Travel", "🏨 Stay"], tags: ["AR / VR / XR", AI, DX, GAME, "Women in Tech / Diversity"] },
        ]},
      ],
    },
  ],
  extraFlags: {
    bg: "flags/bg.svg",
    cy: "flags/cy.svg",
    ee: "flags/ee.svg",
  },
};
