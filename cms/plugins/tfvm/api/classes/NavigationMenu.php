<?php namespace Tfvm\Api\Classes;

use Cms\Facades\Cms;
use October\Rain\Support\Facades\Url;

class NavigationMenu
{
    public function items(): array
    {
        return array_map(function (array $item) {
            $this->assertHeading($item);

            return $this->item($item);
        }, $this->definition());
    }

    /**
     * Every top-level entry that stays inside the app needs a heading for the page
     * header. Children inherit their group's heading; external links and the
     * admin login leave the app and carry none.
     */
    protected function assertHeading(array $item): void
    {
        if (!empty($item['external']) || ($item['href'] ?? null) === '/adm') {
            return;
        }

        $heading = $item['heading'] ?? null;

        if (!is_string($heading) || trim($heading) === '') {
            throw new NavigationMenuException('Navigation heading missing: ' . $item['label']);
        }
    }

    /**
     * Labels mirror cms/themes/tfvm/partials/nav-items.htm. Theme pages are stored
     * as file names so the href can follow October's page URL, the same way the
     * Twig `| page` filter does. The partial itself is left unchanged.
     */
    protected function definition(): array
    {
        return [
            ['label' => 'Startseite', 'heading' => 'Startseite', 'href' => '/'],
            ['label' => 'News', 'heading' => 'Was sich bei uns so tut.', 'page' => 'news/news'],
            [
                'label' => 'Mannschaften',
                'heading' => 'Wer spielt eigentlich wo?',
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
                'heading' => 'Für alle, die mehr vom Kickern wollen.',
                'children' => [
                    ['label' => 'Doppelturnierserie (DYP)', 'page' => 'turniere-trainings/dyp'],
                    ['label' => 'Kinder- und Jugendtraining', 'page' => 'turniere-trainings/kjt'],
                ],
            ],
            ['label' => 'Spielstätten', 'heading' => 'Unsere Tische haben ein Zuhause.', 'page' => 'orte/spielstaetten'],
            ['label' => 'Medien', 'heading' => 'Bilder, Videos und Erinnerungen.', 'page' => 'media/medien'],
            [
                'label' => 'Verein',
                'heading' => 'Wer wir sind und was uns antreibt.',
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
                'heading' => $item['heading'],
                'href' => null,
                'children' => array_map(fn (array $child) => $this->item($child), $item['children']),
            ];
        }

        $resolved = [
            'label' => $item['label'],
            'href' => $this->href($item),
        ];

        if (isset($item['heading'])) {
            $resolved['heading'] = $item['heading'];
        }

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
            throw new NavigationMenuException($this->unresolvedMessage($page));
        }

        $relative = Url::makeRelative($url);

        if (!is_string($relative) || $relative === '') {
            throw new NavigationMenuException($this->unresolvedMessage($page));
        }

        return $relative;
    }

    protected function unresolvedMessage(mixed $page): string
    {
        $name = is_string($page) && $page !== '' ? $page : '(missing)';

        return 'Navigation page could not be resolved: ' . $name;
    }
}
