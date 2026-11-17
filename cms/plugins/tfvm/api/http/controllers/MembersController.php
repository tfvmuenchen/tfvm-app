<?php namespace Tfvm\Api\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class MembersController extends Controller
{
    /**
     * Same file the Twig page dadm/mitglieder-verifizierung.htm reads.
     */
    private const VERIFY_CSV = 'app/media/mastore-2026/mastore-2026-verify.csv';

    public function verify(Request $request): JsonResponse
    {
        $number = trim((string) $request->input('verification_number', ''));

        if (!preg_match('/^T\d{5}$/', $number)) {
            return response()->json([
                'message' => 'Invalid verification number',
            ], 422);
        }

        $member = $this->findMember($number);

        if ($member === null) {
            return response()->json([
                'data' => ['found' => false],
            ]);
        }

        return response()->json([
            'data' => [
                'found' => true,
                'member' => $member,
                'verification' => $number,
            ],
        ]);
    }

    private function findMember(string $number): ?string
    {
        $path = storage_path(self::VERIFY_CSV);
        if (!is_file($path)) {
            return null;
        }

        $file = fopen($path, 'r');
        if (!$file) {
            return null;
        }

        try {
            while (($line = fgetcsv($file)) !== false) {
                if (count($line) >= 2 && trim((string) $line[0]) === $number) {
                    return trim((string) $line[1]);
                }
            }
        } finally {
            fclose($file);
        }

        return null;
    }
}
