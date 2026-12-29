// Reads public profile numbers from the GitHub API and saves them to data/activity.json.
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const DAY = 864e5;

async function ask(token, query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'profile-art' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API answered ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
}

const DAYS = 'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}';

export async function fetchActivity(login, token) {
  const { user } = await ask(token, `query($login:String!){user(login:$login){contributionsCollection{contributionYears ${DAYS}}}}`, { login });
  const now = user.contributionsCollection;
  const week = now.contributionCalendar.weeks.flatMap((w) => w.contributionDays);

  // Every year the account has been active, for the all-time total and the streaks.
  const count = new Map();
  for (const year of now.contributionYears) {
    const { user: u } = await ask(token, `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){${DAYS}}}}`, { login, from: `${year}-01-01T00:00:00Z`, to: `${year}-12-31T23:59:59Z` });
    for (const w of u.contributionsCollection.contributionCalendar.weeks) for (const d of w.contributionDays) if (d.date.startsWith(String(year))) count.set(d.date, d.contributionCount);
  }

  const languages = {};
  for (let after = null; ;) {
    const { user: u } = await ask(token, 'query($login:String!,$after:String){user(login:$login){repositories(first:100,after:$after,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){pageInfo{hasNextPage endCursor}nodes{primaryLanguage{name}}}}}', { login, after });
    for (const r of u.repositories.nodes) if (r.primaryLanguage) languages[r.primaryLanguage.name] = (languages[r.primaryLanguage.name] ?? 0) + 1;
    if (!u.repositories.pageInfo.hasNextPage) break;
    after = u.repositories.pageInfo.endCursor;
  }
  return summarise(week, now.contributionCalendar.totalContributions, count, languages);
}

export function summarise(week, lastYear, count, languages) {
  const today = week[week.length - 1].date;
  const dates = [...count.keys()].filter((d) => d <= today).sort();
  const first = dates.find((d) => count.get(d) > 0) ?? today;
  let longest = 0, run = 0, allTime = 0;
  for (const d of dates) { const c = count.get(d); allTime += c; run = c > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  // Today still counts as open: a streak is only broken once a full day has passed.
  let current = 0;
  let t = new Date(today + 'T00:00:00Z').getTime();
  const at = (ms) => count.get(new Date(ms).toISOString().slice(0, 10)) ?? 0;
  if (!at(t)) t -= DAY;
  for (; at(t) > 0; t -= DAY) current++;
  return {
    updated: today, lastYear, allTime, longest, current,
    since: new Date(first + 'T00:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }),
    start: week[0].date, levels: week.map((d) => LEVEL[d.contributionLevel] ?? 0), languages,
  };
}
