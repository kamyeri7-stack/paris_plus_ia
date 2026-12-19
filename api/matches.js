const API_KEY = process.env.API_SPORTS_KEY || 'e9311ea0a1adb659b0871d0075a4c334';

// 10 grands championnats D1 & D2 d'Europe + compétitions internationales
const ALLOWED_FOOTBALL_LEAGUES = new Set([
  39, 40,   // Premier League & Championship (Angleterre)
  140, 141, // La Liga & Segunda (Espagne)
  135, 136, // Serie A & Serie B (Italie)
  78, 79,   // Bundesliga & 2. Bundesliga (Allemagne)
  61, 62,   // Ligue 1 & Ligue 2 (France)
  94, 95,   // Liga Portugal & Liga 2 (Portugal)
  88, 89,   // Eredivisie & Eerste Divisie (Pays-Bas)
  144, 145, // Jupiler Pro League & Challenger Pro (Belgique)
  203, 204, // Süper Lig & 1. Lig (Turquie)
  179, 180, // Scottish Premiership & Championship (Écosse)
  2, 3, 848, 1, 4, 9, 6 // UCL, UEL, UECL, Coupe du Monde, Euro, Copa America, CAN
]);

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const today = new Date().toISOString().split('T')[0];

  try {
    const [footRes, basketRes, hockeyRes] = await Promise.allSettled([
      fetch(`https://v3.football.api-sports.io/fixtures?date=${today}`, {
        headers: { 'x-apisports-key': API_KEY }
      }).then(r => r.json()),
      fetch(`https://v1.basketball.api-sports.io/games?date=${today}`, {
        headers: { 'x-apisports-key': API_KEY }
      }).then(r => r.json()),
      fetch(`https://v1.hockey.api-sports.io/games?date=${today}`, {
        headers: { 'x-apisports-key': API_KEY }
      }).then(r => r.json())
    ]);

    const matches = [];

    if (footRes.status === 'fulfilled' && Array.isArray(footRes.value.response)) {
      const filtered = footRes.value.response
        .filter(item => ALLOWED_FOOTBALL_LEAGUES.has(item.league?.id))
        .slice(0, 40);
      for (const item of filtered) {
        matches.push({
          id: `fb-${item.fixture.id}`,
          sport: 'Football',
          league: item.league.name,
          country: item.league.country || 'International',
          home: item.teams.home.name,
          away: item.teams.away.name,
          date: item.fixture.date,
          status: item.fixture.status.short
        });
      }
    }

    if (basketRes.status === 'fulfilled' && Array.isArray(basketRes.value.response)) {
      for (const item of basketRes.value.response.slice(0, 12)) {
        matches.push({
          id: `bk-${item.id}`,
          sport: 'Basketball',
          league: item.league?.name || 'Basketball Pro',
          country: item.country?.name || 'International',
          home: item.teams?.home?.name || 'Home',
          away: item.teams?.away?.name || 'Away',
          date: item.date,
          status: item.status?.short || 'NS'
        });
      }
    }

    if (hockeyRes.status === 'fulfilled' && Array.isArray(hockeyRes.value.response)) {
      for (const item of hockeyRes.value.response.slice(0, 12)) {
        matches.push({
          id: `hk-${item.id}`,
          sport: 'Hockey',
          league: item.league?.name || 'Hockey Pro',
          country: item.country?.name || 'International',
          home: item.teams?.home?.name || 'Home',
          away: item.teams?.away?.name || 'Away',
          date: item.date,
          status: item.status?.short || 'NS'
        });
      }
    }

    return res.status(200).json({
      success: true,
      date: today,
      updatedAt: new Date().toISOString(),
      count: matches.length,
      matches
    });
  } catch (err) {
    return res.status(200).json({
      success: false,
      date: today,
      updatedAt: new Date().toISOString(),
      count: 0,
      matches: [],
      error: err.message
    });
  }
};
