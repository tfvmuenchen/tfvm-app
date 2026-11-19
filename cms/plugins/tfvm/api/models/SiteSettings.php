<?php namespace Tfvm\Api\Models;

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
     * Defaults match the copy on the public site. They fill the form only
     * until the record is saved; an emptied field stays empty.
     */
    public function initSettingsData()
    {
        $this->heroTitle = "Vier Stangen. Zwei Tore.\nEine Leidenschaft.";
        $this->heroSubtitle = 'Tischfussball aus der Landeshauptstadt';
        $this->missionTitle = 'Unsere Leidenschaft';
        $this->missionHeadline = 'Tischfußball ist Sport.';
        $this->missionDescription = 'Präzision, Reaktion und Taktik machen Tischfußball zu einem anspruchsvollen Wettkampfsport. Wir fördern Talente, leben den Wettbewerb und setzen uns für die Anerkennung unseres Sports ein.';
        $this->newsTitle = 'Aktuelles aus dem Verein';
        $this->communityTitle = 'Gemeinsam am Tisch';
    }
}
