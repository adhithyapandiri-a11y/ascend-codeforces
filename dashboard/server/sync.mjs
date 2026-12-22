const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const handle = "adhithyapandiri";
export async function sync(previous = {}) {
  const errors = [],
    result = { ...previous };
  const urls = {
    submissions: "user.status?handle=" + handle,
    ratings: "user.rating?handle=" + handle,
    contests: "contest.list",
    problems: "problemset.problems",
  };
  for (const [key, url] of Object.entries(urls)) {
    if (key === "problems" && (previous.catalogAt || 0) > Date.now() - 86400000)
      continue;
    try {
      const r = await fetch("https://codeforces.com/api/" + url, {
        signal: AbortSignal.timeout(12000),
      });
      const data = await r.json();
      if (data.status !== "OK") throw Error(data.comment);
      let rows = data.result;
      if (key === "problems") {
        rows = rows.problems
          .filter((p) => p.contestId && p.type === "PROGRAMMING")
          .map(({ contestId, index, name, tags, rating }) => ({
            id: contestId + index,
            name,
            tags,
            rating,
          }));
        result.catalogAt = Date.now();
      }
      if (key === "contests")
        rows = rows
          .filter((c) => c.phase === "BEFORE" || c.phase === "CODING")
          .reverse();
      if (key === "submissions")
        rows = rows.map(
          ({
            id,
            problem: p,
            creationTimeSeconds: t,
            verdict,
            programmingLanguage: lang,
            author,
            relativeTimeSeconds: elapsed,
          }) => ({
            id,
            pid: p.contestId + p.index,
            name: p.name,
            tags: p.tags,
            rating: p.rating,
            t,
            verdict,
            lang,
            official: author.participantType === "CONTESTANT",
            elapsed,
          }),
        );
      result[key] = rows;
    } catch (e) {
      errors.push(key);
      console.error(key, e.message);
    }
    await wait(1150);
  }
  if (!errors.length) result.synced = Date.now();
  return { ...result, errors };
}
