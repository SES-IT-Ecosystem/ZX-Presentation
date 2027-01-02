<?php
/**
 * Builds the public pages: title, description, canonical address, structured
 * data and readable HTML for every address on the site, plus the sitemap.
 *
 * Pages written in React are turned into HTML at build time (site/rendered.json)
 * and only completed here. Property, area, category and article pages are made
 * entirely here, from the live database.
 */
declare(strict_types=1);

const PHONE = '+917702688776';
const PHONE_TEXT = '+91 77026 88776';
/** An area-plus-category page needs this many listings before search engines are sent to it. */
const COMBO_MIN = 3;

function h($s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function sitePage(): string
{
    // Not parse_url(), which reads "//name/" as another site.
    $path = rawurldecode(explode('?', $_SERVER['REQUEST_URI'] ?? '/', 2)[0]);
    if ($path === '/sitemap.xml') {
        header('Content-Type: application/xml; charset=utf-8');
        return sitemap();
    }
    header('Content-Type: text/html; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    if ($path !== '/' && substr($path, -1) === '/') {
        moved('/' . trim($path, '/'));
    }
    if ($path === '/admin' || strpos($path, '/admin/') === 0) {
        header('X-Robots-Tag: noindex, nofollow');
        return putHead((string) file_get_contents(dirname(__DIR__) . '/index.html'), '<title>Admin | JameenX</title>');
    }

    $static = content('pages');
    if (isset($static[$path])) {
        return layout(staticPage($path, $static[$path]));
    }
    if (preg_match('#^/property/(JX-[RC]-\d+)$#iD', $path, $m) || preg_match('#^/p/(?:.*-)?(jx-[rc]-\d+)$#iD', $path, $m)) {
        return layout(propertyPage($path, strtoupper($m[1])));
    }
    if ($path === '/hyderabad') {
        return layout(hubIndex());
    }
    if (preg_match('#^/hyderabad/([a-z0-9-]+)(?:/([a-z0-9-]+))?$#D', $path, $m)) {
        $page = hubPage($m[1], $m[2] ?? null);
        if ($page) {
            return layout($page);
        }
    }
    if ($path === '/insights') {
        return layout(insightsPage());
    }
    if (preg_match('#^/insights/([a-z0-9-]+)$#D', $path, $m)) {
        $page = articlePage($m[1]);
        if ($page) {
            return layout($page);
        }
    }
    return layout(missingPage('Page not found', 'The address may have changed. Try one of the links below.'));
}

function moved(string $path): void
{
    // One leading slash only, so this can never send someone to another site.
    $path = '/' . ltrim(str_replace('\\', '/', $path), '/');
    $query = (string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_QUERY);
    $parts = implode('/', array_map('rawurlencode', explode('/', $path)));
    header('Location: ' . siteUrl() . $parts . ($query !== '' ? "?$query" : ''), true, 301);
    exit;
}

/* ---------- Data ---------- */

/** Listings on the website. If the database is down, the ones the site launched with. */
function siteListings(): array
{
    static $list = null;
    if ($list === null) {
        try {
            $list = publishedListings();
        } catch (Throwable $e) {
            error_log('JameenX site: ' . $e->getMessage());
            $seed = json_decode((string) file_get_contents(__DIR__ . '/seed-listings.json'), true) ?: [];
            $list = array_map(function (array $p): array {
                return $p + ['url' => listingUrl($p)];
            }, $seed);
        }
    }
    return $list;
}

function siteArticles(): array
{
    static $list = null;
    if ($list === null) {
        try {
            $list = array_values(array_filter(allArticles(), function (array $a): bool {
                return $a['published'];
            }));
        } catch (Throwable $e) {
            error_log('JameenX site: ' . $e->getMessage());
            $list = content('articles');
        }
    }
    return $list;
}

function siteSettings(): array
{
    try {
        return settings();
    } catch (Throwable $e) {
        return ['ga4' => '', 'google' => '', 'bing' => ''];
    }
}

function bySlug(array $list, string $slug): ?array
{
    foreach ($list as $item) {
        if ($item['slug'] === $slug) {
            return $item;
        }
    }
    return null;
}

/* ---------- Listing wording ---------- */

function isSale(array $p): bool
{
    return in_array($p['intent'], ['buy', 'sale'], true);
}

/** 1234567 as 12,34,567. */
function indian($n): string
{
    [$whole, $part] = explode('.', rtrim(rtrim(number_format((float) $n, 2, '.', ''), '0'), '.') . '.');
    $last = substr($whole, -3);
    $rest = substr($whole, 0, -3);
    $rest = $rest === '' ? '' : preg_replace('/\B(?=(\d\d)+$)/', ',', $rest) . ',';
    return $rest . $last . ($part !== '' ? ".$part" : '');
}

function priceText(array $p): string
{
    if (!empty($p['priceText'])) {
        return $p['priceText'];
    }
    if (empty($p['price'])) {
        return isSale($p) ? 'Price on request' : 'Lease on request';
    }
    $unit = $p['intent'] === 'rent' ? ' / month' : (isSale($p) ? '' : ' / sq ft / mo');
    return '₹' . indian($p['price']) . $unit;
}

function dealText(array $p): string
{
    return isSale($p) ? 'for Sale' : ($p['intent'] === 'rent' ? 'for Rent' : 'for Lease');
}

function areaText(array $p): string
{
    return !empty($p['areaText']) ? $p['areaText'] : (!empty($p['area']) ? indian($p['area']) . ' sq ft' : '');
}

function placeText(array $p): string
{
    return $p['loc'] === '' ? '' : ((!empty($p['locText']) ? $p['locText'] : $p['loc']) . ', Hyderabad');
}

/** As typed, less any stray punctuation at the ends. */
function cleanTitle(array $p): string
{
    return trim($p['title'], " \t-|,.");
}

function shorten(string $s, int $max): string
{
    $s = trim((string) preg_replace('/\s+/u', ' ', $s));
    if (preg_match('/^.{0,' . $max . '}$/us', $s)) {
        return $s;
    }
    return rtrim((string) preg_replace('/\s+\S*$/u', '', cut($s, $max)), ' ,;:-–') . '…';
}

/** "3 BHK Flat for Sale in Miyapur", adding only what the title does not say already. */
function seoTitle(array $p): string
{
    $title = shortTitle($p['title']);
    if (!preg_match('/\bfor (sale|rent|lease)\b/i', $title)) {
        $title .= ' ' . dealText($p);
    }
    $named = array_filter(array_merge([$p['loc']], explode(',', $p['locText'] ?? '')), function (string $part) use ($title): bool {
        return trim($part) !== '' && stripos($title, trim($part)) !== false;
    });
    if ($p['loc'] !== '' && !$named) {
        $title .= ' in ' . $p['loc'];
    }
    return shorten((string) preg_replace_callback('/ for (sale|rent|lease)\b/', function (array $m): string {
        return ' for ' . ucfirst($m[1]);
    }, $title), 70);
}

/* ---------- Which listings belong on which page ---------- */

function inCategory(array $p, array $c): bool
{
    $m = $c['match'];
    if (isset($m['anyIntent']) && $p['intent'] === $m['anyIntent']) {
        return true;
    }
    if (isset($m['kind']) && $p['kind'] !== $m['kind']) {
        return false;
    }
    if (isset($m['intents']) && !in_array($p['intent'], $m['intents'], true)) {
        return false;
    }
    if (isset($m['types']) && !in_array($p['type'], $m['types'], true)) {
        return false;
    }
    return !isset($m['words']) || preg_match('/' . $m['words'] . '/iu', $p['title'] . ' | ' . ($p['ideal'] ?? '')) === 1;
}

function inLocality(array $p, array $l): bool
{
    $place = ' ' . preg_replace('/[^a-z0-9]+/', ' ', strtolower($p['loc'] . ' | ' . ($p['locText'] ?? ''))) . ' ';
    foreach (array_merge([$l['name']], $l['aliases']) as $name) {
        if (strpos($place, ' ' . trim((string) preg_replace('/[^a-z0-9]+/', ' ', strtolower($name))) . ' ') !== false) {
            return true;
        }
    }
    return false;
}

function inHub(?array $c, ?array $l): array
{
    return array_values(array_filter(siteListings(), function (array $p) use ($c, $l): bool {
        return (!$c || inCategory($p, $c)) && (!$l || inLocality($p, $l));
    }));
}

function hubUrl(?array $c, ?array $l): string
{
    return '/hyderabad' . ($l ? '/' . $l['slug'] : '') . ($c ? '/' . $c['slug'] : '');
}

/** Category, area and combined pages that have enough listings for search engines. */
function liveHubs(): array
{
    $out = [];
    $categories = content('categories');
    $localities = content('localities');
    foreach (array_merge([null], $localities) as $l) {
        foreach (array_merge([null], $categories) as $c) {
            if (($l || $c) && count(inHub($c, $l)) >= ($l && $c ? COMBO_MIN : 1)) {
                $out[] = hubUrl($c, $l);
            }
        }
    }
    return $out;
}

/* ---------- Pages ---------- */

function staticPage(string $path, array $meta): array
{
    $main = '';
    // React leaves these out of the build because they come from the database.
    $kinds = ['/' => null, '/residential' => 'Residential', '/commercial' => 'Commercial'];
    if (array_key_exists($path, $kinds)) {
        $list = array_filter(siteListings(), function (array $p) use ($kinds, $path): bool {
            return $kinds[$path] === null || $p['kind'] === $kinds[$path];
        });
        $main = $list ? section('Current properties', cards(array_slice($list, 0, 12))) : '';
    }
    $crumbs = $path === '/' ? [] : [[explode(' | ', $meta[0])[0], $path]];
    return [
        'path' => $path,
        'title' => $meta[0],
        'description' => $meta[1],
        'index' => ($meta[2] ?? '') !== 'noindex',
        'html' => content('rendered')[$path] ?? null,
        'after' => $main,
        'graph' => $crumbs ? [breadcrumbs($crumbs)] : [faqSchema(content('home-faqs'))],
    ];
}

function missingPage(string $title, string $text, string $more = ''): array
{
    http_response_code(404);
    return [
        'path' => null,
        'title' => "$title | JameenX",
        'description' => $text,
        'index' => false,
        'main' => hero('JameenX', $title, $text, [])
            . section('Explore JameenX', '<div class="chips">' . chip('/', 'Home') . chip('/commercial', 'Commercial property') . chip('/residential', 'Homes') . chip('/insights', 'Guides') . chip('/contact', 'Contact us') . '</div>')
            . $more,
    ];
}

function propertyPage(string $path, string $id): array
{
    $p = null;
    foreach (siteListings() as $listing) {
        if ($listing['id'] === $id) {
            $p = $listing;
        }
    }
    if (!$p) {
        $others = array_slice(siteListings(), 0, 3);
        return missingPage('This property is no longer listed', 'It may have been let or sold. Here is what we have now.', $others ? section('Current properties', cards($others)) : '');
    }
    if ($path !== $p['url']) {
        moved($p['url']);
    }

    $title = cleanTitle($p);
    $place = placeText($p);
    $category = null;
    $links = '';
    foreach (content('categories') as $c) {
        if (inCategory($p, $c)) {
            // The narrowest matching category makes the most useful trail.
            if (!$category || count(inHub($c, null)) < count(inHub($category, null))) {
                $category = $c;
            }
            $links .= chip(hubUrl($c, null), $c['name'] . ' in Hyderabad');
        }
    }
    foreach (content('localities') as $l) {
        if (inLocality($p, $l)) {
            $links .= chip(hubUrl(null, $l), 'Property in ' . $l['name']);
        }
    }
    $crumbs = [[$p['kind'], '/' . strtolower($p['kind'])]];
    if ($category) {
        $crumbs[] = [$category['name'], hubUrl($category, null)];
    }

    $imgs = $p['imgs'] ?? [];
    $photo = '<div class="art nophoto"><span>Photos on request</span></div>';
    $thumbs = '';
    if ($imgs) {
        $photo = '<img class="art" id="gal-main" src="' . h($imgs[0]) . '" alt="' . h($title . ($place !== '' ? ", $place" : '')) . '" fetchpriority="high">';
        if (count($imgs) > 1) {
            foreach ($imgs as $i => $src) {
                $thumbs .= '<a href="' . h($src) . '" data-photo' . ($i ? '' : ' class="on"') . ' aria-label="Photo ' . ($i + 1) . ' of ' . count($imgs) . '"><img src="' . h($src) . '" alt="" loading="lazy"></a>';
            }
            $thumbs = '<div class="thumbs">' . $thumbs . '</div>';
        }
    }

    $rows = [['Property ID', $p['id']], ['Location', $place], ['Type', $p['type']], ['Area', areaText($p)], ['BHK', $p['bhk'] ?? ''], ['Fit-out', $p['fit'] ?? '']];
    $rows = array_merge($rows, $p['rows'] ?? [], [['Status', $p['status']], ['Price', priceText($p)], ['Last verified', isset($p['verified']) ? niceDate($p['verified']) : '']]);
    $table = '';
    foreach ($rows as [$label, $value]) {
        if ((string) $value !== '') {
            $table .= '<tr><td>' . h($label) . '</td><td>' . h($value) . '</td></tr>';
        }
    }
    $facts = implode('', array_map(function (string $f): string {
        return '<span>' . h($f) . '</span>';
    }, $p['facts']));

    $faqs = propertyFaqs($p, $title, $place);
    $url = siteUrl() . $p['url'];
    $whatsapp = 'https://wa.me/' . ltrim(PHONE, '+') . '?text=' . rawurlencode("Hello JameenX, I am interested in this property.\n\n$title\nProperty ID: {$p['id']}\n$url");
    $calculator = !empty($p['rent']) && !empty($p['price'])
        ? '<a class="btn outline" href="/invest/calculator?cost=' . (float) $p['price'] . '&amp;rent=' . (float) $p['rent'] . '">Run the numbers</a>' : '';

    $similar = similarListings($p);
    $main = hero($p['kind'], $title, ($place !== '' ? "$place · " : '') . $p['id'], $crumbs)
        . '<section class="section"><div class="wrap detail"><div>'
        . '<div class="pic gallery">' . $photo . '<span class="badge">' . strtoupper(dealText($p)) . '</span></div>' . $thumbs
        . '<h2 class="gap">Property overview</h2>' . richText($p['desc'])
        . (!empty($p['ideal']) ? '<h3 class="gap">Ideal for</h3><p>' . h($p['ideal']) . '</p>' : '')
        . ($facts !== '' ? '<div class="facts">' . $facts . '</div>' : '')
        . (!empty($p['video']) ? '<p class="gap"><a class="btn outline" href="' . h($p['video']) . '" target="_blank" rel="noopener">Watch the video</a></p>' : '')
        . '<table class="table"><thead><tr><th>Detail</th><th>Information</th></tr></thead><tbody>' . $table . '</tbody></table>'
        . '<h2 class="gap">Questions about this property</h2>' . faqHtml($faqs)
        . '</div><aside class="card detail-aside"><div class="eyebrow">' . (isSale($p) ? 'Asking price' : 'Lease terms') . '</div>'
        . '<h2>' . h(priceText($p)) . '</h2><p class="muted">Actual terms, charges and availability require confirmation.</p>'
        . '<a class="btn gold" href="/contact?intent=Schedule%20visit&amp;property=' . $p['id'] . '">Schedule a site visit</a>'
        . '<a class="btn whatsapp" href="' . h($whatsapp) . '" target="_blank" rel="noopener">Ask on WhatsApp</a>'
        . '<a class="btn outline" href="/contact?intent=Property%20enquiry&amp;property=' . $p['id'] . '">Request more information</a>'
        . '<a class="btn outline" href="tel:' . PHONE . '">Call ' . PHONE_TEXT . '</a>' . $calculator
        . '<p class="hint">Our team can coordinate information, viewings and independent verification.</p></aside></div></section>'
        . ($similar ? section('Similar properties', cards($similar), 'tint') : '')
        . ($links !== '' ? section('Keep looking', '<div class="chips">' . $links . '</div>') : '');

    $crumbs[] = [$title, $p['url']];
    return [
        'path' => $p['url'],
        'title' => seoTitle($p) . ' | JameenX',
        'description' => propertyDescription($p),
        'image' => $imgs[0] ?? null,
        'index' => true,
        'main' => $main,
        'graph' => [breadcrumbs($crumbs), listingSchema($p, $title), faqSchema($faqs)],
    ];
}

function propertyDescription(array $p): string
{
    $desc = (string) preg_replace('/^\s*[-•*]\s*/mu', '', $p['desc']);
    $desc = (string) preg_replace('/(?<![.!?:,;])\s*\n+\s*/u', '. ', trim($desc));
    return shorten($desc, 155);
}

/** Answers built only from what the listing states, after any the team wrote. */
function propertyFaqs(array $p, string $title, string $place): array
{
    $faqs = $p['faqs'] ?? [];
    $price = priceText($p);
    $onRequest = stripos($price, 'on request') !== false;
    $faqs[] = [
        isSale($p) ? 'What is the asking price?' : 'What is the rent?',
        $onRequest ? 'It is shared on request. Call or WhatsApp us on ' . PHONE_TEXT . ' and quote ' . $p['id'] . '.'
            : (isSale($p) ? 'The asking price is ' : 'The rent is ') . $price . '. Taxes, registration and other charges are separate unless the listing says otherwise.',
    ];
    if (areaText($p) !== '') {
        $faqs[] = ['How large is it?', 'The listed area is ' . lcfirst(areaText($p)) . '. Ask us whether that is carpet, built-up or chargeable area before you compare it with others.'];
    }
    if ($place !== '') {
        $faqs[] = ['Where is it?', "It is in $place. We share the exact location when we arrange a visit."];
    }
    $faqs[] = ['How do I arrange a visit?', 'Use the site visit button on this page, or call or WhatsApp ' . PHONE_TEXT . ' with the property ID ' . $p['id'] . '.'];
    return $faqs;
}

function similarListings(array $p): array
{
    $scored = [];
    foreach (siteListings() as $i => $o) {
        if ($o['id'] !== $p['id'] && $o['kind'] === $p['kind'] && isSale($o) === isSale($p)) {
            $score = ($o['intent'] === $p['intent'] ? 2 : 0) + ($o['type'] === $p['type'] ? 2 : 0) + ($p['loc'] !== '' && $o['loc'] === $p['loc'] ? 3 : 0);
            $scored[] = [-$score, $i, $o];
        }
    }
    usort($scored, function (array $a, array $b): int {
        return [$a[0], $a[1]] <=> [$b[0], $b[1]];
    });
    return array_column(array_slice($scored, 0, 3), 2);
}

/** Every category and area that has something in it. */
function hubIndex(): array
{
    return [
        'path' => '/hyderabad',
        'title' => 'Property in Hyderabad by Type and Area | JameenX',
        'description' => 'Browse JameenX property in Hyderabad by type, from offices and food court space to homes, or by area, from Gachibowli to Miyapur.',
        'index' => true,
        'main' => hero('Hyderabad', 'Property in Hyderabad by type and area', 'Every type of property and every area we currently have listings for.', [])
            . section('By type', hubChips('category'))
            . section('By area', hubChips('locality'), 'tint')
            . requirement(),
        'graph' => [breadcrumbs([['Hyderabad', '/hyderabad']])],
    ];
}

function hubChips(string $which, string $except = ''): string
{
    $out = '';
    foreach (content($which === 'category' ? 'categories' : 'localities') as $x) {
        [$c, $l] = $which === 'category' ? [$x, null] : [null, $x];
        $n = $x['slug'] === $except ? 0 : count(inHub($c, $l));
        if ($n) {
            $out .= chip(hubUrl($c, $l), $x['name'] . " ($n)");
        }
    }
    return $out === '' ? '' : '<div class="chips">' . $out . '</div>';
}

function hubPage(string $first, ?string $second): ?array
{
    $categories = content('categories');
    $localities = content('localities');
    if ($second !== null) {
        [$l, $c] = [bySlug($localities, $first), bySlug($categories, $second)];
        if (!$l || !$c) {
            return null;
        }
    } else {
        [$l, $c] = [bySlug($localities, $first), bySlug($categories, $first)];
        if (!$l && !$c) {
            return null;
        }
    }
    $list = inHub($c, $l);
    $where = $l ? $l['name'] . ', Hyderabad' : 'Hyderabad';
    $name = $c ? $c['name'] : 'Property';
    $heading = "$name in $where";

    $crumbs = [['Hyderabad', '/hyderabad']];
    if ($l && $c) {
        $crumbs[] = [$l['name'], hubUrl(null, $l)];
    }
    if ($l && $c) {
        $intro = count($list) . ' ' . (count($list) === 1 ? 'property' : 'properties') . ' in this area now. ' . $l['intro'];
    } else {
        $intro = $c ? $c['intro'] : $l['intro'];
    }

    if ($list) {
        $found = cards($list);
        $foundTitle = count($list) === 1 ? '1 property available' : count($list) . ' properties available';
    } else {
        $found = '<div class="empty"><h3>Nothing on the site here right now</h3><p>Not everything we have is listed. Tell us what you need and we will come back with options.</p><a class="btn gold" href="/' . ($c && ($c['match']['kind'] ?? '') === 'Residential' ? 'contact?intent=Residential' : 'commercial/requirement') . '">Tell us what you need</a></div>';
        $foundTitle = 'Current listings';
    }

    $main = hero('Hyderabad', $heading, $intro, $crumbs) . section($foundTitle, $found);
    $graph = [];
    if ($c) {
        $checks = implode('', array_map(function (string $x): string {
            return '<li>' . h($x) . '</li>';
        }, $c['checks']));
        $main .= section('What to check before you decide', '<div class="intro"><ul>' . $checks . '</ul></div>', 'tint');
        if (!$l) {
            $main .= section('Common questions', '<div class="intro">' . faqHtml($c['faqs']) . '</div>');
            $graph[] = faqSchema($c['faqs']);
        }
    }
    $near = '';
    foreach ($l['nearby'] ?? [] as $n) {
        $other = bySlug($localities, slugify($n));
        if ($other && inHub($c, $other)) {
            $near .= chip(hubUrl(null, $other), $n);
        }
    }
    if ($near !== '') {
        $main .= section('Nearby areas', '<div class="chips">' . $near . '</div>');
    }
    $types = '';
    foreach ($categories as $other) {
        $n = count(inHub($other, $l));
        if ($l && $n && (!$c || $other['slug'] !== $c['slug'])) {
            $types .= chip($n >= COMBO_MIN ? hubUrl($other, $l) : hubUrl($other, null), $other['name'] . ($n >= COMBO_MIN ? ' in ' . $l['name'] : ' in Hyderabad'));
        }
    }
    $main .= $types !== '' ? section('By type', '<div class="chips">' . $types . '</div>') : '';
    if (!$l) {
        $main .= section('Other types of property', hubChips('category', $c['slug'])) . section('Areas with listings', hubChips('locality'));
    }
    $main .= requirement();

    $path = hubUrl($c, $l);
    $crumbs[] = [$c ? $c['name'] : $l['name'], $path];
    $graph[] = breadcrumbs($crumbs);
    if ($list) {
        $graph[] = ['@type' => 'ItemList', 'name' => $heading, 'itemListElement' => array_map(function (array $p, int $i): array {
            return ['@type' => 'ListItem', 'position' => $i + 1, 'url' => siteUrl() . $p['url'], 'name' => cleanTitle($p)];
        }, $list, array_keys($list))];
    }
    return [
        'path' => $path,
        'title' => ($c ? "$heading" : "Property for Rent and Sale in $where") . ' | JameenX',
        'description' => $c && !$l ? $c['description'] : shorten(($c ? "$heading. " : '') . $l['intro'], 155),
        'image' => $list[0]['imgs'][0] ?? null,
        'index' => count($list) >= ($l && $c ? COMBO_MIN : 1),
        'main' => $main,
        'graph' => $graph,
    ];
}

function insightsPage(): array
{
    $cards = '';
    foreach (siteArticles() as $a) {
        $cards .= '<article class="card pad service"><div class="num">' . h($a['category']) . '</div><h3><a href="/insights/' . h($a['slug']) . '">' . h($a['title']) . '</a></h3><p>' . h($a['summary']) . '</p><a class="link" href="/insights/' . h($a['slug']) . '">Read more →</a></article>';
    }
    return [
        'path' => '/insights',
        'title' => 'JameenX Insights: Hyderabad Property Guides and Reports',
        'description' => 'Practical guides to leasing, buying, investing in and managing property in Hyderabad, written by the JameenX team.',
        'index' => true,
        'main' => hero('JameenX Insights', 'Market knowledge. Better decisions.', 'Practical guides to leasing, buying and managing property in Hyderabad.', [])
            . section('Guides and reports', $cards !== '' ? '<div class="grid g3">' . $cards . '</div>' : '<p>New guides are on the way.</p>'),
        'graph' => [breadcrumbs([['Insights', '/insights']])],
    ];
}

function articlePage(string $slug): ?array
{
    // Addresses used before the guides had proper names.
    $old = ['how-to-compare-neighbourhoods-hyderabad', 'choosing-a-100-seat-gcc-office', 'understanding-rental-yield', 'managing-a-home-from-abroad'];
    if (isset($old[$slug]) && ctype_digit($slug)) {
        moved('/insights/' . $old[$slug]);
    }
    $a = bySlug(siteArticles(), $slug);
    if (!$a) {
        return null;
    }
    $url = "/insights/$slug";
    $created = substr($a['createdAt'] ?? now(), 0, 10);
    $updated = substr($a['updatedAt'] ?? now(), 0, 10);
    $byline = 'By ' . $a['author'] . ' · ' . ($updated !== $created ? 'Updated ' . niceDate($updated) : niceDate($created));
    $more = '';
    foreach (siteArticles() as $o) {
        if ($o['slug'] !== $slug) {
            $more .= chip('/insights/' . $o['slug'], $o['title']);
        }
    }
    $team = stripos($a['author'], 'JameenX') !== false;
    $crumbs = [['Insights', '/insights']];
    return [
        'path' => $url,
        'title' => shorten($a['title'], 62) . ' | JameenX',
        'description' => shorten($a['summary'], 155),
        'index' => true,
        'type' => 'article',
        'main' => hero($a['category'], $a['title'], $a['summary'], $crumbs)
            . '<section class="section"><div class="wrap"><article class="article"><p class="muted small">' . h($byline) . '</p>' . richText($a['body'])
            . ($a['sources'] !== '' ? '<h2>Sources</h2>' . richText($a['sources']) : '')
            . '<div class="actions"><a class="btn gold" href="/contact">Speak to our team</a><a class="btn outline" href="/hyderabad">See current properties</a></div></article></div></section>'
            . ($more !== '' ? section('More guides', '<div class="chips">' . $more . '</div>', 'tint') : ''),
        'graph' => [breadcrumbs(array_merge($crumbs, [[$a['title'], $url]])), [
            '@type' => 'Article',
            'headline' => $a['title'],
            'description' => $a['summary'],
            'author' => $team ? ['@id' => siteUrl() . '/#organization'] : ['@type' => 'Person', 'name' => $a['author']],
            'publisher' => ['@id' => siteUrl() . '/#organization'],
            'datePublished' => $a['createdAt'] ?? null,
            'dateModified' => $a['updatedAt'] ?? null,
            'mainEntityOfPage' => siteUrl() . $url,
            'inLanguage' => 'en-IN',
        ]],
    ];
}

function niceDate(string $date): string
{
    return gmdate('j F Y', (int) strtotime($date . ' UTC'));
}

/* ---------- HTML pieces ---------- */

function hero(string $kicker, string $title, string $subtitle, array $crumbs): string
{
    $trail = '<a href="/">Home</a>';
    foreach ($crumbs as [$name, $url]) {
        $trail .= ' / <a href="' . h($url) . '">' . h($name) . '</a>';
    }
    if (!$crumbs) {
        $trail .= ' / ' . h($kicker);
    }
    return '<section class="page-hero"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb">' . $trail . '</nav><div class="eyebrow">' . h($kicker) . '</div><h1>' . h($title) . '</h1><p>' . h($subtitle) . '</p></div></section>';
}

function section(string $title, string $html, string $variant = ''): string
{
    if ($html === '') {
        return '';
    }
    return '<section class="section' . ($variant !== '' ? " $variant" : '') . '"><div class="wrap"><div class="section-head"><div><h2>' . h($title) . '</h2></div></div>' . $html . '</div></section>';
}

function requirement(): string
{
    return section('Tell us what you need', '<p>Our team can shortlist options and arrange visits. Call or WhatsApp <a class="link" href="tel:' . PHONE . '">' . PHONE_TEXT . '</a>.</p><div class="actions"><a class="btn gold" href="/commercial/requirement">Submit a business requirement</a><a class="btn outline" href="/contact?intent=Residential">Find a home</a></div>');
}

function chip(string $url, string $label): string
{
    return '<a class="chip" href="' . h($url) . '">' . h($label) . '</a>';
}

/** The same card as src/components/PropertyCard.tsx. */
function cards(array $list): string
{
    $out = '';
    foreach ($list as $p) {
        $title = cleanTitle($p);
        $photo = empty($p['imgs']) ? '<div class="art nophoto"><span>Photos on request</span></div>'
            : '<img class="art cover" src="' . h($p['imgs'][0]) . '" alt="' . h($title) . '" loading="lazy"' . (!empty($p['imgPos']) && preg_match('/^[\w% .-]+$/D', $p['imgPos']) ? ' style="object-position:' . h($p['imgPos']) . '"' : '') . '>';
        $facts = '';
        foreach (array_slice($p['facts'], 0, 2) as $f) {
            $facts .= '<span>' . h($f) . '</span>';
        }
        $out .= '<article class="card property"><div class="pic">' . $photo . '<span class="badge">' . strtoupper(dealText($p)) . '</span></div><div class="pad"><div class="small muted">' . h(($p['loc'] !== '' ? $p['loc'] . ' · ' : '') . $p['type'])
            . '</div><h3><a href="' . h($p['url']) . '">' . h($title) . '</a></h3><div class="price">' . h(priceText($p)) . '</div><div class="facts">' . $facts . '</div><a class="link" href="' . h($p['url']) . '">View property →</a></div></article>';
    }
    return '<div class="grid g3">' . $out . '</div>';
}

function faqHtml(array $faqs): string
{
    $out = '';
    foreach ($faqs as [$q, $a]) {
        $out .= '<div class="faq"><h3>' . h($q) . '</h3><p>' . h($a) . '</p></div>';
    }
    return $out;
}

/**
 * Plain text with a few marks: "## " headings, "- " bullets, "| a | b |" table
 * rows, **bold**, and links (bare, or [words](https://...)). Everything else is escaped.
 */
function richText(string $text): string
{
    $inline = function (string $s): string {
        $s = h(trim($s));
        $s = (string) preg_replace('/\*\*(.+?)\*\*/u', '<strong>$1</strong>', $s);
        return (string) preg_replace_callback('#\[([^\[\]]+)\]\((https?://[^\s()<>]+|/[^\s()<>]*)\)|(?<![\w/"])(https?://[^\s<>()]+[^\s<>().,;:!?])#u', function (array $m): string {
            [$label, $url] = isset($m[3]) ? [$m[3], $m[3]] : [$m[1], $m[2]];
            return '<a href="' . $url . '"' . ($url[0] === '/' ? '' : ' rel="noopener"') . '>' . $label . '</a>';
        }, $s);
    };
    $out = '';
    $open = '';
    $close = ['ul' => '</ul>', 'table' => '</tbody></table></div>', '' => ''];
    foreach (explode("\n", $text) as $row) {
        $row = trim($row);
        $kind = preg_match('/^[-•*]\s+/u', $row) ? 'ul' : (strpos($row, '|') === 0 ? 'table' : '');
        $starts = $kind !== $open;
        if ($starts) {
            $out .= $close[$open] . ($kind === 'ul' ? '<ul>' : '');
            $open = $kind;
        }
        if ($row === '') {
            continue;
        }
        if ($kind === 'ul') {
            $out .= '<li>' . $inline((string) preg_replace('/^[-•*]\s+/u', '', $row)) . '</li>';
        } elseif ($kind === 'table') {
            if (preg_match('/^[|\s:-]+$/', $row)) {
                continue;
            }
            $tag = $starts ? 'th' : 'td';
            $cells = '';
            foreach (explode('|', trim($row, '| ')) as $cell) {
                $cells .= "<$tag>" . $inline($cell) . "</$tag>";
            }
            $out .= $starts ? "<div class=\"table-wrap\"><table class=\"table\"><thead><tr>$cells</tr></thead><tbody>" : "<tr>$cells</tr>";
        } elseif (preg_match('/^(#{2,3})\s+(.+)/u', $row, $m)) {
            $tag = strlen($m[1]) === 2 ? 'h2' : 'h3';
            $out .= "<$tag>" . $inline($m[2]) . "</$tag>";
        } else {
            $out .= '<p>' . $inline($row) . '</p>';
        }
    }
    return $out . $close[$open];
}

/* ---------- Structured data. Only states what the page itself shows. ---------- */

function organization(): array
{
    return [
        '@type' => ['Organization', 'RealEstateAgent'],
        '@id' => siteUrl() . '/#organization',
        'name' => 'JameenX',
        'url' => siteUrl() . '/',
        'logo' => siteUrl() . '/assets/img/favicon-512.png',
        'image' => siteUrl() . '/assets/img/jameenx-campus.webp',
        'description' => 'Hyderabad-based real estate advisory and property discovery platform for commercial leasing, GCC offices, retail space and homes.',
        'telephone' => PHONE,
        'address' => ['@type' => 'PostalAddress', 'addressLocality' => 'Hyderabad', 'addressRegion' => 'Telangana', 'addressCountry' => 'IN'],
        'areaServed' => ['@type' => 'City', 'name' => 'Hyderabad'],
    ];
}

function breadcrumbs(array $crumbs): array
{
    $items = [];
    foreach (array_merge([['Home', '/']], $crumbs) as $i => [$name, $url]) {
        $items[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'item' => siteUrl() . $url];
    }
    return ['@type' => 'BreadcrumbList', 'itemListElement' => $items];
}

function faqSchema(array $faqs): array
{
    return ['@type' => 'FAQPage', 'mainEntity' => array_map(function (array $f): array {
        return ['@type' => 'Question', 'name' => $f[0], 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f[1]]];
    }, $faqs)];
}

