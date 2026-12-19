<?php
declare(strict_types=1);

/** Deploy outside public_html together with config.php and private state. */
final class VocaKeepForms
{
    public function __construct(private array $config, private ?Closure $transport = null)
    {
        $this->transport ??= fn(string $method, string $path, ?array $body): array => $this->brevo($method, $path, $body);
    }

    public function submit(array $input, string $ip, ?int $now = null): array
    {
        $now ??= time();
        $kind = $input['kind'] ?? '';
        $language = $input['language'] ?? '';
        $email = is_string($input['email'] ?? null) ? trim($input['email']) : '';
        $requestId = $input['requestId'] ?? '';
        $topic = $input['topic'] ?? '';
        $message = is_string($input['message'] ?? null) ? trim($input['message']) : '';
        if (!in_array($kind, ['contact', 'waitlist'], true)
            || !is_string($language) || !isset($this->config['templates'][$language])
            || !is_string($requestId) || !preg_match('/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/D', $requestId)
            || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)
            || preg_match('/[\r\n]/', $email)) return $this->result(422, 'invalid');
        if ($kind === 'contact' && (!in_array($topic, ['bug', 'feature', 'feedback'], true)
            || $message === '' || !mb_check_encoding($message, 'UTF-8') || mb_strlen($message, 'UTF-8') > 5000)) return $this->result(422, 'invalid');
        $consentVersion = match ($input['consent'] ?? null) {
            'yes' => 'ios-launch-v1', // Older checkbox-based clients remain compatible.
            'ios-launch-button-v2' => 'ios-launch-button-v2',
            default => null,
        };
        if ($kind === 'waitlist' && $consentVersion === null) return $this->result(422, 'consent_required');
        if (!empty($input['website'])) return $this->result(202, 'accepted');

