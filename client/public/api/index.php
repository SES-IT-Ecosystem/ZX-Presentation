<?php
/**
 * JameenX site API: public listings, enquiries, and the admin portal.
 *
 * Runs on plain PHP hosting. Everything private (database, sessions) lives in
 * a "jameenx-data" folder NEXT TO the web root, so it is never served and is
 * not touched by deploys. Uploaded photos go to /uploads in the web root.
 */
declare(strict_types=1);

const SITE_URL = 'https://jameenx.com';
const ADMIN_EMAIL = 'goldenrootsdevelopers@gmail.com';
const MAIL_FROM = 'noreply@jameenx.com';

const INTENTS = [
    'Residential' => ['buy', 'rent'],
    'Commercial' => ['offices', 'gcc', 'retail', 'sale'],
];
const ENQUIRY_KINDS = ['contact', 'listing', 'commercial', 'investment', 'care', 'partner'];
const LEAD_STATUSES = ['new', 'contacted', 'closed'];
const MAX_PHOTOS = 20;
const MAX_PHOTO_BYTES = 10485760;
const SESSION_HOURS = 12;

class ApiError extends Exception
{
}

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

try {
    route();
} catch (ApiError $e) {
    respond(['error' => $e->getMessage()], $e->getCode());
} catch (Throwable $e) {
    error_log('JameenX API: ' . $e->getMessage());
    respond(['error' => 'Something went wrong. Please try again.'], 500);
}

function route(): void
{
    $path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
    $path = trim((string) preg_replace('#^/api(/index\.php)?#', '', $path), '/');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        switch ($path) {
            case 'listings':
                respond(['listings' => publishedListings()]);
            case 'auth/me':
                respond(['signedIn' => isSignedIn(), 'configured' => getMeta('password_hash') !== null]);
            case 'admin/listings':
                requireAdmin();
                respond(['listings' => allListings()]);
            case 'admin/leads':
                requireAdmin();
                respond(['leads' => allLeads()]);
        }
        throw new ApiError('Not found', 404);
    }

    if ($method !== 'POST') {
        throw new ApiError('Method not allowed', 405);
    }
    // Browsers will not let another site send this header, which blocks CSRF.
    if (($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') !== 'jameenx') {
        throw new ApiError('Bad request', 400);
    }

    switch ($path) {
        case 'enquiries':
            createEnquiry(body());
        case 'auth/login':
            login(body());
        case 'auth/logout':
            startSession();
            $_SESSION = [];
            session_destroy();
            respond(['ok' => true]);
        case 'auth/request-link':
            requestPasswordLink();
        case 'auth/set-password':
            setPassword(body());
        case 'admin/photos':
            requireAdmin();
            uploadPhoto();
        case 'admin/listings':
            requireAdmin();
            saveListing(null, body());
    }
    if (preg_match('#^admin/listings/(JX-[RC]-\d+)(/delete)?$#', $path, $m)) {
        requireAdmin();
        isset($m[2]) ? deleteListing($m[1]) : saveListing($m[1], body());
    }
    if (preg_match('#^admin/leads/(\d+)(/delete)?$#', $path, $m)) {
        requireAdmin();
        isset($m[2]) ? deleteLead((int) $m[1]) : updateLead((int) $m[1], body());
    }
    throw new ApiError('Not found', 404);
}

/* ---------- Basics ---------- */

/** @return never */
function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function body(): array
{
    $raw = (string) file_get_contents('php://input', false, null, 0, 262145);
    if (strlen($raw) > 262144) {
        throw new ApiError('Too much data', 413);
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        throw new ApiError('Bad request', 400);
    }
    return $data;
}

function cut(string $s, int $max): string
{
    return preg_match('/^.{0,' . $max . '}/us', $s, $m) ? $m[0] : '';
}

/** One-line text: trimmed, no control characters, limited length. */
function line($value, int $max = 200): string
{
    $s = is_scalar($value) ? (string) $value : '';
    return cut(trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $s)), $max);
}

