<?php

namespace App\Services\ContestAdapters;

interface ContestAdapterInterface
{
    /**
     * @param  array<int, string>  $tags
     * @param  array<int, string>  $explicitIds
     * @return array<int, array{external_id: string, title: string, rating: int, tags: array<int, string>, url: string}>
     */
    public function fetchProblems(
        array $tags = [],
        int $minRating = 800,
        int $maxRating = 3500,
        array $explicitIds = [],
        int $limit = 6,
    ): array;

    /**
     * @return array{healthy: bool, latency_ms: int, cached_count: int}
     */
    public function healthCheck(): array;
}