        $fingerprintData = [$kind, strtolower($email), $language, $topic, $message];
        // Keep legacy retry fingerprints stable while distinguishing the new consent flow.
        if ($kind === 'waitlist' && $consentVersion === 'ios-launch-button-v2') $fingerprintData[] = $consentVersion;
        $fingerprint = hash_hmac('sha256', json_encode($fingerprintData, JSON_THROW_ON_ERROR), $this->config['state_secret']);
        $id = hash_hmac('sha256', $requestId, $this->config['state_secret']);
        $ipKey = hash_hmac('sha256', $ip, $this->config['state_secret']);
        $recipient = $kind === 'waitlist' ? hash_hmac('sha256', strtolower($email), $this->config['state_secret']) : null;
        $previousRecipient = null;
        // Reserve both the DOI and the post-confirmation automation email.
        $emailCost = $kind === 'waitlist' ? 2 : 1;
        $reservation = $this->state(function (array &$state) use ($id, $fingerprint, $ipKey, $recipient, $emailCost, $now, &$previousRecipient): ?array {
            foreach ($state['requests'] ?? [] as $key => $request) if ($request['time'] < $now - 86400) unset($state['requests'][$key]);
            foreach ($state['ips'] ?? [] as $key => $entry) if ($entry['time'] < $now - 3600) unset($state['ips'][$key]);
            foreach ($state['recipients'] ?? [] as $key => $entry) if ($entry['time'] <= $now - 3600) unset($state['recipients'][$key]);
            if (isset($state['requests'][$id])) {
                $previous = $state['requests'][$id];
                if ($previous['fingerprint'] !== $fingerprint) return $this->result(409, 'changed_request');
                return $previous['result'] ?? $this->result(409, 'uncertain');
            }
            if ($recipient !== null && isset($state['recipients'][$recipient])) {
                $entry = $state['recipients'][$recipient];
                if ($entry['count'] >= ($this->config['recipient_hourly_limit'] ?? 3)
                    || $entry['last'] > $now - 60) return $this->result(429, 'rate_limited');
            }
            $day = gmdate('Y-m-d', $now);
            if (($state['day'] ?? '') !== $day) { $state['day'] = $day; $state['count'] = 0; }
            if (($state['ips'][$ipKey]['count'] ?? 0) >= ($this->config['hourly_limit'] ?? 10)
                || ($state['count'] ?? 0) + $emailCost > ($this->config['daily_limit'] ?? 180)) return $this->result(429, 'rate_limited');
            $state['ips'][$ipKey] ??= ['time' => $now, 'count' => 0];
            $state['ips'][$ipKey]['count']++;
            $state['count'] = ($state['count'] ?? 0) + $emailCost;
            if ($recipient !== null) {
                $previousRecipient = $state['recipients'][$recipient] ?? null;
                $state['recipients'][$recipient] ??= ['time' => $now, 'count' => 0];
                $state['recipients'][$recipient]['count']++;
                $state['recipients'][$recipient]['last'] = $now;
            }
            $state['requests'][$id] = ['time' => $now, 'fingerprint' => $fingerprint];
            return null;
        });
        if ($reservation !== null) return $reservation;
        $sending = false;
        try {
            if ($kind === 'waitlist') {
                // Preserve unsubscribe choices and never add anyone directly to the list.
                $contact = ($this->transport)('GET', '/contacts/' . rawurlencode($email), null);
                if ($contact['status'] === 200) {
                    if (!empty($contact['body']['emailBlacklisted']) || in_array($this->config['list_id'], $contact['body']['listIds'] ?? [], true)) $response = $this->result(202, 'accepted');
                } elseif ($contact['status'] !== 404) throw new RuntimeException('provider_unavailable');
                if (!isset($response)) {
                    $prefix = $language === 'en' ? '' : $language . '/';
                    $welcome = json_decode(file_get_contents(__DIR__ . '/welcome-copy.json'), true, 512, JSON_THROW_ON_ERROR);
                    $sending = true;
                    $sent = ($this->transport)('POST', '/contacts/doubleOptinConfirmation', [
                        'email' => $email, 'includeListIds' => [$this->config['list_id']],
                        'templateId' => $this->config['templates'][$language],
                        'redirectionUrl' => $this->config['site_url'] . '/' . $prefix . 'ios-waitlist/?confirmed=1',
                        'attributes' => ['WAITLIST_LANGUAGE' => $language, 'WAITLIST_CONSENT' => $consentVersion, 'WAITLIST_REQUESTED_AT' => gmdate('c', $now), 'WAITLIST_WELCOME_SUBJECT' => $welcome[$language]['subject']],
                    ]);
                    $response = $this->providerResult($sent);
                }
            } else {
                $sending = true;
                $sent = ($this->transport)('POST', '/smtp/email', [
                    'sender' => ['name' => 'VocaKeep', 'email' => 'contact@vocakeep.com'],
                    'to' => [['email' => 'contact@vocakeep.com']], 'replyTo' => ['email' => $email],
                    'subject' => 'VocaKeep — ' . ['bug' => 'Bug report', 'feature' => 'Feature suggestion', 'feedback' => 'Feedback / question'][$topic] . ' [' . $language . ']',
                    'textContent' => "New message from the VocaKeep website\n\nEmail: {$email}\nPage language: {$language}\nTopic: {$topic}\nReference: {$requestId}\n\n{$message}",
                    'tags' => ['website-contact'],
                ]);
                $response = $this->providerResult($sent);
            }
        } catch (Throwable $error) { $response = $this->result(503, $sending ? 'uncertain' : 'provider_unavailable'); }
        // A timeout may happen after acceptance. Cache it instead of sending duplicates.
        $this->state(function (array &$state) use ($id, $response, $recipient, $previousRecipient): void {
            if ($response['body']['code'] === 'provider_unavailable') {
                unset($state['requests'][$id]);
                if ($recipient !== null) {
                    if ($previousRecipient === null) unset($state['recipients'][$recipient]);
                    else $state['recipients'][$recipient] = $previousRecipient;
                }
            }
            else $state['requests'][$id]['result'] = $response;
        });
        return $response;
    }

    private function providerResult(array $response): array
    {
        return $response['status'] >= 200 && $response['status'] < 300 ? $this->result(202, 'accepted')
            : $this->result(503, $response['status'] === 0 || $response['status'] >= 500 ? 'uncertain' : 'provider_unavailable');
    }
    private function result(int $status, string $code): array { return ['status' => $status, 'body' => ['ok' => $status === 202, 'code' => $code]]; }

    private function state(Closure $operation): mixed
    {
        // Lock a stable sibling: replacing the JSON must not replace the lock inode.
        $path = $this->config['state_path'];
        $file = fopen($path . '.lock', 'c+');
        if ($file === false || !flock($file, LOCK_EX)) throw new RuntimeException('State unavailable');
        $temporary = null;
        try {
            $raw = is_file($path) ? file_get_contents($path) : '';
            if ($raw === false) throw new RuntimeException('State unavailable');
            $state = $raw === '' ? [] : json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
            $result = $operation($state);
            $json = json_encode($state, JSON_THROW_ON_ERROR);
            $temporary = tempnam(dirname($path), '.forms-');
            if ($temporary === false || !chmod($temporary, 0600)
                || file_put_contents($temporary, $json) !== strlen($json)
                || !rename($temporary, $path)) throw new RuntimeException('State unavailable');
            return $result;
        } finally {
            if (is_string($temporary) && is_file($temporary)) unlink($temporary);
            flock($file, LOCK_UN); fclose($file);
        }
    }
    private function brevo(string $method, string $path, ?array $body): array
    {
        $curl = curl_init('https://api.brevo.com/v3' . $path);
        curl_setopt_array($curl, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 15, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_HTTPHEADER => ['api-key: ' . $this->config['api_key'], 'Content-Type: application/json', 'Accept: application/json']]);
        if ($body !== null) curl_setopt($curl, CURLOPT_POSTFIELDS, json_encode($body, JSON_THROW_ON_ERROR));
        $raw = curl_exec($curl);
        $status = (int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        curl_close($curl);
        return ['status' => $raw === false ? 0 : $status, 'body' => is_string($raw) ? json_decode($raw, true) ?? [] : []];
    }
}