/** Multi-line text. */
function text($value, int $max = 5000): string
{
    $s = is_scalar($value) ? (string) $value : '';
    return cut(trim((string) preg_replace('/[\x00-\x09\x0B-\x1F\x7F]+/u', ' ', str_replace("\r\n", "\n", $s))), $max);
}

/** Positive number, or null when left blank. */
function amount($value, string $label): ?float
{
    if ($value === null || $value === '') {
        return null;
    }
    if (!is_numeric($value) || $value < 0 || $value > 1e13) {
        throw new ApiError("$label must be a number", 422);
    }
    return (float) $value;
}

function dataDir(): string
{
    $dir = getenv('JAMEENX_DATA_DIR') ?: dirname(__DIR__, 2) . '/jameenx-data';
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) {
        throw new RuntimeException("Cannot create data folder $dir");
    }
    return $dir;
}

function siteUrl(): string
{
    return getenv('JAMEENX_SITE_URL') ?: SITE_URL;
}

/* ---------- Database ---------- */

function db(): PDO
{
    static $db = null;
    if ($db) {
        return $db;
    }
    $conn = new PDO('sqlite:' . dataDir() . '/jameenx.sqlite');
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $conn->exec('PRAGMA busy_timeout = 5000');
    if ((int) $conn->query('PRAGMA user_version')->fetchColumn() < 1) {
        createSchema($conn);
    }
    return $db = $conn;
}

function createSchema(PDO $db): void
{
    $db->exec('BEGIN IMMEDIATE');
    try {
        // Another request may have finished this while we waited for the lock.
        if ((int) $db->query('PRAGMA user_version')->fetchColumn() < 1) {
            $db->exec('CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
            $db->exec('CREATE TABLE listings (id TEXT PRIMARY KEY, position INTEGER NOT NULL, published INTEGER NOT NULL, data TEXT NOT NULL, updated_at TEXT NOT NULL)');
            $db->exec('CREATE TABLE leads (id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, details TEXT NOT NULL, status TEXT NOT NULL)');
            $db->exec('CREATE TABLE attempts (bucket TEXT NOT NULL, at INTEGER NOT NULL)');
            $db->exec('CREATE INDEX attempts_bucket ON attempts (bucket, at)');

            $seed = json_decode((string) file_get_contents(__DIR__ . '/seed-listings.json'), true);
            if (!is_array($seed)) {
                throw new RuntimeException('seed-listings.json is missing or invalid');
            }
            $add = $db->prepare('INSERT INTO listings VALUES (?, ?, 1, ?, ?)');
            $last = ['R' => 0, 'C' => 0];
            foreach ($seed as $i => $listing) {
                $add->execute([$listing['id'], count($seed) - $i, json_encode($listing, JSON_UNESCAPED_UNICODE), now()]);
                $last[$listing['id'][3]] = max($last[$listing['id'][3]], (int) substr($listing['id'], 5));
            }
            foreach ($last as $letter => $n) {
                $db->prepare('INSERT INTO meta VALUES (?, ?)')->execute(["last_id_$letter", (string) $n]);
            }
            $db->exec('PRAGMA user_version = 1');
        }
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        $db->exec('ROLLBACK');
        throw $e;
    }
}

function now(): string
{
    return gmdate('Y-m-d\TH:i:s\Z');
}

function query(string $sql, array $args = []): PDOStatement
{
    $st = db()->prepare($sql);
    $st->execute($args);
    return $st;
}

function getMeta(string $key): ?string
{
    $v = query('SELECT value FROM meta WHERE key = ?', [$key])->fetchColumn();
    return $v === false ? null : (string) $v;
}

function setMeta(string $key, ?string $value): void
{
    if ($value === null) {
        query('DELETE FROM meta WHERE key = ?', [$key]);
    } else {
        query('REPLACE INTO meta VALUES (?, ?)', [$key, $value]);
    }
}

/** Counts an attempt and refuses once there are more than $max in the window. */
function limitRate(string $bucket, int $max, int $seconds): void
{
    query('DELETE FROM attempts WHERE at < ?', [time() - 86400]);
    $n = (int) query('SELECT COUNT(*) FROM attempts WHERE bucket = ? AND at > ?', [$bucket, time() - $seconds])->fetchColumn();
    if ($n >= $max) {
        throw new ApiError('Too many attempts. Please wait a while and try again.', 429);
    }
    query('INSERT INTO attempts VALUES (?, ?)', [$bucket, time()]);
}

function visitor(): string
{
    return substr(hash('sha256', $_SERVER['REMOTE_ADDR'] ?? ''), 0, 24);
}

/* ---------- Sign-in ---------- */

function startSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $dir = dataDir() . '/sessions';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700);
    }
    $https = strpos(siteUrl(), 'https://') === 0;
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', (string) (SESSION_HOURS * 3600));
    ini_set('session.gc_probability', '1');
    ini_set('session.gc_divisor', '100');
    session_cache_limiter('');
    session_save_path($dir);
    session_name('jameenx_admin');
    session_set_cookie_params(['path' => '/api/', 'httponly' => true, 'secure' => $https, 'samesite' => 'Strict']);
    session_start();
}

