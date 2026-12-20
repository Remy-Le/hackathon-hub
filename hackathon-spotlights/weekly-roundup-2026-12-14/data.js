const AI = "Artificial Intelligence (AI)";
const DX = "Developer Tools / DX";
const DATA = "Data Science & Analytics";
const HW = "Hardware & Embedded Systems";
const GAME = "Gaming & Game Development";

module.exports = {
  week: "SINCE 14 DEC 2026",
  regions: [
    { name: "DACH", codes: ["de", "at", "ch"], countries: [
      { code: "at", name: "Austria", events: [
        { name: "Emotion in Motion: Linz Chapter", loc: "Linz", date: "16 Jan", price: "US$14,000", tags: ["Robotics & Autonomous Systems", HW, AI, "Internet of Things (IoT)"] },
      ]},
      { code: "de", name: "Germany", events: [
        { name: "Legal AI Buildathon", loc: "Hamburg", date: "13 Jan", tags: [AI, "LegalTech / Legal AI"] },
        { name: "Wearables Hackathon", loc: "Berlin", date: "6 Feb", tags: [HW, AI, "HealthTech / Digital Health", "Internet of Things (IoT)", "Life Sciences & Biotechnology"] },
        { name: "Vibe Hackathon Cologne", loc: "Cologne", date: "26-28 Feb", tags: [AI, "Open Source"] },
        { name: "Black Forest Hackathon SMART ENERGY", loc: "Offenburg", date: "12-14 Mar", price: "€6,000", tags: ["Energy Systems", "CleanTech", "Sustainability", "Smart Cities", AI] },
      ]},
      { code: "ch", name: "Switzerland", events: [
        { name: "Hack Apertus Davos", loc: "Davos", date: "2-3 Mar", price: "CHF 7,000", perks: ["✈️ Travel"], tags: [AI, "Open Source", DATA] },
        { name: "Hack4SocialGood 2027 (H4SG-27)", loc: "Bern", date: "28-29 May", tags: ["Social Impact", "Accessibility & Assistive Tech", DATA, "Open Source", "EdTech / Education Technology"] },
      ]},
    ]},
    { name: "Western Europe", codes: ["fr", "nl", "be", "ie", "gb"], countries: [
      { code: "fr", name: "France", events: [
        { name: "Grafana & Friends France: Paris Hack Night", loc: "Paris", date: "21 Jan", tags: ["DevOps & Cloud Computing", AI, DX, "Open Source"] },
        { name: "Shiplog x Customer.io: Customer Lifecycle Hackathon", loc: "Paris", date: "27 Jan", tags: ["MarTech / AdTech", DATA, AI] },
        { name: "Wehack Hackathon · First Edition in Marseille", loc: "Marseille", date: "19-20 Feb", tags: [DX, "Social Impact"] },
      ]},
      { code: "nl", name: "Netherlands", events: [
        { name: "Grok Build Hackathon The Hague", loc: "The Hague", date: "14-15 Jan", tags: [AI, DX] },
        { name: "ESA XR Hackathon 2027", loc: "Noordwijk", date: "1 Mar - 30 Apr", perks: ["✈️ Travel"], tags: ["AR / VR / XR", "SpaceTech / Aerospace", "Digital Twins", GAME, AI] },
        { name: "OneGov Hackathon Series - Edition #4", loc: "The Hague", date: "10-11 Mar", tags: ["GovTech / Public Sector", AI, DATA] },
        { name: "AI Hackathon 2027", loc: "Enschede", date: "14-16 Apr", tags: [AI, "EdTech / Education Technology", "Social Impact"] },
      ]},
      { code: "gb", name: "United Kingdom", events: [
        { name: "Lovable Hackathon with LSE Generate and YFL", loc: "London", date: "14 Jan", tags: [AI, DX] },
        { name: "Builders Hackathon", loc: "London", date: "16 Jan", tags: ["Retail & E-Commerce", DX, AI] },
        { name: "Vibecoding Penthouse Game Jam #3", loc: "London", date: "16 Jan", tags: [GAME, AI, "Life Sciences & Biotechnology"] },
        { name: "Cambridge AI Build Sprint", loc: "Cambridge", date: "17-20 Jan", tags: [AI, DATA, "HealthTech / Digital Health", "Bioinformatics", "Life Sciences & Biotechnology"] },
        { name: "The Hardware Hackathon: Edition 2", loc: "Oxford", date: "23-24 Jan", price: "£1,000", tags: ["Robotics & Autonomous Systems", HW, "Internet of Things (IoT)"] },
        { name: "Hack the Gap", loc: "Bristol", date: "27 Jan", tags: [AI, DATA, "Women in Tech / Diversity", "Social Impact"] },
        { name: "Hack for Humanity 2027", loc: "Leeds", date: "2 Feb", tags: [AI, "Smart Cities", "Social Impact"] },
        { name: "Imperial AI Ventures Hackathon", loc: "London", date: "5-7 Feb", price: "5,000", tags: [AI] },
        { name: "UCL Computer Science All-Girls Hackathon 2027", loc: "London", date: "16 Feb", tags: ["Women in Tech / Diversity", "EdTech / Education Technology"] },
        { name: "HackEd Norwich 2027", loc: "Norwich", date: "22-24 Feb", tags: ["Social Impact", "EdTech / Education Technology", HW, "HRTech"] },
        { name: "ScholarTHON: Rethinking Authority and Encoding Community Values", loc: "London", date: "22-23 Feb", tags: ["Digital Humanities", "Open Source", DATA] },
        { name: "Agents & APIs Hackathon London - Postman x Claude", loc: "London", date: "27 Feb", price: "£11,700", tags: [AI, "API & Platform Engineering", DX] },
        { name: "ExeHacks 2027", loc: "Exeter", date: "6-7 Mar", tags: [AI, DX, "Open Source"] },
        { name: "AI London 2027: Hackathon + Conference", loc: "London", date: "12-14 Mar", tags: [AI] },
        { name: "KentHackIt 2027", loc: "Canterbury", date: "17-18 Apr", tags: [DX, "Open Source", "Social Impact"] },
      ]},
    ]},
    { name: "Northern Europe", codes: ["se", "no", "dk", "fi"], countries: [
      { code: "se", name: "Sweden", events: [
        { name: "BUILD ARENA Hackathon 2027", loc: "Solna", date: "3-4 Feb", perks: ["🏨 Stay"], tags: [AI, "FinTech", "Telecommunications", DX] },
      ]},
    ]},
    { name: "Southern Europe", codes: ["es", "pt", "it", "gr"], countries: [
      { code: "it", name: "Italy", events: [
        { name: "Health AI Labs, by SIIAM, Road to Harvard Hackathon #1 of 3", loc: "Rome", date: "17 Jan", tags: [AI, "HealthTech / Digital Health", "Life Sciences & Biotechnology"] },
        { name: "SIBILLA – AI Agents for Salerno", loc: "Salerno", date: "19-20 Feb", tags: [AI, "Open Source", "Smart Cities", "Mobility & Transportation"] },
      ]},
      { code: "es", name: "Spain", events: [
        { name: "Buildathon · Create an AI Tool for Your Business", loc: "Barcelona", date: "27 Jan", tags: [AI, DX] },
        { name: "Techstars Startup Weekend Valencia", loc: "Valencia", date: "19-21 Feb", tags: [AI, "GovTech / Public Sector"] },
      ]},
    ]},
    { name: "Central & Eastern Europe", codes: ["pl", "cz", "hu", "ro", "tr"], countries: [
      { code: "tr", name: "Türkiye", events: [
        { name: "HSD DPU Game Jam 2026", loc: "Kütahya", date: "25-27 Dec", tags: [GAME] },
      ]},
    ]},
  ],
  extraFlags: {},
};
