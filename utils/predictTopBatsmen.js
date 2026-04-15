const getNumber = (...values) => {
  for (const value of values) {
    const n = Number(value);
    if (!Number.isNaN(n) && value !== undefined && value !== null && value !== "") {
      return n;
    }
  }
  return 0;
};

const getString = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }
  return "";
};

export const predictTopBatsmen = (players) => {
  const predicted = players.map((player) => {
    const name = getString(
      player.name,
      player.player_name,
      player.player,
      player.Player,
      player.batter
    );

    const team = getString(
      player.team,
      player.Team,
      player.franchise,
      player.team_name
    );

    const runs = getNumber(
      player.runs,
      player.total_runs,
      player.Runs
    );

    const average = getNumber(
      player.average,
      player.avg,
      player.Average
    );

    const strikeRate = getNumber(
      player.strike_rate,
      player.strikerate,
      player.sr,
      player.StrikeRate
    );

    const fifties = getNumber(
      player.fifties,
      player["50s"],
      player.half_centuries
    );

    const hundreds = getNumber(
      player.hundreds,
      player["100s"],
      player.centuries
    );

    const predictionScore =
      runs * 0.5 +
      average * 0.2 +
      strikeRate * 0.2 +
      fifties * 10 +
      hundreds * 25;

    return {
      name,
      team,
      role: "Batter",
      totalRuns: runs,
      average,
      strikeRate,
      fifties,
      hundreds,
      predictionScore: Math.round(predictionScore)
    };
  });

  return predicted
    .filter((p) => p.name && p.totalRuns > 0)
    .sort((a, b) => b.predictionScore - a.predictionScore)
    .slice(0, 6);
};