function isSignedIn(): bool
{
    if (empty($_COOKIE['jameenx_admin'])) {
        return false;
    }
    startSession();
    $hash = getMeta('password_hash');
    // Tied to the password hash, so changing the password signs everyone out.
    return $hash !== null
        && ($_SESSION['until'] ?? 0) > time()
        && hash_equals(hash('sha256', $hash), (string) ($_SESSION['key'] ?? ''));
}

function requireAdmin(): void
{
    if (!isSignedIn()) {
        throw new ApiError('Please sign in', 401);
    }
}

function signIn(string $hash): void
{
    startSession();
    session_regenerate_id(true);
    $_SESSION['key'] = hash('sha256', $hash);
    $_SESSION['until'] = time() + SESSION_HOURS * 3600;
}

/** @return never */
function login(array $in): void
{
    limitRate('login:' . visitor(), 10, 900);
    $hash = getMeta('password_hash');
    $password = is_string($in['password'] ?? null) ? $in['password'] : '';
    if ($hash === null || !password_verify($password, $hash)) {
        throw new ApiError('That password is not right', 401);
    }
    query('DELETE FROM attempts WHERE bucket = ?', ['login:' . visitor()]);
    signIn($hash);
    respond(['ok' => true]);
}

/**
 * First-time setup and "forgot password". The link only ever goes to
 * ADMIN_EMAIL, and to a private file that the hosting account can open.
 *
 * @return never
 */
function requestPasswordLink(): void
{
    limitRate('link', 5, 3600);
    $token = bin2hex(random_bytes(32));
    setMeta('reset_hash', hash('sha256', $token));
    setMeta('reset_until', (string) (time() + 3600));
    $link = siteUrl() . '/#/admin/password/' . $token;
    $file = dataDir() . '/password-link.txt';
    file_put_contents($file, $link . "\n");
    @chmod($file, 0600);
    sendMail(
        'Set your JameenX admin password',
        "Open this link to choose the password for the JameenX admin portal:\n\n$link\n\n"
        . "It works once and expires in one hour.\nIf you did not ask for this, ignore this email. Your password has not changed.\n"
    );
    respond(['ok' => true]);
}

/** @return never */
function setPassword(array $in): void
{
    limitRate('set:' . visitor(), 20, 3600);
    $token = is_string($in['token'] ?? null) ? $in['token'] : '';
    $password = is_string($in['password'] ?? null) ? $in['password'] : '';
    $expected = getMeta('reset_hash');
    if ($expected === null || (int) getMeta('reset_until') < time() || !hash_equals($expected, hash('sha256', $token))) {
        throw new ApiError('This link has expired or was already used. Ask for a new one.', 403);
    }
    // bcrypt ignores everything past 72 bytes.
    if (strlen($password) < 10 || strlen($password) > 72) {
        throw new ApiError('Use a password of 10 to 72 characters', 422);
    }
    $hash = password_hash($password, PASSWORD_BCRYPT);
    setMeta('password_hash', $hash);
    setMeta('reset_hash', null);
    setMeta('reset_until', null);
    @unlink(dataDir() . '/password-link.txt');
    signIn($hash);
    respond(['ok' => true]);
}

