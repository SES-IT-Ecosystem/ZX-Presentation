<?php
/**
 * Serves every page of the site as complete HTML, so search engines and AI
 * assistants can read it without running JavaScript. See api/site.php.
 */
declare(strict_types=1);

// Lets "php -S localhost:8080 -t dist dist/index.php" serve files for local work.
if (PHP_SAPI === 'cli-server') {
    $path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
    if (strpos($path, '/api/') === 0) {
        require __DIR__ . '/api/index.php';
        return;
    }
    if ($path !== '/' && is_file(__DIR__ . $path)) {
        return false;
    }
}

ini_set('display_errors', '0');
try {
    require __DIR__ . '/api/lib.php';
    require __DIR__ . '/api/site.php';
    $page = sitePage();
} catch (Throwable $e) {
    // The site still works in the browser without the server-made content.
    error_log('JameenX site: ' . $e->getMessage());
    $page = (string) file_get_contents(__DIR__ . '/index.html');
}
header('Cache-Control: no-cache');
echo $page;
