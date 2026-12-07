const username = "amanjha-x07";
const token = process.env.GITHUB_TOKEN;

if (!token) throw new Error("GITHUB_TOKEN is missing");

const to = new Date();
const from = new Date(to);
from.setUTCFullYear(from.getUTCFullYear() - 1);

const iso = date => date.toISOString();

const query = `
query {
  user(login: "${username}") {
    contributionsCollection(from: "${iso(from)}", to: "${iso(to)}") {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
          }
        }
      }
    }
  }
}`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ query })
});

const result = await response.json();

if (!response.ok || result.errors || !result.data?.user) {
  throw new Error(JSON.stringify(result.errors || result));
}

const calendar =
  result.data.user.contributionsCollection.contributionCalendar;

const weeks = calendar.weeks;
const days = weeks.flatMap(week => week.contributionDays);
const max = Math.max(1, ...days.map(day => day.contributionCount));

const W = 1600;
const H = 900;
const svg = [];

const add = value => svg.push(value);

add(`
<svg xmlns="http://www.w3.org/2000/svg"
 width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <linearGradient id="bg" x2="0" y2="1">
    <stop stop-color="#10070b"/>
    <stop offset="1" stop-color="#020203"/>
  </linearGradient>
  <linearGradient id="gold" x2="1" y2="1">
    <stop stop-color="#fff0a0"/>
    <stop offset="1" stop-color="#ff8b12"/>
  </linearGradient>
  <linearGradient id="red" x2="1" y2="1">
    <stop stop-color="#ff6545"/>
    <stop offset="1" stop-color="#790719"/>
  </linearGradient>
  <filter id="glow">
    <feGaussianBlur stdDeviation="4" result="blur"/>
    <feMerge>
      <feMergeNode in="blur"/>
      <feMergeNode in="SourceGraphic"/>
    </feMerge>
  </filter>
</defs>

<rect width="1600" height="900" rx="25" fill="url(#bg)"/>
<rect x="12" y="12" width="1576" height="876"
 rx="24" fill="none" stroke="#a52b24" stroke-width="2"/>

<text x="65" y="105" fill="#fff" font-size="54"
 font-weight="bold" font-family="Arial">GITHUB CITY</text>

<text x="68" y="145" fill="#ffb52e"
 font-size="22" font-family="Arial">
BUILD • COMMIT • GROW
</text>

<text x="1110" y="85" fill="#ffbd43"
 font-size="22" font-family="Arial">
TOTAL CONTRIBUTIONS
</text>

<text x="1110" y="140" fill="url(#gold)"
 font-size="48" font-weight="bold" font-family="Arial">
${calendar.totalContributions.toLocaleString("en-US")}
</text>

<path d="M0 570 L1600 570 L1600 900 L0 900Z"
 fill="#090609"/>
`);


// Futuristic skyline
for (let i = 0; i < 38; i++) {
  const x = 18 + i * 42;
  const width = 27 + (i % 3) * 5;
  const height = 100 + ((i * 47) % 190);
  const y = 555 - height;
  const color = i % 2 ? "#ff3b2c" : "#ffad20";

  add(`
  <rect x="${x}" y="${y}" width="${width}"
   height="${height}" fill="#10090d"
   stroke="${color}" stroke-width="2"/>

  <path d="M${x} ${y} l${width / 2} -12
   l${width / 2} 12"
   fill="none" stroke="${color}"
   stroke-width="3" filter="url(#glow)"/>
  `);

  for (let wy = y + 20; wy < 550; wy += 24) {
    for (let wx = x + 7; wx < x + width - 3; wx += 12) {
      add(`
      <rect x="${wx}" y="${wy}" width="4" height="8"
       fill="${color}" opacity=".9"/>
      `);
    }
  }
}

add(`
<path d="M0 565 Q800 620 1600 565"
 fill="none" stroke="#ff7a16"
 stroke-width="5" filter="url(#glow)"/>

<text x="800" y="625" text-anchor="middle"
 fill="#ffc45b" font-size="25"
 letter-spacing="5" font-family="Arial">
MY CONTRIBUTION SKYLINE
</text>
`);


// 3D contribution buildings
const startX = 100;
const startY = 700;
const gapX = 27;
const gapY = 19;

for (let w = 0; w < weeks.length; w++) {
  for (let d = 0; d < weeks[w].contributionDays.length; d++) {
    const count = weeks[w].contributionDays[d].contributionCount;
    const level = count === 0
      ? 0
      : Math.max(1, Math.ceil((count / max) * 5));

    const x = startX + w * gapX + d * 3;
    const y = startY + d * gapY;
    const height = 7 + level * 13;

    const color = level >= 4
      ? "#ff3328"
      : level >= 2
      ? "#ff9c19"
      : level === 1
      ? "#a94b17"
      : "#28151a";

    add(`
    <polygon points="
      ${x},${y-height}
      ${x+10},${y-height-6}
      ${x+20},${y-height}
      ${x+10},${y-height+6}"
      fill="#ffd15a"/>

    <polygon points="
      ${x},${y-height}
      ${x+10},${y-height+6}
      ${x+10},${y+6}
      ${x},${y}"
      fill="${color}"/>

    <polygon points="
      ${x+10},${y-height+6}
      ${x+20},${y-height}
      ${x+20},${y}
      ${x+10},${y+6}"
      fill="#68121b"/>
    `);
  }
}

add(`
<path d="M70 850 H1530"
 stroke="#ff941a" stroke-width="3"
 filter="url(#glow)"/>

<text x="800" y="880" text-anchor="middle"
 fill="#ffc45b" font-size="20"
 font-family="Arial">
KEEP CODING • KEEP LEARNING • KEEP GROWING
</text>
</svg>
`);

await import("node:fs").then(fs => {
  fs.mkdirSync("dist", { recursive: true });
  fs.writeFileSync(
    "dist/contribution-city-3d.svg",
    svg.join("")
  );
});

console.log("3D Contribution City generated!");