function listingSchema(array $p, string $title): array
{
    $home = ['Apartment' => 'Apartment', 'Villa' => 'House'][$p['type']] ?? 'Place';
    $place = ['@type' => $home, 'name' => $title];
    if ($p['loc'] !== '') {
        $place['address'] = ['@type' => 'PostalAddress', 'streetAddress' => $p['locText'] ?? $p['loc'], 'addressLocality' => 'Hyderabad', 'addressRegion' => 'Telangana', 'addressCountry' => 'IN'];
    }
    if ($home !== 'Place') {
        if (!empty($p['area'])) {
            $place['floorSize'] = ['@type' => 'QuantitativeValue', 'value' => $p['area'], 'unitCode' => 'FTK'];
        }
        if (!empty($p['bhk'])) {
            $place['numberOfBedrooms'] = floor($p['bhk']);
        }
    }
    $photos = array_map(function (string $src): array {
        return ['@type' => 'ImageObject', 'contentUrl' => siteUrl() . $src];
    }, $p['imgs'] ?? []);
    $offer = [
        '@type' => 'Offer',
        'url' => siteUrl() . $p['url'],
        'businessFunction' => 'http://purl.org/goodrelations/v1#' . (isSale($p) ? 'Sell' : 'LeaseOut'),
        'offeredBy' => ['@id' => siteUrl() . '/#organization'],
    ];
    if (!empty($p['price'])) {
        if (isSale($p)) {
            $offer += ['price' => $p['price'], 'priceCurrency' => 'INR'];
        } else {
            $offer['priceSpecification'] = ['@type' => 'UnitPriceSpecification', 'price' => $p['price'], 'priceCurrency' => 'INR', 'unitText' => $p['intent'] === 'rent' ? 'per month' : 'per sq ft per month'];
        }
    }
    $out = [
        '@type' => 'RealEstateListing',
        '@id' => siteUrl() . $p['url'],
        'url' => siteUrl() . $p['url'],
        'name' => $title,
        'description' => propertyDescription($p),
        'identifier' => $p['id'],
        'mainEntity' => $place,
        'offers' => $offer,
        'provider' => ['@id' => siteUrl() . '/#organization'],
    ];
    if ($photos) {
        $out['image'] = $photos;
    }
    if (isset($p['verified'])) {
        $out['lastReviewed'] = $p['verified'];
    }
    return $out;
}

