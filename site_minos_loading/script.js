const tips = [
  "Respectez le règlement et privilégiez toujours le roleplay.",
  "Les informations classifiées ne doivent jamais quitter les canaux autorisés.",
  "En cas de problème, utilisez le système de tickets plutôt que le chat général.",
  "Les ordres de la Direction et du Comité d'Éthique s'appliquent dans leur cadre RP.",
  "Évitez le HRP vocal pendant les scènes importantes afin de préserver l'immersion.",
  "Consultez le Discord pour suivre les annonces, recrutements et mises à jour.",
  "Chaque département possède une hiérarchie, un rôle et des responsabilités propres."
];

const $ = (id) => document.getElementById(id);

const ui = {
  progressBar: $("progress-bar"),
  progressMarker: $("progress-marker"),
  progressValue: $("progress-value"),
  loadingText: $("loading-text"),
  fileText: $("file-text"),
  statusText: $("status-text"),
  playerName: $("player-name"),
  playerInitial: $("player-initial"),
  playerAvatar: $("player-avatar"),
  playerPresence: $("player-presence"),
  steamProfileLink: $("steam-profile-link"),
  profileBadge: $("profile-badge"),
  steamId: $("steam-id"),
  mapName: $("map-name"),
  footerMap: $("footer-map"),
  gamemodeName: $("gamemode-name"),
  serverName: $("server-name"),
  filesCount: $("files-count"),
  clock: $("clock"),
  tipText: $("tip-text"),
  tipIndex: $("tip-index"),
  music: $("background-music"),
  musicToggle: $("music-toggle"),
  musicState: $("music-state")
};

let totalFiles = 0;
let neededFiles = 0;
let progress = 0;
let tipCursor = 0;
let receivedGameDetails = false;

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, Number(n) || 0));
}

function setProgress(value) {
  progress = clamp(value, 0, 100);
  const rounded = Math.round(progress);

  ui.progressBar.style.width = `${progress}%`;
  ui.progressMarker.style.left = `${progress}%`;
  ui.progressValue.textContent = String(rounded);

  updateSequence(progress);

  if (progress >= 100) {
    ui.loadingText.textContent = "Connexion terminée";
    ui.statusText.textContent = "ACCÈS AUTORISÉ";
    ui.fileText.textContent = "Toutes les ressources nécessaires sont prêtes.";
  }
}

function updateSequence(value) {
  const session = document.querySelector('[data-step="session"]');
  const resources = document.querySelector('[data-step="resources"]');
  const ready = document.querySelector('[data-step="ready"]');

  [session, resources, ready].forEach((el) => el.classList.remove("is-active", "is-complete"));

  if (value <= 3) {
    session.classList.add("is-active");
  } else {
    session.classList.add("is-complete");
    if (value < 100) resources.classList.add("is-active");
    else resources.classList.add("is-complete");
  }

  if (value >= 100) ready.classList.add("is-complete");
  else if (value >= 92) ready.classList.add("is-active");
}

function setPlayer(name) {
  const safe = String(name || "").trim();
  const display = safe || "Profil Steam";
  ui.playerName.textContent = display;

  const first = display.match(/[A-Za-zÀ-ÖØ-öø-ÿ0-9]/);
  ui.playerInitial.textContent = first ? first[0].toUpperCase() : "?";
}

function normalizeSteamID64(raw) {
  const value = String(raw || "").trim();
  if (/^\d{17}$/.test(value)) return value;

  const match = value.match(/^STEAM_[0-5]:([01]):(\d+)$/i);
  if (!match) return "";

  const y = BigInt(match[1]);
  const z = BigInt(match[2]);
  return String(76561197960265728n + z * 2n + y);
}

function steamID2From64(raw) {
  const id64 = normalizeSteamID64(raw);
  if (!id64) return String(raw || "SteamID inconnu");

  try {
    const account = BigInt(id64) - 76561197960265728n;
    const y = account % 2n;
    const z = (account - y) / 2n;
    return `STEAM_0:${y}:${z}`;
  } catch (_) {
    return id64;
  }
}

function setSteamIdentity(rawSteamID) {
  const id64 = normalizeSteamID64(rawSteamID);
  const displayID = steamID2From64(rawSteamID);

  ui.steamId.textContent = id64
    ? `${displayID} · ${id64}`
    : (rawSteamID || "SteamID inconnu");

  if (id64) {
    ui.steamProfileLink.href = `https://steamcommunity.com/profiles/${id64}`;
    ui.steamProfileLink.hidden = false;
  }

  return id64;
}

function applySteamProfile(profile) {
  if (!profile || !profile.ok) return false;

  setPlayer(profile.personaName || "Profil Steam");
  ui.profileBadge.textContent = "STEAM";

  if (profile.avatar) {
    ui.playerAvatar.src = profile.avatar;
    ui.playerAvatar.hidden = false;
    ui.playerInitial.hidden = true;
  }

  if (profile.profileUrl) {
    ui.steamProfileLink.href = profile.profileUrl;
    ui.steamProfileLink.hidden = false;
  }

  const state = String(profile.onlineState || "").toLowerCase();
  ui.playerPresence.classList.toggle("is-online", state === "online" || state === "in-game" || state === "ingame");
  ui.playerPresence.title = profile.onlineState || "Statut Steam";

  return true;
}

