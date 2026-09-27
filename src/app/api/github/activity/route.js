import { NextResponse } from 'next/server';

// Public/Authenticated GitHub activity for the portfolio.
// Cached for 15 minutes to stay well within GitHub limits.
const REVALIDATE_SECONDS = 900;
const USERNAME = process.env.GITHUB_USERNAME || 'gauravbhindwar';

function githubHeaders() {
  const headers = { 
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-github-client'
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `token ${token}`;
  }
  return headers;
}

export async function GET() {
  try {
    const reposEndpoint = process.env.GITHUB_TOKEN
      ? 'https://api.github.com/user/repos?affiliation=owner&sort=pushed&direction=desc&per_page=30'
      : `https://api.github.com/users/${USERNAME}/repos?sort=pushed&direction=desc&per_page=30`;

    const [eventsRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${USERNAME}/events/public?per_page=30`, {
        headers: githubHeaders(),
        next: { revalidate: REVALIDATE_SECONDS },
      }),
      fetch(reposEndpoint, {
        headers: githubHeaders(),
        next: { revalidate: REVALIDATE_SECONDS },
      }),
    ]);

    if (!eventsRes.ok && !reposRes.ok) {
      console.error('GitHub API error:', eventsRes.status, reposRes.status);
      return NextResponse.json({ commits: [], repos: [], error: true }, {
        headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=600' },
      });
    }

    const events = eventsRes.ok ? await eventsRes.json() : [];
    const repos = reposRes.ok ? await reposRes.json() : [];

    // Extract push commits directly
    const pushEvents = (Array.isArray(events) ? events : [])
      .filter((e) => e.type === 'PushEvent' && e.payload?.head)
      .slice(0, 10);

    const commitDetails = await Promise.all(
      pushEvents.map((event) =>
        fetch(`https://api.github.com/repos/${event.repo.name}/commits/${event.payload.head}`, {
          headers: githubHeaders(),
          next: { revalidate: REVALIDATE_SECONDS },
        })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    );

    const commits = pushEvents
      .map((event, i) => {
        const detail = commitDetails[i];
        const embedded = event.payload?.commits?.[event.payload.commits.length - 1];
        const message = detail?.commit?.message || embedded?.message;
        if (!message) return null;
        const repoName = event.repo?.name?.split('/')?.[1] || event.repo?.name;
        return {
          repo: repoName,
          repoFull: event.repo?.name,
          sha: event.payload.head.slice(0, 7),
          message: message.split('\n')[0].slice(0, 120),
          url: `https://github.com/${event.repo.name}/commit/${event.payload.head}`,
          date: event.created_at,
        };
      })
      .filter(Boolean);

    // Filter and prioritize high-value non-fork repositories
    const priorityNames = ['droidhost', 'turnstile', 'mentorlink', 'filetrans', 'campusconnect', 'mailman'];

    const workingOn = (Array.isArray(repos) ? repos : [])
      .filter((r) => !r.fork && !r.archived && r.name !== 'gauravbhindwar' && r.name !== 'gauravkumar')
      .sort((a, b) => {
        const aPri = priorityNames.indexOf(a.name.toLowerCase());
        const bPri = priorityNames.indexOf(b.name.toLowerCase());
        if (aPri !== -1 && bPri === -1) return -1;
        if (bPri !== -1 && aPri === -1) return 1;
        if (aPri !== -1 && bPri !== -1) return aPri - bPri;
        return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime();
      })
      .slice(0, 8)
      .map((r) => ({
        name: r.name,
        description: r.description || (r.name === 'droidhost' ? 'Turn your Android phone into an ARM64 Linux production server with Docker' : ''),
        url: r.html_url,
        language: r.language,
        stars: r.stargazers_count,
        pushedAt: r.pushed_at,
        isPrivate: r.private,
      }));

    return NextResponse.json(
      { commits, repos: workingOn, username: USERNAME, updatedAt: new Date().toISOString() },
      { headers: { 'Cache-Control': 's-maxage=900, stale-while-revalidate=1800' } }
    );
  } catch (error) {
    console.error('Error fetching GitHub activity:', error);
    return NextResponse.json({ commits: [], repos: [], error: true }, { status: 200 });
  }
}