/* ---------- Listings ---------- */

function decodeListing(array $row): array
{
    return ['id' => $row['id']] + json_decode($row['data'], true);
}

function publishedListings(): array
{
    return array_map('decodeListing', query('SELECT * FROM listings WHERE published = 1 ORDER BY position DESC')->fetchAll());
}

function allListings(): array
{
    return array_map(function (array $row): array {
        return decodeListing($row) + ['published' => (bool) $row['published'], 'updatedAt' => $row['updated_at']];
    }, query('SELECT * FROM listings ORDER BY position DESC')->fetchAll());
}

function findListing(string $id): array
{
    $row = query('SELECT * FROM listings WHERE id = ?', [$id])->fetch();
    if (!$row) {
        throw new ApiError('That listing no longer exists', 404);
    }
    return $row;
}

function cleanListing(array $in): array
{
    $kind = $in['kind'] ?? null;
    if (!is_string($kind) || !isset(INTENTS[$kind])) {
        throw new ApiError('Choose residential or commercial', 422);
    }
    if (!in_array($in['intent'] ?? null, INTENTS[$kind], true)) {
        throw new ApiError('Choose where the listing should appear', 422);
    }
    $out = [
        'kind' => $kind,
        'intent' => $in['intent'],
        'type' => line($in['type'] ?? '', 60),
        'title' => line($in['title'] ?? '', 140),
        'loc' => line($in['loc'] ?? '', 60),
        'price' => amount($in['price'] ?? null, 'Price'),
        'area' => amount($in['area'] ?? null, 'Area'),
        'status' => line($in['status'] ?? '', 100),
        'desc' => text($in['desc'] ?? ''),
        'facts' => [],
    ];
    foreach (['title' => 'a title', 'type' => 'a property type', 'status' => 'a status', 'desc' => 'a description'] as $key => $label) {
        if ($out[$key] === '') {
            throw new ApiError("Add $label", 422);
        }
    }
    foreach (['rent' => 'Monthly rent', 'bhk' => 'BHK'] as $key => $label) {
        $n = amount($in[$key] ?? null, $label);
        if ($n) {
            $out[$key] = $n;
        }
    }
    foreach (['locText' => 120, 'priceText' => 80, 'areaText' => 120, 'fit' => 40, 'imgPos' => 30, 'ideal' => 1000] as $key => $max) {
        $s = line($in[$key] ?? '', $max);
        if ($s !== '') {
            $out[$key] = $s;
        }
    }
    foreach (array_slice(is_array($in['facts'] ?? null) ? $in['facts'] : [], 0, 12) as $fact) {
        $fact = line($fact, 80);
        if ($fact !== '' && !in_array($fact, $out['facts'], true)) {
            $out['facts'][] = $fact;
        }
    }
    $rows = [];
    foreach (array_slice(is_array($in['rows'] ?? null) ? $in['rows'] : [], 0, 30) as $row) {
        $label = line(is_array($row) ? ($row[0] ?? '') : '', 80);
        $value = line(is_array($row) ? ($row[1] ?? '') : '', 300);
        if ($label !== '' && $value !== '') {
            $rows[] = [$label, $value];
        }
    }
    if ($rows) {
        $out['rows'] = $rows;
    }
    $imgs = [];
    foreach (is_array($in['imgs'] ?? null) ? $in['imgs'] : [] as $img) {
        if (!is_string($img) || !preg_match('#^/(uploads/listings/[a-f0-9]{32}\.jpg|assets/img/[\w/-]+\.(jpe?g|png|webp))$#D', $img)) {
            throw new ApiError('One of the photos is not valid. Remove it and upload it again.', 422);
        }
        $imgs[] = $img;
    }
    if (count($imgs) > MAX_PHOTOS) {
        throw new ApiError('A listing can have up to ' . MAX_PHOTOS . ' photos', 422);
    }
    if ($imgs) {
        $out['imgs'] = array_values(array_unique($imgs));
    }
    return $out;
}

