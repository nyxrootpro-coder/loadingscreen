SITE MINOS — LOADING SCREEN PREMIUM
===================================

Contenu :
- index.html
- style.css
- script.js
- assets/logo.png
- assets/music.mp3 (optionnel — à ajouter toi-même)

INSTALLATION
------------
1. Héberge le dossier sur une URL HTTPS publique.
2. Mets dans server.cfg :

   sv_loadingurl "https://ton-domaine.fr/loading/index.html?steamid=%s&mapname=%m"

3. Redémarre complètement le serveur.

APERÇU LOCAL
------------
Ouvre :
index.html?preview=1

Tu peux aussi tester :
index.html?preview=1&name=Agent%20Minos&mapname=rp_armed_containment_area13_v3

IMPORTANT : le faux chargement ne se lance QUE si ?preview=1 est présent.
Il ne peut donc plus interférer avec les callbacks de Garry's Mod.

LIENS CONFIGURÉS
----------------
Discord : https://discord.gg/JAx7stnyZh
Boutique : https://site-minos.tebex.io/

MUSIQUE
-------
Ajoute un fichier MP3 ici :
assets/music.mp3

Le bouton AUDIO restera utilisable ; si le fichier n'existe pas il affichera N/A.

PERSONNALISATION
----------------
Couleurs : variables :root au début de style.css
Conseils : tableau "tips" dans script.js
Logo : assets/logo.png

COMPATIBILITÉ GMOD
------------------
Callbacks supportés :
- GameDetails
- SetFilesTotal
- SetFilesNeeded
- DownloadingFile
- SetStatusChanged
- SetPlayerName (fallback/custom)


=== PROFIL STEAM AUTOMATIQUE ===
Le loading screen utilise maintenant le SteamID reçu par Garry's Mod pour afficher :
- pseudo Steam
- avatar Steam
- SteamID2 + SteamID64
- lien vers le profil
- état en ligne lorsque disponible

Le fichier steam-profile.php doit être hébergé avec le reste du loading screen.
Il ne nécessite pas de clé Steam Web API : il lit le profil public Steam côté serveur.
Si PHP n'est pas disponible, le loading screen garde un fallback propre basé sur le SteamID
et n'affiche plus "Agent inconnu".
