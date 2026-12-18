<?php
declare(strict_types=1);
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
try {
    $private = dirname(__DIR__, 2) . '/vocakeep-private';
    $config = require $private . '/config.php';
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if (!in_array($origin, $config['allowed_origins'], true)) { http_response_code(403); echo '{"ok":false,"code":"origin_not_allowed"}'; exit; }
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
    // These are server-configured bases, never user-supplied return URLs.
    // Local preview submissions return to the same preview after confirmation.
    $config['site_url'] = $config['confirmation_bases'][$origin] ?? $config['site_url'];
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        header('Access-Control-Allow-Methods: POST, OPTIONS'); header('Access-Control-Allow-Headers: Content-Type');
        header('Access-Control-Max-Age: 600'); http_response_code(204); exit;
    }
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Allow: POST, OPTIONS'); http_response_code(405); echo '{"ok":false,"code":"method_not_allowed"}'; exit; }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') { http_response_code(415); echo '{"ok":false,"code":"json_required"}'; exit; }
    $raw = file_get_contents('php://input', false, null, 0, 32769);
    if (strlen($raw) > 32768) { http_response_code(413); echo '{"ok":false,"code":"too_large"}'; exit; }
    try { $input = json_decode($raw, true, 16, JSON_THROW_ON_ERROR); }
    catch (JsonException $error) { http_response_code(400); echo '{"ok":false,"code":"invalid_json"}'; exit; }
    if (!is_array($input)) { http_response_code(400); echo '{"ok":false,"code":"invalid_json"}'; exit; }
    require $private . '/FormService.php';
    $result = (new VocaKeepForms($config))->submit($input, $_SERVER['REMOTE_ADDR'] ?? 'unknown');
    http_response_code($result['status']);
    if ($result['status'] === 429) header('Retry-After: 3600');
    echo json_encode($result['body'], JSON_THROW_ON_ERROR);
} catch (Throwable $error) { http_response_code(503); echo '{"ok":false,"code":"temporarily_unavailable"}'; }
