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
          contributionDays { date contributionCount }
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
const calendar = result.data.user.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap(week =>
  week.contributionDays.map(day => ({
    date: day.date,
    count: day.contributionCount
  }))
);
const fs = await import("node:fs");
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/contributions.json", JSON.stringify({
  username,
  totalContributions: calendar.totalContributions,
  generatedAt: new Date().toISOString(),
  days
}, null, 2));
console.log(`Saved ${days.length} days and ${calendar.totalContributions} contributions.`);
