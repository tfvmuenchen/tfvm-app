<?php namespace Tfvm\Api\Models;

use System;
use System\Models\SettingModel;

class SiteSettings extends SettingModel
{
    /**
     * @var string settingsCode is the system_settings item key
     */
    public $settingsCode = 'tfvm_api_site_settings';

    /**
     * @var string settingsFields definition file, beside this class
     */
    public $settingsFields = 'fields.yaml';

    /**
     * The only defaults; the frontend has none of its own. On load they are copied
     * onto keys the saved JSON does not contain. A key that is present is
     * kept, including an empty string or a repeater stored as null.
     */
    public function initSettingsData()
    {
        $this->missionTitle = 'Unsere Leidenschaft';
        $this->missionHeadline = 'Tischfußball ist Sport.';
        $this->missionDescription = 'Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.';
        $this->instagramTitle = 'Neues von den Stangen';
        $this->newsTitle = 'Aktuelles aus dem Verein';
        $this->communityTitle = 'Gemeinsam am Tisch';
        $this->venueTitle = 'Wir sind hier';
        $this->infoQrCodes = [
            ['title' => 'TFVM Turniere', 'url' => 'https://chat.whatsapp.com/JTFKNj7SOGCFgFgKe1qMkj'],
            ['title' => 'TFVM-Smalltalk', 'url' => 'https://chat.whatsapp.com/FW49Yl9Iace7KdH13TiVBF'],
        ];
        $this->infoLinks = [
            ['title' => 'Mitglied werden', 'url' => '/tfvm/mitglied-werden'],
            ['title' => 'Infos zum Jugendtraining', 'url' => '/turniere-und-trainings/jugendtraining'],
            ['title' => 'Monster DYP am Montag', 'url' => '/turniere-und-trainings/doppelturnierserie'],
        ];
        $this->venueAddress = "Tischfußballvereinigung München e. V.\nKurt-Eisner-Straße 28\n81735 München\nU5 Haltestelle Quiddestraße (Neuperlach)";
        $this->venueLatitude = 48.105891;
        $this->venueLongitude = 11.652221;
    }

    /**
     * The settings row for this request, without the 24 hour query cache.
     * @return \October\Rain\Database\Model|null
     */
    public function getSettingsRecord()
    {
        if (!System::hasDatabase()) {
            return null;
        }

        $record = $this->newQuery()->first();

        if (!$record) {
            return null;
        }

        $record->fillAbsentSettings();

        return $record;
    }

    /**
     * Copy initSettingsData() onto keys that are not in the saved JSON.
     * A saved empty string or a repeater stored as null stays as it is.
     */
    protected function fillAbsentSettings()
    {
        $saved = $this->value;
        if (!is_array($saved)) {
            $saved = [];
        }

        $defaults = new static;
        $existing = array_fill_keys(array_keys($defaults->getAttributes()), true);
        $defaults->initSettingsData();
        $skip = array_fill_keys($this->getExpandoPassthru(), true);

        foreach ($defaults->getAttributes() as $key => $value) {
            if (isset($existing[$key]) || isset($skip[$key]) || array_key_exists($key, $saved)) {
                continue;
            }

            $this->setAttribute($key, $value);
        }

        $this->syncOriginal();
    }
}