/** @return never */
function saveListing(?string $id, array $in): void
{
    $data = cleanListing($in);
    $published = empty($in['published']) ? 0 : 1;
    $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);

    if ($id !== null) {
        $old = decodeListing(findListing($id));
        query('UPDATE listings SET published = ?, data = ?, updated_at = ? WHERE id = ?', [$published, $json, now(), $id]);
        removePhotos(array_diff($old['imgs'] ?? [], $data['imgs'] ?? []));
        respond(['id' => $id]);
    }

    $letter = $data['kind'] === 'Residential' ? 'R' : 'C';
    db()->exec('BEGIN IMMEDIATE');
    try {
        // Counted separately so the ID of a deleted listing is never reused.
        $n = (int) getMeta("last_id_$letter") + 1;
        setMeta("last_id_$letter", (string) $n);
        $id = sprintf('JX-%s-%04d', $letter, $n);
        query('INSERT INTO listings SELECT ?, COALESCE(MAX(position), 0) + 1, ?, ?, ? FROM listings', [$id, $published, $json, now()]);
        db()->exec('COMMIT');
    } catch (Throwable $e) {
        db()->exec('ROLLBACK');
        throw $e;
    }
    respond(['id' => $id], 201);
}

/** @return never */
function deleteListing(string $id): void
{
    $old = decodeListing(findListing($id));
    query('DELETE FROM listings WHERE id = ?', [$id]);
    removePhotos($old['imgs'] ?? []);
    respond(['ok' => true]);
}

/** Deletes uploaded files that no listing uses any more. */
function removePhotos(array $imgs): void
{
    foreach ($imgs as $img) {
        if (!preg_match('#^/uploads/listings/([a-f0-9]{32}\.jpg)$#D', $img, $m)) {
            continue;
        }
        $used = query('SELECT COUNT(*) FROM listings WHERE data LIKE ?', ['%' . $m[1] . '%'])->fetchColumn();
        if (!$used) {
            @unlink(uploadDir() . '/' . $m[1]);
        }
    }
}

function uploadDir(): string
{
    $root = dirname(__DIR__) . '/uploads';
    $dir = $root . '/listings';
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        throw new RuntimeException("Cannot create $dir");
    }
    if (!is_file($root . '/.htaccess')) {
        file_put_contents($root . '/.htaccess', "Options -Indexes\n<FilesMatch \"(?i)\\.(php|phtml|phar|cgi|pl|py)\">\n  Require all denied\n</FilesMatch>\n");
    }
    return $dir;
}

/** @return never */
function uploadPhoto(): void
{
    $file = $_FILES['photo'] ?? null;
    if (!is_array($file) || !is_string($file['tmp_name'] ?? null) || $file['error'] !== UPLOAD_ERR_OK || $file['size'] > MAX_PHOTO_BYTES) {
        throw new ApiError('The photo did not upload. It may be too large (10 MB at most).', 422);
    }
    $info = @getimagesize($file['tmp_name']);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true) || $info[0] * $info[1] > 25000000) {
        throw new ApiError('Use a JPG, PNG or WebP photo', 422);
    }
    // Redrawing the picture drops anything hidden in the file, GPS data included.
    $src = @imagecreatefromstring((string) file_get_contents($file['tmp_name']));
    if (!$src) {
        throw new ApiError('That photo could not be read', 422);
    }
    $scale = min(1, 1600 / max($info[0], $info[1]));
    $w = max(1, (int) round($info[0] * $scale));
    $h = max(1, (int) round($info[1] * $scale));
    $img = imagecreatetruecolor($w, $h);
    imagefill($img, 0, 0, imagecolorallocate($img, 255, 255, 255));
    imagecopyresampled($img, $src, 0, 0, 0, 0, $w, $h, $info[0], $info[1]);
    $name = bin2hex(random_bytes(16)) . '.jpg';
    if (!imagejpeg($img, uploadDir() . '/' . $name, 82)) {
        throw new RuntimeException('Cannot save photo');
    }
    respond(['url' => '/uploads/listings/' . $name], 201);
}

