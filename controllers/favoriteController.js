import Favorite from "../models/Favorite.js";
import Player from "../models/Player.js";
import Bowler from "../models/Bowler.js";

export const addFavoritePlayer = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { playerId, playerType } = req.body;

    let player = null;
    let favoriteData = null;

    if (playerType === "bowler") {
      player = await Bowler.findById(playerId).lean();

      if (!player) {
        return res.redirect("/players");
      }

      favoriteData = {
        userId,
        playerId,
        playerType: "bowler",
        name: player.PLAYER || "Unknown",
        team: player.Team || "Unknown",
        role: "Bowler"
      };
    } else {
      player = await Player.findById(playerId).lean();

      if (!player) {
        return res.redirect("/players");
      }

      favoriteData = {
        userId,
        playerId,
        playerType: "batsman",
        name: player.batter || "Unknown",
        team: player.team || "Unknown",
        role: "Batter"
      };
    }

    await Favorite.findOneAndUpdate(
      {
        userId,
        playerId,
        playerType
      },
      favoriteData,
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true
      }
    );

    res.redirect(`/players/${playerId}?type=${playerType}`);
  } catch (error) {
    console.log("ADD FAVORITE ERROR:", error.message);
    res.redirect("/players");
  }
};

export const removeFavoritePlayer = async (req, res) => {
  try {
    const userId = req.session.user._id;
    const { playerId, playerType } = req.body;

    await Favorite.findOneAndDelete({
      userId,
      playerId,
      playerType
    });

    res.redirect(`/players/${playerId}?type=${playerType}`);
  } catch (error) {
    console.log("REMOVE FAVORITE ERROR:", error.message);
    res.redirect("/my-favorites");
  }
};

export const getMyFavoritesPage = async (req, res) => {
  try {
    const favorites = await Favorite.find({
      userId: req.session.user._id
    })
      .sort({ createdAt: -1 })
      .lean();

    res.render("pages/myFavorites", {
      title: "My Favorite Players",
      favorites,
      message: ""
    });
  } catch (error) {
    console.log("MY FAVORITES ERROR:", error.message);

    res.render("pages/myFavorites", {
      title: "My Favorite Players",
      favorites: [],
      message: "Could not load favorite players."
    });
  }
};