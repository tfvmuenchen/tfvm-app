<?php namespace Tfvm\Api\Console;

use Illuminate\Console\Command;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use SplFileInfo;

/**
 * Copies the October 1 upload tree (dynamic/public) into the October 4
 * uploads disk (storage/app/uploads/public) without overwriting anything.
 *
 * The step is per machine, not per release: uploads are not versioned and
 * every host has its own /var/www/html. Running it again is a no-op, so no
 * "already done" marker is needed. It never deletes from dynamic/.
 */
class CopyLegacyUploads extends Command
{
    protected $signature = 'tfvm:copy-legacy-uploads {--dry-run : List what would be copied without writing}';

    protected $description = 'Copy legacy uploads from dynamic/public into storage/app/uploads/public (skips existing files)';

    public function handle(): int
    {
        $source = base_path('dynamic/public');
        $target = storage_path('app/uploads/public');
        $dryRun = (bool) $this->option('dry-run');

        if (!is_dir($source)) {
            $this->info("Nothing to do: {$source} does not exist.");
            return self::SUCCESS;
        }

        if (!is_dir($target)) {
            $this->error("Target {$target} does not exist. Refusing to create the uploads root.");
            return self::FAILURE;
        }

        $copied = 0;
        $skipped = 0;
        $failed = 0;

        $iterator = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($source, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::SELF_FIRST
        );

        /** @var SplFileInfo $item */
        foreach ($iterator as $item) {
            $relative = ltrim(substr($item->getPathname(), strlen($source)), '/');
            $destination = $target . '/' . $relative;

            if ($item->isDir()) {
                if (!is_dir($destination) && !$dryRun && !$this->makeDirectoryLikeParent($destination)) {
                    $this->error("mkdir failed: {$relative}");
                    $failed++;
                }
                continue;
            }

            if (file_exists($destination)) {
                $skipped++;
                continue;
            }

            if ($dryRun) {
                $this->line("would copy {$relative}");
                $copied++;
                continue;
            }

            if (!is_dir(dirname($destination)) && !$this->makeDirectoryLikeParent(dirname($destination))) {
                $this->error("mkdir failed: " . dirname($relative));
                $failed++;
                continue;
            }

            if (!@copy($item->getPathname(), $destination)) {
                $this->error("copy failed: {$relative}");
                $failed++;
                continue;
            }

            $this->matchOwner($destination, dirname($destination));
            $copied++;
        }

        $verb = $dryRun ? 'would copy' : 'copied';
        $this->info("{$verb}: {$copied}, already present: {$skipped}, failed: {$failed}");

        return $failed === 0 ? self::SUCCESS : self::FAILURE;
    }

    /**
     * Creates a directory with the mode and owner of its nearest existing parent.
     * The explicit chmod bypasses the umask, so running as root with umask 022
     * does not produce 755 root-owned folders that www-data cannot write to.
     */
    protected function makeDirectoryLikeParent(string $path): bool
    {
        $parent = dirname($path);

        if (!is_dir($parent) && !$this->makeDirectoryLikeParent($parent)) {
            return false;
        }

        if (!@mkdir($path)) {
            return false;
        }

        @chmod($path, fileperms($parent) & 0777);
        $this->matchOwner($path, $parent);

        return true;
    }

    /**
     * When running as root, give the new path the owner and group of its parent.
     */
    protected function matchOwner(string $path, string $parent): void
    {
        if (!function_exists('posix_getuid') || posix_getuid() !== 0) {
            return;
        }

        @chown($path, fileowner($parent));
        @chgrp($path, filegroup($parent));
    }
}
