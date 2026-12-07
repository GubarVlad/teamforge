<?php

namespace App\Services\ContestAdapters;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class CodeforcesAdapter implements ContestAdapterInterface
{
    private const CACHE_KEY = 'cf_problemset_problems_v2';

    private const CACHE_TTL_SECONDS = 900;

    private string $lastSource = 'cache';

    /**
     * @return array<int, array{contestId: int, index: string, name: string, rating?: int, tags?: array<int, string>}>
     */
    public function getCachedProblemset(bool $forceRefresh = false): array
    {
        if (! $forceRefresh && Cache::has(self::CACHE_KEY)) {
            $cached = Cache::get(self::CACHE_KEY);
            if (is_array($cached) && count($cached) > 50) {
                $this->lastSource = 'cache';

                return $cached;
            }
        }

        try {
            $response = Http::timeout(15)
                ->withHeaders(['User-Agent' => 'TeamForge/1.0'])
                ->get('https://codeforces.com/api/problemset.problems');

            if ($response->successful() && $response->json('status') === 'OK') {
                $problems = $response->json('result.problems', []);
                if (is_array($problems) && count($problems) > 50) {
                    Cache::put(self::CACHE_KEY, $problems, self::CACHE_TTL_SECONDS);
                    $this->lastSource = 'live';

                    return $problems;
                }
            }
        } catch (\Throwable) {
            // Fallback below when offline or rate-limited
        }

        $this->lastSource = 'fallback';

        return $this->fallbackProblems();
    }

    public function getLastSource(): string
    {
        return $this->lastSource;
    }

    public function fetchProblems(
        array $tags = [],
        int $minRating = 800,
        int $maxRating = 3500,
        array $explicitIds = [],
        int $limit = 12,
        bool $shuffle = false,
    ): array {
        $all = $this->getCachedProblemset();
        $results = [];
        $usedIds = [];

        if (! empty($explicitIds)) {
            $byKey = [];
            foreach ($all as $prob) {
                if (isset($prob['contestId'], $prob['index'])) {
                    $key = strtoupper($prob['contestId'].$prob['index']);
                    $byKey[$key] = $prob;
                }
            }

            foreach ($explicitIds as $raw) {
                $clean = strtoupper(trim(str_replace(['CF ', 'CF'], '', $raw)));
                if ($clean === '') {
                    continue;
                }
                if (isset($byKey[$clean])) {
                    $results[] = $this->formatProblem($byKey[$clean]);
                    $usedIds[$clean] = true;
                } else {
                    $results[] = [
                        'external_id' => 'CF '.$clean,
                        'title' => "Codeforces {$clean}",
                        'rating' => $minRating,
                        'tags' => $tags,
                        'url' => $this->buildUrlFromKey($clean),
                    ];
                    $usedIds[$clean] = true;
                }
            }

            if (count($results) >= $limit) {
                return array_slice($results, 0, $limit);
            }
        }

        $normalizedTags = array_map(fn ($t) => strtolower(trim($t)), array_filter($tags));
        $catalogKeys = array_flip(ProblemStatementCatalog::allKeys());
        $candidates = [];
        $fallbackCandidates = [];

        foreach ($all as $prob) {
            if (! $shuffle && count($candidates) >= ($limit - count($results))) {
                break;
            }
            if (! isset($prob['contestId'], $prob['index'], $prob['name'])) {
                continue;
            }
            $key = strtoupper($prob['contestId'].$prob['index']);
            if (isset($usedIds[$key])) {
                continue;
            }

            $rating = (int) ($prob['rating'] ?? 0);
            if ($rating === 0 || $rating < $minRating || $rating > $maxRating) {
                continue;
            }

            if (! empty($normalizedTags)) {
                $probTags = array_map('strtolower', $prob['tags'] ?? []);
                $hasMatch = false;
                foreach ($normalizedTags as $nt) {
                    foreach ($probTags as $pt) {
                        if (str_contains($pt, $nt)) {
                            $hasMatch = true;
                            break 2;
                        }
                    }
                }
                if (! $hasMatch) {
                    continue;
                }
            }

            if (isset($catalogKeys[$key])) {
                $candidates[] = $prob;
            } else {
                $fallbackCandidates[] = $prob;
            }
        }

        // Prefer problems with full statements & real sample tests
        if (count($candidates) < 4) {
            foreach ($all as $prob) {
                if (! isset($prob['contestId'], $prob['index'])) {
                    continue;
                }
                $key = strtoupper($prob['contestId'].$prob['index']);
                if (isset($catalogKeys[$key]) && ! isset($usedIds[$key])) {
                    $candidates[] = $prob;
                }
            }
        }

        if ($shuffle && count($candidates) > 1) {
            shuffle($candidates);
        }
        if ($shuffle && count($fallbackCandidates) > 1) {
            shuffle($fallbackCandidates);
        }

        foreach (array_merge($candidates, $fallbackCandidates) as $prob) {
            if (count($results) >= $limit) {
                break;
            }
            $key = strtoupper($prob['contestId'].$prob['index']);
            if (isset($usedIds[$key])) {
                continue;
            }
            $results[] = $this->formatProblem($prob);
            $usedIds[$key] = true;
        }

        return $results;
    }