/* ---------- Putting a page together ---------- */

function putHead(string $html, string $head): string
{
    // A callback, because a plain replacement would treat "$1" in a title as a code.
    return (string) preg_replace_callback('/<!--head-->.*?<!--\/head-->/s', function () use ($head): string {
        return $head;
    }, $html, 1);
}

function embed($data): string
{
    return (string) json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_INVALID_UTF8_SUBSTITUTE);
}

function layout(array $page): string
{
    $settings = siteSettings();
    $url = $page['path'] === null ? null : siteUrl() . $page['path'];
    $image = siteUrl() . ($page['image'] ?? '/assets/img/jameenx-campus.webp');
    $meta = function (string $key, string $name, string $value): string {
        return "<meta $key=\"$name\" content=\"" . h($value) . '">';
    };

    // jxPath: the address this HTML belongs to, even if someone presses Back before the scripts load.
    $head = '<script>window.jxPath=location.pathname</script><title>' . h($page['title']) . '</title>' . $meta('name', 'description', $page['description'])
        . $meta('name', 'robots', $page['index'] ? 'index, follow, max-image-preview:large' : 'noindex, follow')
        . ($url ? '<link rel="canonical" href="' . h($url) . '">' . $meta('property', 'og:url', $url) : '')
        . $meta('property', 'og:type', $page['type'] ?? 'website') . $meta('property', 'og:site_name', 'JameenX') . $meta('property', 'og:locale', 'en_IN')
        . $meta('property', 'og:title', $page['title']) . $meta('property', 'og:description', $page['description']) . $meta('property', 'og:image', $image)
        . $meta('name', 'twitter:card', 'summary_large_image')
        . ($settings['google'] !== '' ? $meta('name', 'google-site-verification', $settings['google']) : '')
        . ($settings['bing'] !== '' ? $meta('name', 'msvalidate.01', $settings['bing']) : '');
    $graph = array_merge([
        organization(),
        ['@type' => 'WebSite', '@id' => siteUrl() . '/#website', 'name' => 'JameenX', 'url' => siteUrl() . '/', 'publisher' => ['@id' => siteUrl() . '/#organization'], 'inLanguage' => 'en-IN'],
    ], $page['graph'] ?? []);
    $head .= '<script type="application/ld+json">' . embed(['@context' => 'https://schema.org', '@graph' => $graph]) . '</script>'
        . '<script type="application/json" id="jx-listings">' . embed(siteListings()) . '</script>';
    if ($settings['ga4'] !== '') {
        $head .= '<script async src="https://www.googletagmanager.com/gtag/js?id=' . h($settings['ga4']) . '"></script>'
            . '<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","' . h($settings['ga4']) . '")</script>';
    }

    $rendered = content('rendered');
    $body = $page['html'] ?? null;
    if ($body === null) {
        $body = str_replace('@@MAIN@@', $page['main'] ?? '', $rendered['shell']);
    } elseif (($page['after'] ?? '') !== '') {
        $body = str_replace('</main>', $page['after'] . '</main>', $body);
    }
    // A form must not take typing that React would wipe a moment later.
    $body = str_replace('<form', '<form inert', $body);
    $html = putHead((string) file_get_contents(dirname(__DIR__) . '/index.html'), $head);
    return str_replace('<div id="root"></div>', '<div id="root">' . $body . '</div>', $html);
}

/* ---------- Sitemap ---------- */

function sitemap(): string
{
    $urls = [];
    foreach (content('pages') as $path => $meta) {
        if (($meta[2] ?? '') !== 'noindex') {
            $urls[$path] = null;
        }
    }
    $urls['/hyderabad'] = null;
    $urls['/insights'] = null;
    foreach (liveHubs() as $url) {
        $urls[$url] = null;
    }
    $changed = [];
    try {
        $changed = query('SELECT id, updated_at FROM listings')->fetchAll(PDO::FETCH_KEY_PAIR);
    } catch (Throwable $e) {
        error_log('JameenX site: ' . $e->getMessage());
    }
    foreach (siteListings() as $p) {
        $urls[$p['url']] = $changed[$p['id']] ?? null;
    }
    foreach (siteArticles() as $a) {
        $urls['/insights/' . $a['slug']] = $a['updatedAt'] ?? null;
    }
    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
    foreach ($urls as $path => $when) {
        $xml .= '<url><loc>' . h(siteUrl() . $path) . '</loc>' . ($when ? "<lastmod>$when</lastmod>" : '') . "</url>\n";
    }
    return $xml . "</urlset>\n";
}
