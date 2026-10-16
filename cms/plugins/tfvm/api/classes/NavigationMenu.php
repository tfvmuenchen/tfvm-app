<?php namespace Tfvm\Api\Classes;

use Cms\Facades\Cms;
use October\Rain\Support\Facades\Url;
use RuntimeException;

class NavigationMenu
{
    public function items(): array
    {
        return array_map(fn (array $item) => $this->item($item), $this->definition());
    }

    /**
     * Labels mirror cms/themes/tfvm/partials/nav-items.htm. Theme pages are stored
     * as file names so the href can follow October's page URL, the same way the
     * Twig `| page` filter does. The partial itself is left unchanged.
     */
    protected function definition(): array
    {
        return [
            ['label' => 'Startseite', 'href' => '/'],
            ['label' => 'News', 'page' => 'news/news'],
            [
                'label' => 'Mannschaften',
                'children' => [
                    ['label' => 'Lust, Liga zu spielen?', 'page' => 'team/mitmachen'],
                    ['label' => 'TFVM 1', 'page' => 'team/team1'],
                    ['label' => 'TFVM 2', 'page' => 'team/team2'],
                    ['label' => 'TFVM 3', 'page' => 'team/team3'],
                    ['label' => 'TFVM 4', 'page' => 'team/team4'],
                    ['label' => 'TFVM 5', 'page' => 'team/team5'],
                ],
            ],
            [
                'label' => 'Turniere und Trainings',
                'children' => [
                    ['label' => 'Doppelturnierserie (DYP)', 'page' => 'turniere-trainings/dyp'],
                    ['label' => 'Kinder- und Jugendtraining', 'page' => 'turniere-trainings/kjt'],
                ],
            ],
            ['label' => 'Spielstätten', 'page' => 'orte/spielstaetten'],
            ['label' => 'Medien', 'page' => 'media/medien'],
            [
                'label' => 'Verein',
                'children' => [
                    ['label' => 'Mitglied werden', 'page' => 'tfvm/mitgliedwerden'],
                    ['label' => 'Geschichte', 'page' => 'tfvm/geschichte'],
                    ['label' => 'Presse', 'page' => 'tfvm/presse'],
                    ['label' => 'Vereinsrechtliches', 'page' => 'tfvm/vereinsrechtliches'],
                    ['label' => 'Mitglieder Verifikation', 'page' => 'dadm/mitglieder-verifizierung'],
                ],
            ],
            [
                'label' => 'Kickerstudio',
                'href' => 'http://www.kickerstudio.de/base/de/kalender/?select_venue=city_22',
                'external' => true,
            ],
            ['label' => 'Login', 'href' => '/adm'],
        ];
    }

    protected function item(array $item): array
    {
        if (isset($item['children'])) {
            return [
                'label' => $item['label'],
                'href' => null,
                'children' => array_map(fn (array $child) => $this->item($child), $item['children']),
            ];
        }

        $resolved = [
            'label' => $item['label'],
            'href' => $this->href($item),
        ];

        if (!empty($item['external'])) {
            $resolved['external'] = true;
        }

        return $resolved;
    }

    protected function href(array $item): string
    {
        if (isset($item['href'])) {
            return $item['href'];
        }

        $page = $item['page'] ?? null;
        $url = is_string($page) ? Cms::pageUrl($page) : null;

        if (!is_string($url) || $url === '') {
            throw new RuntimeException($this->unresolvedMessage($page));
        }

        $relative = Url::makeRelative($url);

        if (!is_string($relative) || $relative === '') {
            throw new RuntimeException($this->unresolvedMessage($page));
        }

        return $relative;
    }

    protected function unresolvedMessage(mixed $page): string
    {
        $name = is_string($page) && $page !== '' ? $page : '(missing)';

        return 'Navigation page could not be resolved: ' . $name;
    }
}