    public function healthCheck(): array
    {
        $start = microtime(true);
        $healthy = false;

        try {
            $res = Http::timeout(4)->get('https://codeforces.com/api/contest.list?gym=false');
            $healthy = $res->successful() && $res->json('status') === 'OK';
        } catch (\Throwable) {
            $healthy = false;
        }

        $latencyMs = (int) round((microtime(true) - $start) * 1000);
        $cached = Cache::get(self::CACHE_KEY, []);

        return [
            'healthy' => $healthy,
            'latency_ms' => $latencyMs,
            'cached_count' => is_array($cached) ? count($cached) : 0,
        ];
    }

    /**
     * @param  array{contestId: int, index: string, name: string, rating?: int, tags?: array<int, string>}  $p
     * @return array{external_id: string, title: string, rating: int, tags: array<int, string>, url: string}
     */
    private function formatProblem(array $p): array
    {
        $contestId = $p['contestId'];
        $index = $p['index'];

        return [
            'external_id' => "CF {$contestId}{$index}",
            'title' => $p['name'],
            'rating' => (int) ($p['rating'] ?? 1600),
            'tags' => $p['tags'] ?? [],
            'url' => "https://codeforces.com/problemset/problem/{$contestId}/{$index}",
        ];
    }

    private function buildUrlFromKey(string $key): string
    {
        if (preg_match('/^(\d+)([A-Z]\d*)$/', $key, $m)) {
            return "https://codeforces.com/problemset/problem/{$m[1]}/{$m[2]}";
        }

        return 'https://codeforces.com/problemset';
    }

    /**
     * @return array<int, array{contestId: int, index: string, name: string, rating: int, tags: array<int, string>}>
     */
    private function fallbackProblems(): array
    {
        return [
            ['contestId' => 20, 'index' => 'C', 'name' => 'Dijkstra?', 'rating' => 1900, 'tags' => ['graphs', 'shortest paths']],
            ['contestId' => 449, 'index' => 'B', 'name' => 'Jzzhu and Cities', 'rating' => 2000, 'tags' => ['graphs', 'shortest paths']],
            ['contestId' => 339, 'index' => 'D', 'name' => 'Xenia and Bit Operations', 'rating' => 1700, 'tags' => ['data structures', 'trees']],
            ['contestId' => 706, 'index' => 'D', 'name' => "Vasiliy's Multiset", 'rating' => 1800, 'tags' => ['data structures', 'trees']],
            ['contestId' => 455, 'index' => 'A', 'name' => 'Boredom', 'rating' => 1500, 'tags' => ['dp']],
            ['contestId' => 474, 'index' => 'D', 'name' => 'Flowers', 'rating' => 1700, 'tags' => ['dp']],
            ['contestId' => 189, 'index' => 'A', 'name' => 'Cut Ribbon', 'rating' => 1300, 'tags' => ['dp']],
            ['contestId' => 1133, 'index' => 'F2', 'name' => 'Spanning Tree with One Fixed Degree', 'rating' => 2000, 'tags' => ['graphs', 'trees']],
        ];
    }
}
