<?php
// Deploy outside public_html. Never commit a real key.
return [
    'api_key' => 'SET_PRIVATELY_ON_SERVER',
    'state_secret' => 'SET_A_RANDOM_SECRET_PRIVATELY_ON_SERVER',
    'state_path' => __DIR__ . '/rate-state.json',
    'site_url' => 'https://vocakeep.com', 'list_id' => 3,
    'templates' => ['en'=>0, 'pl'=>0, 'de'=>0, 'es'=>0, 'fr'=>0, 'uk'=>0],
    'allowed_origins' => ['https://vocakeep.com', 'https://www.vocakeep.com'],
    'confirmation_bases' => [],
    'hourly_limit' => 10, 'daily_limit' => 180,
    'recipient_hourly_limit' => 3,
];
