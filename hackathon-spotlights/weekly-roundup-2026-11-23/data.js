const AI = "Artificial Intelligence (AI)", DX = "Developer Tools / DX", HW = "Hardware & Embedded Systems", ROB = "Robotics & Autonomous Systems", GAME = "Gaming & Game Development", SOC = "Social Impact", DS = "Data Science & Analytics", LS = "Life Sciences & Biotechnology", OSS = "Open Source", CYBER = "Cybersecurity", BIO = "Bioinformatics", DEF = "Defense & Security Tech", HEALTH = "HealthTech / Digital Health", CONS = "Construction & Architecture", CITY = "Smart Cities", MOB = "Mobility & Transportation", EDU = "EdTech / Education Technology", FIN = "FinTech";
const ev = (name, loc, date, tags, price, perks) => {
  const e = { name, loc, date };
  if (price) e.price = price;
  if (perks) e.perks = perks;
  e.tags = tags;
  return e;
};

module.exports = {
  week: "SINCE 23 NOV 2026",
  regions: [
    { name: "DACH", codes: ["at", "de", "ch"], countries: [
      { code: "at", name: "Austria", events: [
        ev("START Innsbruck AI Hackathon", "Innsbruck", "12 Dec", [AI, DX], "€300"),
      ]},
      { code: "de", name: "Germany", events: [
        ev("Buildathon Berlin by MongoDB & HYPE", "Berlin", "17 Dec", [AI, DS, DX]),
        ev("AECO Hackathon @BAU 2027", "Munich", "14-17 Jan", [CONS, CITY, "Sustainability", "PropTech"]),
        ev("3 Day Startup 2027", "Vallendar", "22-24 Jan", [AI, EDU, "FoodTech / AgriTech", CONS, "ClimateTech"], "€1,000", ["🏨 Stay"]),
        ev("Feyer Hackathon", "Tübingen", "19-21 Feb", [AI, HW, ROB]),
      ]},
      { code: "ch", name: "Switzerland", events: [
        ev("ETHERLAKEN Sprints · Longevity & Health Edition", "Matten bei Interlaken", "12-14 Mar", [HEALTH, LS, BIO, AI, DS], "CHF 2,000"),
        ev("ETHERLAKEN Sprints · Tourism Edition", "Matten bei Interlaken", "16-18 Apr", [AI, MOB, CITY, DS], "CHF 2,000"),
        ev("ETHERLAKEN Sprints · Future City & Construction Edition", "Matten bei Interlaken", "21-23 May", [CONS, CITY, AI, DS], "CHF 2,000"),
      ]},
    ]},
    { name: "Western Europe", codes: ["fr", "ie", "nl", "gb"], countries: [
      { code: "fr", name: "France", events: [
        ev("The Information Night 2026", "Mulhouse", "3-4 Dec", [DX, "Web3", OSS, SOC]),
        ev("Hypersphere Hackathon: AI Agents for Good", "Toulouse", "12 Dec", [AI, SOC]),
        ev("Paris AI Hackathon - Cybersecurity Edition", "Paris", "12 Dec", [AI, CYBER, DX], "€10,000"),
        ev("NextGen Hackathon", "Nice", "16-18 Dec", [AI, HEALTH, "Sustainability", BIO, MOB], "€10,000"),
      ]},
      { code: "ie", name: "Ireland", events: [
        ev("Dublin Hackathon with Practical AI and Softr", "Dublin", "1 Dec", [AI]),
      ]},
      { code: "nl", name: "Netherlands", events: [
        ev("Osiris Hackathon", "Utrecht", "1 Dec", [OSS, EDU, DX]),
      ]},
      { code: "gb", name: "United Kingdom", events: [
        ev("Adornment Physics: A Hackathon", "London", "3-4 Dec", [HW, "HCI / UX Innovation"], "£1,000"),
        ev("Let's Make Computers Fun: A Cozy Winter Hackathon", "London", "10 Dec", [DX, OSS, AI]),
        ev("From Spreadsheets to Agents: A Finance Leaders' Hackathon", "London", "11 Dec", [AI, FIN]),
        ev("Orchestra Hackathon", "London", "12 Dec", [AI, DX, "Industry 4.0 / Smart Manufacturing"]),
        ev("Algosoup FDE Hackathon", "London", "13 Dec", [AI, DX]),
        ev("Buildathon London by MongoDB & HYPE", "London", "15 Dec", [AI, DX, DS]),
        ev("Christmas Hackathon", "Brighton", "22 Dec", [AI, DX]),
        ev("#GreHacks Crystal Palace", "Beckenham", "30-31 Jan", [SOC, "SportsTech", DS]),
        ev("Oxford Clinical AI Hackathon", "Oxford", "4-6 Feb", [AI, HEALTH, LS]),
      ]},
    ]},
    { name: "Northern Europe", codes: ["no", "se"], countries: [
      { code: "no", name: "Norway", events: [
        ev("Notion X Lovable Buildathon (OsloMet)", "Oslo", "13 Jan", [DX, AI]),
      ]},
      { code: "se", name: "Sweden", events: [
        ev("Örebro Tech Challenge", "Örebro", "3-4 Jan", [AI, GAME, "Energy Systems", DEF]),
      ]},
    ]},
    { name: "Southern Europe", codes: ["gr", "it"], countries: [
      { code: "gr", name: "Greece", events: [
        ev("Christmas Hackathon", "Athens", "23 Dec", [DX, OSS]),
        ev("AI Hackathon Greece 2027", "Spata", "19-21 Mar", [AI, CYBER, FIN, HEALTH, "Accessibility & Assistive Tech"]),
      ]},
      { code: "it", name: "Italy", events: [
        ev("Startup Bunker #2 | Hackers & Founders Milan", "Milan", "15 Dec", [DX, OSS]),
        ev("Sphere Milan 2027", "Milan", "15 Jan", [AI, "MarTech / AdTech"]),
      ]},
    ]},
    { name: "Central & Eastern Europe", codes: ["hu", "pl", "tr"], countries: [
      { code: "hu", name: "Hungary", events: [
        ev("MKIK AI Hackathon", "Budapest", "11 Dec", [AI]),
      ]},
      { code: "pl", name: "Poland", events: [
        ev("Samba TV Hackathon | Warsaw", "Warsaw", "3 Dec", [AI, DS, DX], "US$8,000"),
        ev("Ho Ho Hack: AI Safety & Agentic AI Hackathon", "Warsaw", "12 Dec", [AI, CYBER, DX]),
      ]},
      { code: "tr", name: "Türkiye", events: [
        ev("YTU Startup House & Meta Student Hackathon", "Istanbul", "4-6 Dec", [AI, DX, OSS], "US$6,000"),
      ]},
    ]},
  ],
  extraFlags: {},
};
