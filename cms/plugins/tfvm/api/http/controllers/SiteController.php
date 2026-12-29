<?php namespace Tfvm\Api\Http\Controllers;

use App;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Tfvm\Api\Models\SiteSettings;

class SiteController extends Controller
{
    /**
     * Plain-text keys returned first by GET /api/v1/site.
     * Address, coordinates, and the two link lists follow these.
     */
    private const FIELDS = [
        'missionTitle',
        'missionHeadline',
        'missionDescription',
        'instagramTitle',
        'newsTitle',
        'communityTitle',
        'venueTitle',
    ];

    public function index(): JsonResponse
    {
        // Without a database, SiteSettings returns its defaults, which must not pass for saved content.
        if (!App::hasDatabase()) {
            return response()->json(['message' => 'Site settings unavailable'], 503);
        }

        $data = [];

        foreach (self::FIELDS as $field) {
            $data[$field] = $this->text(SiteSettings::get($field));
        }

        $data['venueAddress'] = $this->text(SiteSettings::get('venueAddress'));
        $data['venueLatitude'] = $this->coordinate(SiteSettings::get('venueLatitude'), -90, 90);
        $data['venueLongitude'] = $this->coordinate(SiteSettings::get('venueLongitude'), -180, 180);
        $data['infoQrCodes'] = $this->links(SiteSettings::get('infoQrCodes'));
        $data['infoLinks'] = $this->links(SiteSettings::get('infoLinks'));

        return response()->json([
            'data' => $data,
        ]);
    }

    /**
     * Plain text only. Empty and non-string values come back as "".
     */
    private function text(mixed $value): string
    {
        if (!is_string($value)) {
            return '';
        }

        return trim($value);
    }

    /**
     * A coordinate as a JSON number, or null when empty or outside the range.
     */
    private function coordinate(mixed $value, float $min, float $max): ?float
    {
        $number = $this->number($value);

        if ($number === null || !is_finite($number) || $number < $min || $number > $max) {
            return null;
        }

        return $number;
    }

    /**
     * A numeric value as a float, or null when empty or not numeric.
     */
    private function number(mixed $value): ?float
    {
        if (is_string($value)) {
            $value = trim($value);
            $value = $value !== '' && is_numeric($value) ? (float) $value : null;
        } elseif (is_int($value)) {
            $value = (float) $value;
        }

        return is_float($value) ? $value : null;
    }

    /**
     * Repeater rows as title and url. A row missing either value is dropped.
     * A missing or empty repeater is an empty list.
     *
     * @return list<array{title: string, url: string}>
     */
    private function links(mixed $value): array
    {
        if (!is_array($value)) {
            return [];
        }

        $rows = [];

        foreach ($value as $row) {
            if (!is_array($row)) {
                continue;
            }

            $title = $this->text($row['title'] ?? null);
            $url = $this->text($row['url'] ?? null);

            if ($title === '' || $url === '') {
                continue;
            }

            $rows[] = [
                'title' => $title,
                'url' => $url,
            ];
        }

        return $rows;
    }
}