async function loadSteamProfile(rawSteamID) {
  const id64 = setSteamIdentity(rawSteamID);
  if (!id64) {
    setPlayer("");
    ui.profileBadge.textContent = "AUTH";
    return;
  }

  ui.playerName.textContent = "Synchronisation Steam…";
  ui.profileBadge.textContent = "SYNC";

  try {
    const response = await fetch(`steam-profile.php?steamid=${encodeURIComponent(id64)}`, {
      cache: "no-store",
      credentials: "same-origin"
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const profile = await response.json();
    if (!applySteamProfile(profile)) throw new Error("Profil indisponible");
  } catch (_) {
    setPlayer(`Steam ${id64.slice(-6)}`);
    ui.profileBadge.textContent = "AUTH";
  }
}

function updateFileCounter() {
  if (!totalFiles) {
    ui.filesCount.textContent = "— / —";
    return;
  }
  const loaded = Math.max(0, totalFiles - neededFiles);
  ui.filesCount.textContent = `${loaded} / ${totalFiles}`;
}

function updateClock() {
  const now = new Date();
  ui.clock.textContent = now.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
}

function rotateTip() {
  tipCursor = (tipCursor + 1) % tips.length;
  ui.tipText.classList.add("is-changing");
  setTimeout(() => {
    ui.tipText.textContent = tips[tipCursor];
    ui.tipIndex.textContent = String(tipCursor + 1).padStart(2, "0");
    ui.tipText.classList.remove("is-changing");
  }, 180);
}

// Garry's Mod loading screen callbacks.
window.GameDetails = function(servername, serverurl, mapname, maxplayers, steamid, gamemode) {
  receivedGameDetails = true;

  ui.serverName.textContent = servername || "Site Minos — SCP RP";
  ui.mapName.textContent = mapname || "Carte inconnue";
  ui.footerMap.textContent = String(mapname || "RÉSEAU INTERNE").toUpperCase();
  loadSteamProfile(steamid);
  ui.gamemodeName.textContent = gamemode || "SCP Roleplay";
  ui.statusText.textContent = "CONNEXION";
};

window.SetFilesTotal = function(total) {
  totalFiles = Math.max(0, Number(total) || 0);
  updateFileCounter();
};

window.SetFilesNeeded = function(needed) {
  neededFiles = Math.max(0, Number(needed) || 0);
  updateFileCounter();

  if (totalFiles > 0) {
    const loaded = totalFiles - neededFiles;
    setProgress((loaded / totalFiles) * 100);
  }
};

window.DownloadingFile = function(fileName) {
  const name = fileName ? String(fileName) : "Ressource inconnue";
  ui.fileText.textContent = `Réception · ${name}`;
  ui.loadingText.textContent = "Synchronisation des ressources";
  ui.statusText.textContent = "TÉLÉCHARGEMENT";
};

window.SetStatusChanged = function(status) {
  if (!status) return;
  ui.loadingText.textContent = String(status);
};

// Callback personnalisé / fallback URL.
window.SetPlayerName = function(name) {
  setPlayer(name);
};

// Lecture des paramètres disponibles dans sv_loadingurl.
const params = new URLSearchParams(window.location.search);
if (params.get("steamid")) loadSteamProfile(params.get("steamid"));
if (params.get("mapname")) {
  ui.mapName.textContent = params.get("mapname");
  ui.footerMap.textContent = params.get("mapname").toUpperCase();
}
if (params.get("name")) setPlayer(params.get("name"));

// Mode aperçu volontaire uniquement : index.html?preview=1
if (params.get("preview") === "1") {
  ui.serverName.textContent = "[FR] — Site Minos — SCP RP";
  ui.mapName.textContent = params.get("mapname") || "rp_armed_containment_area13_v3";
  ui.footerMap.textContent = ui.mapName.textContent.toUpperCase();
  const previewSteam = params.get("steamid") || "76561198000000000";
  setSteamIdentity(previewSteam);
  ui.gamemodeName.textContent = "DarkRP · SCP Roleplay";
  applySteamProfile({
    ok: true,
    personaName: params.get("name") || "Joueur Minos",
    avatar: "",
    profileUrl: `https://steamcommunity.com/profiles/${normalizeSteamID64(previewSteam)}`,
    onlineState: "online"
  });

  let demo = 0;
  const demoFiles = 184;
  totalFiles = demoFiles;
  neededFiles = demoFiles;

  const timer = setInterval(() => {
    demo = Math.min(100, demo + 1.1 + Math.random() * 3.2);
    neededFiles = Math.max(0, Math.round(demoFiles * (1 - demo / 100)));
    updateFileCounter();
    setProgress(demo);
    ui.fileText.textContent = demo < 100
      ? `Réception · workshop/content_${Math.max(1, Math.floor(demo * 3.7))}.vpk`
      : "Toutes les ressources nécessaires sont prêtes.";

    if (demo >= 100) clearInterval(timer);
  }, 420);
}

ui.musicToggle.addEventListener("click", async () => {
  try {
    if (ui.music.paused) {
      await ui.music.play();
      ui.musicState.textContent = "ON";
      ui.musicToggle.setAttribute("aria-pressed", "true");
    } else {
      ui.music.pause();
      ui.musicState.textContent = "OFF";
      ui.musicToggle.setAttribute("aria-pressed", "false");
    }
  } catch (_) {
    ui.musicState.textContent = "N/A";
    ui.musicToggle.title = "Ajoute assets/music.mp3 pour activer la musique.";
  }
});

updateClock();
setInterval(updateClock, 1000);
setInterval(rotateTip, 7000);
setProgress(0);
