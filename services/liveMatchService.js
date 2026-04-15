import axios from "axios";

export const getLiveMatches = async () => {
  try {
    const apiKey = (process.env.CRIC_API_KEY || "").trim();

    console.log("CRIC_API_KEY:", JSON.stringify(apiKey));
    console.log("CRIC_API_KEY length:", apiKey.length);

    const url = `https://api.cricapi.com/v1/currentMatches?apikey=${apiKey}&offset=0`;
    console.log("LIVE API URL:", url);

    const response = await axios.get(url);

    console.log("FULL LIVE API RESPONSE:");
    console.log(JSON.stringify(response.data, null, 2));

    if (!response.data || !response.data.data) {
      return [];
    }

    return response.data.data;
  } catch (error) {
    console.log("LIVE API ERROR:", error.message);

    if (error.response?.data) {
      console.log("LIVE API ERROR DATA:", error.response.data);
    }

    return [];
  }
};

export const getIplLiveMatches = async () => {
  const matches = await getLiveMatches();

  console.log("ALL MATCHES COUNT:", matches.length);

  return matches.filter((match) => {
    const name = (match.name || "").toLowerCase();
    const series = (match.series || "").toLowerCase();

    return (
      name.includes("ipl") ||
      name.includes("indian premier league") ||
      series.includes("ipl") ||
      series.includes("indian premier league") ||
      name.includes("royal challengers") ||
      name.includes("super kings") ||
      name.includes("super giants") ||
      name.includes("mumbai indians") ||
      name.includes("sunrisers") ||
      name.includes("punjab kings") ||
      name.includes("kolkata knight riders") ||
      name.includes("rajasthan royals") ||
      name.includes("delhi capitals") ||
      name.includes("gujarat titans")
    );
  });
};

export const formatLiveMatch = (match) => {
  if (!match) return null;

  const teamA = match.teams?.[0] || match.teamInfo?.[0]?.name || "Team A";
  const teamB = match.teams?.[1] || match.teamInfo?.[1]?.name || "Team B";

  const scoreList = Array.isArray(match.score) ? match.score : [];

  const formatScore = (item) =>
    `${item.r || 0}/${item.w || 0} (${item.o || 0} ov)`;

  let teamAScore = "Yet to bat";
  let teamBScore = "Yet to bat";

  const normalize = (text) => (text || "").toLowerCase().trim();

  const findScoreForTeam = (teamName) => {
    return scoreList.find((item) =>
      normalize(item.inning).includes(normalize(teamName))
    );
  };

  const scoreA = findScoreForTeam(teamA);
  const scoreB = findScoreForTeam(teamB);

  if (scoreA) teamAScore = formatScore(scoreA);
  if (scoreB) teamBScore = formatScore(scoreB);

  // je sirf 1 hi score entry aa, oh jis team di inning aa usi nu assign karo
  if (scoreList.length === 1) {
    const onlyScore = scoreList[0];
    const inningText = normalize(onlyScore.inning);

    if (inningText.includes(normalize(teamA))) {
      teamAScore = formatScore(onlyScore);
      teamBScore = "Yet to bat";
    } else if (inningText.includes(normalize(teamB))) {
      teamBScore = formatScore(onlyScore);
      teamAScore = "Yet to bat";
    }
  }

  return {
    name: match.name || "",
    venue: match.venue || "Venue not available",
    status: match.status || "Live",
    toss: match.tossWinner
      ? `${match.tossWinner} won the toss`
      : "Toss info not available",
    teamA,
    teamB,
    teamAScore,
    teamBScore
  };
};