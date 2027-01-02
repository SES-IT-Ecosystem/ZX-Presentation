<?php
/** JameenX site API: public listings, enquiries, and the admin portal. */
declare(strict_types=1);

require __DIR__ . '/lib.php';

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
            case 'admin/articles':
                requireAdmin();
                respond(['articles' => allArticles()]);
            case 'admin/settings':
                requireAdmin();
                respond(['settings' => settings()]);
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
        case 'admin/articles':
            requireAdmin();
            saveArticle(null, body());
        case 'admin/settings':
            requireAdmin();
            saveSettings(body());
    }
    if (preg_match('#^admin/articles/([a-z0-9-]{1,100})(/delete)?$#D', $path, $m)) {
        requireAdmin();
        isset($m[2]) ? deleteArticle($m[1]) : saveArticle($m[1], body());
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