/* ---------- Enquiries ---------- */

/** @return never */
function createEnquiry(array $in): void
{
    // Hidden field that people never see. Only bots fill it in.
    if (line($in['website'] ?? '') !== '') {
        respond(['ok' => true], 201);
    }
    $lead = [
        'kind' => in_array($in['kind'] ?? null, ENQUIRY_KINDS, true) ? $in['kind'] : 'contact',
        'name' => line($in['name'] ?? '', 120),
        'email' => line($in['email'] ?? '', 200),
        'phone' => line($in['phone'] ?? '', 40),
        'details' => [],
    ];
    if ($lead['name'] === '' || !filter_var($lead['email'], FILTER_VALIDATE_EMAIL)) {
        throw new ApiError('Please add your name and a valid email address', 422);
    }
    foreach (array_slice(is_array($in['details'] ?? null) ? $in['details'] : [], 0, 20) as $row) {
        $label = line(is_array($row) ? ($row[0] ?? '') : '', 80);
        $value = text(is_array($row) ? ($row[1] ?? '') : '', 3000);
        if ($label !== '' && $value !== '') {
            $lead['details'][] = [$label, $value];
        }
    }

    try {
        limitRate('enquiry:' . visitor(), 60, 3600);
        query(
            'INSERT INTO leads (created_at, kind, name, email, phone, details, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [now(), $lead['kind'], $lead['name'], $lead['email'], $lead['phone'], json_encode($lead['details'], JSON_UNESCAPED_UNICODE), 'new']
        );
    } catch (ApiError $e) {
        throw $e;
    } catch (Throwable $e) {
        // The portal cannot store it, so email it rather than lose the lead.
        error_log('JameenX API: lead not saved, emailing instead: ' . $e->getMessage());
        $text = "This enquiry could not be saved in the admin portal.\n\nName: {$lead['name']}\nEmail: {$lead['email']}\nPhone: {$lead['phone']}\n";
        foreach ($lead['details'] as $row) {
            $text .= "{$row[0]}: {$row[1]}\n";
        }
        if (!sendMail('JameenX website enquiry from ' . $lead['name'], $text, $lead['email'])) {
            throw new ApiError('We could not send your enquiry. Please use WhatsApp or call us.', 503);
        }
    }
    respond(['ok' => true], 201);
}

function sendMail(string $subject, string $text, string $replyTo = ''): bool
{
    $headers = ['From' => 'JameenX <' . MAIL_FROM . '>', 'MIME-Version' => '1.0', 'Content-Type' => 'text/plain; charset=UTF-8', 'Content-Transfer-Encoding' => 'base64'];
    if ($replyTo !== '') {
        $headers['Reply-To'] = $replyTo;
    }
    $subject = '=?UTF-8?B?' . base64_encode(cut($subject, 120)) . '?=';
    return @mail(ADMIN_EMAIL, $subject, chunk_split(base64_encode($text)), $headers, '-f' . MAIL_FROM);
}

function allLeads(): array
{
    return array_map(function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'createdAt' => $row['created_at'],
            'kind' => $row['kind'],
            'name' => $row['name'],
            'email' => $row['email'],
            'phone' => $row['phone'],
            'details' => json_decode($row['details'], true),
            'status' => $row['status'],
        ];
    }, query('SELECT * FROM leads ORDER BY id DESC LIMIT 1000')->fetchAll());
}

/** @return never */
function updateLead(int $id, array $in): void
{
    if (!in_array($in['status'] ?? null, LEAD_STATUSES, true)) {
        throw new ApiError('Unknown status', 422);
    }
    query('UPDATE leads SET status = ? WHERE id = ?', [$in['status'], $id]);
    respond(['ok' => true]);
}

/** @return never */
function deleteLead(int $id): void
{
    query('DELETE FROM leads WHERE id = ?', [$id]);
    respond(['ok' => true]);
}
