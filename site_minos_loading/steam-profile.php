<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=60');

$steamid = isset($_GET['steamid']) ? trim((string)$_GET['steamid']) : '';

if (!preg_match('/^\\d{17}$/', $steamid)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'invalid_steamid']);
    exit;
}

$url = 'https://steamcommunity.com/profiles/' . rawurlencode($steamid) . '?xml=1';

$context = stream_context_create([
    'http' => [
        'timeout' => 4,
        'user_agent' => 'Site-Minos-Loading/1.0',
        'ignore_errors' => true,
    ],
    'ssl' => [
        'verify_peer' => true,
        'verify_peer_name' => true,
    ],
]);

$raw = @file_get_contents($url, false, $context);

if ($raw === false || trim($raw) === '') {
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'steam_unreachable']);
    exit;
}

libxml_use_internal_errors(true);
$xml = simplexml_load_string($raw, 'SimpleXMLElement', LIBXML_NOCDATA);

if ($xml === false) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'error' => 'invalid_steam_response']);
    exit;
}

$persona = trim((string)($xml->steamID ?? ''));
$avatar = trim((string)($xml->avatarFull ?? $xml->avatarMedium ?? $xml->avatarIcon ?? ''));
$profileUrl = trim((string)($xml->profileURL ?? ''));
$onlineState = trim((string)($xml->onlineState ?? ''));

echo json_encode([
    'ok' => true,
    'steamid64' => $steamid,
    'personaName' => $persona !== '' ? $persona : ('Steam ' . substr($steamid, -6)),
    'avatar' => $avatar,
    'profileUrl' => $profileUrl !== '' ? $profileUrl : ('https://steamcommunity.com/profiles/' . $steamid),
    'onlineState' => $onlineState,
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
