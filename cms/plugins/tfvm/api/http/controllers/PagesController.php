<?php namespace Tfvm\Api\Http\Controllers;

use Cms\Classes\Controller as CmsController;
use Cms\Classes\Page;
use Cms\Classes\Router;
use Cms\Classes\Theme;
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Tfvm\Api\Classes\ImageDimensions;

class PagesController extends Controller
{
    /**
     * Theme page file names without the .htm extension.
     * News, calendar, newsletter, livestream, and the member apps stay off this list.
     */
    private const EXPOSED = [
        'turniere-trainings/dyp',
        'turniere-trainings/kjt',
        'tfvm/geschichte',
        'tfvm/mitgliedwerden',
        'tfvm/presse',
        'tfvm/vereinsrechtliches',
        'tfvm/foerderer',
        'orga/vsatzung',
        'orga/vstrafordnung',
        'orga/vbeitragsordnung',
        'orga/vleistungen',
        'orga/vausweis',
        'rechtliches/impressum',
        'rechtliches/datenschutz',
        'orte/spielstaetten',
        'team/mitmachen',
        'team/team1',
        'team/team2',
        'team/team3',
        'team/team4',
        'team/team5',
        'media/medien',
        'media/instagram',
    ];

    public function show(string $path): JsonResponse
    {
        $theme = Theme::getActiveTheme();
        if (!$theme) {
            return $this->notFound();
        }

        $page = (new Router($theme))->findByUrl('/' . ltrim($path, '/'));

        if (!$page || $page->is_hidden || !$this->isExposed($page)) {
            return $this->notFound();
        }

        $page->layout = null;
        $html = (new CmsController($theme))->runPage($page, ['render' => true]);

        if (!is_string($html)) {
            return $this->notFound();
        }

        return response()->json([
            'data' => [
                'url' => $page->url,
                'title' => $page->title,
                'meta_title' => $this->nullableString($page->meta_title),
                'meta_description' => $this->nullableString($page->meta_description),
                'content_html' => ImageDimensions::annotateHtml($html),
            ],
        ]);
    }

    private function isExposed(Page $page): bool
    {
        return in_array($page->getBaseFileName(), self::EXPOSED, true);
    }

    private function nullableString(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }

        $value = trim($value);

        return $value === '' ? null : $value;
    }

    private function notFound(): JsonResponse
    {
        return response()->json([
            'message' => 'Page not found',
        ], 404);
    }
}
