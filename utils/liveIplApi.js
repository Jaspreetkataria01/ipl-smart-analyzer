import axios from "axios";

const API_KEY = process.env.CRIC_API_KEY;

export const getLiveIplMatches = async () => {
  try {
    const response = await axios.get(
      `https://api.cricapi.com/v1/currentMatches?apikey=${API_KEY}&offset=0`
    );

    const allMatches = response.data.data || [];

    const iplMatches = allMatches.filter((match) => {
      const name = (match.name || "").toLowerCase();
      return name.includes("indian premier league");
    });

    return iplMatches.map((m) => ({
      id: m.id || "",
      name: m.name || "IPL Match",
      team1: m.teams?.[0] || "Team 1",
      team2: m.teams?.[1] || "Team 2",
      venue: m.venue || "TBA",
      date: m.date || "TBA",
      status: m.status || "upcoming"
    }));
  } catch (error) {
    console.log("IPL API Error:", error.message);
    return [];
  }
};