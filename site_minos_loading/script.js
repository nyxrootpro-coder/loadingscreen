const tips = [
  "Respectez le règlement et privilégiez toujours le roleplay.",
  "Les informations classifiées ne doivent pas être partagées sans autorisation.",
  "En cas de problème, utilisez le système de tickets plutôt que le chat général.",
  "Les ordres de la Direction et du Comité d'Éthique doivent être suivis.",
  "Évitez le HRP vocal pendant les scènes importantes.",
  "Consultez le Discord pour les annonces, règlements et recrutements.",
  "Chaque département possède sa propre hiérarchie et ses propres responsabilités."
];

const progressBar = document.getElementById("progress-bar");
const progressValue = document.getElementById("progress-value");
const loadingText = document.getElementById("loading-text");
const fileText = document.getElementById("file-text");
const statusText = document.getElementById("status-text");
const playerName = document.getElementById("player-name");
const steamId = document.getElementById("steam-id");
const mapName = document.getElementById("map-name");
const serverName = document.getElementById("server-name");
const music = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");

let totalFiles = 0;
let neededFiles = 0;
let currentProgress = 0;

function setProgress(value) {
  currentProgress = Math.max(0, Math.min(100, Number(value) || 0));
  progressBar.style.width = `${currentProgress}%`;
  progressValue.textContent = `${Math.round(currentProgress)}%`;

  if (currentProgress >= 100) {
    loadingText.textContent = "Connexion terminée";
    statusText.textContent = "Prêt";
  }
}

window.GameDetails = function(servername, serverurl, mapname, maxplayers, steamid, gamemode) {
  serverName.textContent = servername || "Site Minos — SCP RP";
  mapName.textContent = mapname || "Inconnue";
  steamId.textContent = steamid || "Inconnu";
  statusText.textContent = "Connexion";
};

window.SetFilesTotal = function(total) {
  totalFiles = Number(total) || 0;
};

window.SetFilesNeeded = function(needed) {
  neededFiles = Number(needed) || 0;

  if (totalFiles > 0) {
    const loaded = totalFiles - neededFiles;
    setProgress((loaded / totalFiles) * 100);
  }
};

window.DownloadingFile = function(fileName) {
  fileText.textContent = fileName ? `Téléchargement : ${fileName}` : "Téléchargement des ressources...";
  loadingText.textContent = "Téléchargement des ressources";
};

window.SetStatusChanged = function(status) {
  if (!status) return;
  loadingText.textContent = status;
};

window.SetPlayerName = function(name) {
  playerName.textContent = name || "Agent inconnu";
};

function updateTip() {
  const tip = tips[Math.floor(Math.random() * tips.length)];
  document.getElementById("tip-text").textContent = tip;
}

setInterval(updateTip, 7000);
updateTip();

musicToggle.addEventListener("click", async () => {
  try {
    if (music.paused) {
      await music.play();
      musicToggle.textContent = "Musique : ON";
    } else {
      music.pause();
      musicToggle.textContent = "Musique : OFF";
    }
  } catch {
    musicToggle.textContent = "Musique indisponible";
  }
});

// Aperçu local hors Garry's Mod
if (typeof window.GameDetails !== "undefined" && location.protocol !== "gmod:") {
  const params = new URLSearchParams(location.search);

  if (params.has("steamid")) steamId.textContent = params.get("steamid");
  if (params.has("mapname")) mapName.textContent = params.get("mapname");
  if (params.has("name")) playerName.textContent = params.get("name");

  let preview = 0;
  const previewTimer = setInterval(() => {
    preview += Math.random() * 8;
    setProgress(preview);
    fileText.textContent = "Téléchargement : workshop/resource_" + Math.floor(preview) + ".dat";

    if (preview >= 100) {
      clearInterval(previewTimer);
      setProgress(100);
      fileText.textContent = "Toutes les ressources ont été chargées.";
    }
  }, 550);
}
