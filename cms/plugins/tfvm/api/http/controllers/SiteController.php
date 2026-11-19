<?php namespace Tfvm\Api\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Tfvm\Api\Models\SiteSettings;

class SiteController extends Controller
{
    /**
     * Keys returned by GET /api/v1/site, in response order.
     */
    private const FIELDS = [
        'heroTitle',
        'heroSubtitle',
        'missionTitle',
        'missionHeadline',
        'missionDescription',
        'newsTitle',
        'communityTitle',
    ];

    public function index(): JsonResponse
    {
        $data = [];

        foreach (self::FIELDS as $field) {
            $data[$field] = $this->text(SiteSettings::get($field));
        }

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
}
