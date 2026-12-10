<?php namespace Tfvm\Api;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use System\Classes\PluginBase;

class Plugin extends PluginBase
{
    public $require = ['RainLab.Blog'];

    public function pluginDetails()
    {
        return [
            'name' => 'TFVM API',
            'description' => 'JSON API for the public React frontend',
            'author' => 'TFVM',
            'icon' => 'icon-code',
        ];
    }

    public function register()
    {
        $this->registerConsoleCommand('tfvm.copy-legacy-uploads', \Tfvm\Api\Console\CopyLegacyUploads::class);
    }

    public function boot()
    {
        RateLimiter::for('tfvm-api', function (Request $request) {
            return Limit::perMinute(60)->by((string) $request->ip());
        });
    }

    public function registerSettings()
    {
        return [
            'site' => [
                'label' => 'Startseite',
                'description' => 'Texte der Startseite für die öffentliche Website. QR-Codes, Links, Adresse und Kartenposition erscheinen auch neben Seiten und Nachrichten.',
                'category' => 'TFVM',
                'icon' => 'icon-home',
                'class' => \Tfvm\Api\Models\SiteSettings::class,
                'order' => 500,
                'keywords' => 'startseite homepage',
            ],
        ];
    }
}
