const AI = "Artificial Intelligence (AI)";
const DX = "Developer Tools / DX";
const API = "API & Platform Engineering";
const DEVOPS = "DevOps & Cloud Computing";
const HCI = "HCI / UX Innovation";
const MKT = "MarTech / AdTech";
const DATA = "Data Science & Analytics";
const GAME = "Gaming & Game Development";

module.exports = {
  week: "SINCE 7 DEC 2026",
  regions: [
    {
      name: "DACH",
      codes: ["de"],
      countries: [
        { code: "de", name: "Germany", events: [
          { name: "Hack Your Context", loc: "Hürth", date: "30 Jan", tags: [AI, "Women in Tech / Diversity", DX] },
          { name: "Draki Pink Hackathon III", loc: "Berlin", date: "27 Feb", tags: [AI, DX, HCI] },
        ]},
      ],
    },
    {
      name: "Western Europe",
      codes: ["fr", "nl", "gb"],
      countries: [
        { code: "fr", name: "France", events: [
          { name: "Kaoly Hackathon", loc: "Paris", date: "19 Dec", tags: [AI, DX] },
          { name: "AI x Finance Sciences Po Paris Hackathon", loc: "Paris", date: "12-13 Jan", tags: [AI, "FinTech"] },
          { name: "Music Technology Hackathon Paris", loc: "Paris", date: "6-7 Mar", tags: [HCI] },
        ]},
        { code: "nl", name: "Netherlands", events: [
          { name: "Buildathon Amsterdam by MongoDB & HYPE", loc: "Amsterdam", date: "27 Jan", tags: [AI, DX, DATA] },
        ]},
        { code: "gb", name: "United Kingdom", events: [
          { name: "Pre-Christmas Hack & Founders Meetup", loc: "London", date: "16 Dec", tags: [AI, DX, API, DEVOPS] },
          { name: "Voice Agent Hackathon", loc: "Edinburgh", date: "21 Jan", tags: [AI] },
          { name: "AI GTM Hackathon London", loc: "London", date: "23 Jan", tags: [AI, MKT] },
          { name: "Hackbridge × neXus AI Hackathon", loc: "Cambridge", date: "23-24 Jan", tags: [AI] },
          { name: "Draki Pink Hackathon II", loc: "London", date: "20 Feb", tags: [AI, DX, HCI] },
          { name: "HackLancs", loc: "Lancaster", date: "6 Mar", tags: [DX, "Open Source", "Hardware & Embedded Systems", GAME] },
        ]},
      ],
    },
    {
      name: "Northern Europe",
      codes: ["dk", "fi", "se"],
      countries: [
        { code: "dk", name: "Denmark", events: [
          { name: "QA/Test Hackathon with AI – Let’s Build, Learn & Share!", loc: "Copenhagen", date: "20 Jan", tags: [AI, DX] },
          { name: "OMV Hackathon Vol. 1", loc: "Copenhagen", date: "22-24 Jan", tags: [MKT, "Retail & E-Commerce", DX] },
          { name: "AEC Hackathon @ BLOXHUB", loc: "Copenhagen", date: "5-7 Mar", tags: ["Construction & Architecture", "Smart Cities", "Sustainability", AI] },
        ]},
        { code: "fi", name: "Finland", events: [
          { name: "Codex Community Hack Night – Helsinki", loc: "Helsinki", date: "16 Dec", tags: [AI, DX] },
        ]},
        { code: "se", name: "Sweden", events: [
          { name: "Buildathon Stockholm by MongoDB & HYPE", loc: "Stockholm", date: "29 Jan", tags: [AI, DX] },
        ]},
      ],
    },
    {
      name: "Southern Europe",
      codes: ["it", "pt", "si", "es"],
      countries: [
        { code: "it", name: "Italy", events: [
          { name: "Lexroom Sales Hackathon", loc: "Milan", date: "17 Dec", tags: ["LegalTech / Legal AI", MKT] },
          { name: "CER Arena – GDG Brescia & EffAI Hackathon", loc: "Darfo Boario Terme", date: "19-20 Dec", tags: [AI, "Energy Systems", "Sustainability", DEVOPS, "Smart Cities"] },
          { name: "Draki Pink Hackathon", loc: "Milan", date: "6 Mar", tags: [AI, DX] },
        ]},
        { code: "pt", name: "Portugal", events: [
          { name: "Build & Pitch: No-Code Hackathon", loc: "Coimbra", date: "16 Dec", tags: [AI, DX] },
        ]},
        { code: "si", name: "Slovenia", events: [
          { name: "500 x DDD 12-Hour B2B App Hackathon", loc: "Ljubljana", date: "23 Jan", tags: [AI, "FinTech", API, DX] },
        ]},
        { code: "es", name: "Spain", events: [
          { name: "BeyondCode Hackathon 2027", loc: "Fuenlabrada", date: "8-12 Feb", tags: ["Robotics & Autonomous Systems", AI, "Cybersecurity"] },
          { name: "Grok Build Hackathon Alicante", loc: "Alicante", date: "20 Feb", tags: [AI, DX] },
          { name: "Open Gateway Hackathon", loc: "Barcelona", date: "2-3 Mar", price: "€25,000", tags: ["Telecommunications", API] },
        ]},
      ],
    },
    {
      name: "Central & Eastern Europe",
      codes: ["pl", "tr"],
      countries: [
        { code: "pl", name: "Poland", events: [
          { name: "Reunion Hackathon", loc: "Warsaw", date: "5-7 Feb", tags: [AI, "GovTech / Public Sector"] },
        ]},
        { code: "tr", name: "Türkiye", events: [
          { name: "Quest Jam", loc: "Istanbul", date: "18-20 Dec", tags: [GAME] },
          { name: "Eskişehir Game Jam", loc: "Eskişehir", date: "20 Dec", tags: [GAME] },
          { name: "Global Game Jam Antalya", loc: "Antalya", date: "29-31 Jan", tags: [GAME] },
        ]},
      ],
    },
    {
      name: "Online / Remote",
      codes: ["online"],
      countries: [
        { code: "online", name: "Online", events: [
          { name: "BTÜ Evredot Game Jam", loc: "Online", date: "18-20 Dec", tags: [GAME] },
          { name: "AI4Life Hackathon - Season One", loc: "Online", date: "13-14 Jan", tags: [AI, "Bioinformatics", "Life Sciences & Biotechnology", "HealthTech / Digital Health"] },
          { name: "MongoDB Virtual Developer Day: AI in Practice with Anthropic", loc: "Online", date: "29 Jan", tags: [AI, DX, DATA] },
        ]},
      ],
    },
  ],
  extraFlags: {
    si: "flags/si.svg",
  },
};
