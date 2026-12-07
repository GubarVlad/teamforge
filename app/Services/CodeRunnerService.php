<?php

namespace App\Services;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class CodeRunnerService
{
    private const TIMEOUT_SECONDS = 2.5;

    /**
     * @return array{
     *   passed: bool,
     *   verdict: 'AC'|'WA'|'TLE'|'CE'|'RE',
     *   runtime_ms: int,
     *   memory_mb: string,
     *   message: string,
     *   actual_output: string,
     *   expected_output: string,
     *   compiler_error: string|null
     * }
     */
    public function run(string $code, string $language, string $sampleInput, string $expectedOutput): array
    {
        $workDir = storage_path('app/runner/jobs/'.Str::uuid());
        File::ensureDirectoryExists($workDir);

        try {
            $isPython = str_contains(strtolower($language), 'python');

            if ($isPython) {
                $srcPath = $workDir.'/solution.py';
                File::put($srcPath, $code);
                $pythonBin = $this->findBinary(['/opt/homebrew/bin/python3', '/usr/bin/python3', 'python3']);

                return $this->executeCommand(
                    [$pythonBin, $srcPath],
                    $workDir,
                    $sampleInput,
                    $expectedOutput,
                );
            }

            // Default: C++20
            $this->ensureBitsHeader();
            $srcPath = $workDir.'/solution.cpp';
            $binPath = $workDir.'/solution';
            File::put($srcPath, $code);

            $includeDir = storage_path('app/runner/include');
            $gppBin = $this->findBinary(['/usr/bin/g++', '/opt/homebrew/bin/g++', 'g++']);

            $compile = $this->runProcess(
                [$gppBin, '-std=c++20', '-O2', '-I', $includeDir, $srcPath, '-o', $binPath],
                $workDir,
                '',
                10.0,
            );

            if ($compile['exit_code'] !== 0) {
                return [
                    'passed' => false,
                    'verdict' => 'CE',
                    'runtime_ms' => 0,
                    'memory_mb' => '0.0 MB',
                    'message' => 'Compilation Error',
                    'actual_output' => '',
                    'expected_output' => trim($expectedOutput),
                    'compiler_error' => trim($compile['stderr'] ?: $compile['stdout']),
                ];
            }

            return $this->executeCommand([$binPath], $workDir, $sampleInput, $expectedOutput);
        } finally {
            File::deleteDirectory($workDir);
        }
    }

    /**
     * @param  array<int, string>  $cmd
     * @return array{
     *   passed: bool,
     *   verdict: 'AC'|'WA'|'TLE'|'CE'|'RE',
     *   runtime_ms: int,
     *   memory_mb: string,
     *   message: string,
     *   actual_output: string,
     *   expected_output: string,
     *   compiler_error: string|null
     * }
     */
    private function executeCommand(array $cmd, string $cwd, string $input, string $expected): array
    {
        $res = $this->runProcess($cmd, $cwd, $input, self::TIMEOUT_SECONDS);

        if ($res['timed_out']) {
            return [
                'passed' => false,
                'verdict' => 'TLE',
                'runtime_ms' => (int) round(self::TIMEOUT_SECONDS * 1000),
                'memory_mb' => '4.2 MB',
                'message' => 'Time Limit Exceeded (> 2.5s)',
                'actual_output' => trim($res['stdout']),
                'expected_output' => trim($expected),
                'compiler_error' => null,
            ];
        }

        if ($res['exit_code'] !== 0) {
            return [
                'passed' => false,
                'verdict' => 'RE',
                'runtime_ms' => $res['runtime_ms'],
                'memory_mb' => '2.4 MB',
                'message' => 'Runtime Error (exit code '.$res['exit_code'].')',
                'actual_output' => trim($res['stdout']),
                'expected_output' => trim($expected),
                'compiler_error' => trim($res['stderr']) ?: null,
            ];
        }

        $normActual = $this->normalizeOutput($res['stdout']);
        $normExpected = $this->normalizeOutput($expected);
        $passed = $normActual === $normExpected;

        return [
            'passed' => $passed,
            'verdict' => $passed ? 'AC' : 'WA',
            'runtime_ms' => max(1, $res['runtime_ms']),
            'memory_mb' => '2.8 MB',
            'message' => $passed ? 'Sample 1 passed (AC)' : 'Wrong Answer on Sample 1',
            'actual_output' => trim($res['stdout']),
            'expected_output' => trim($expected),
            'compiler_error' => null,
        ];
    }

    /**
     * @param  array<int, string>  $cmd
     * @return array{exit_code: int, stdout: string, stderr: string, runtime_ms: int, timed_out: bool}
     */
    private function runProcess(array $cmd, string $cwd, string $stdin, float $timeoutSec): array
    {
        $descriptors = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ];

        $start = microtime(true);
        $process = proc_open($cmd, $descriptors, $pipes, $cwd);

        if (! is_resource($process)) {
            return [
                'exit_code' => 1,
                'stdout' => '',
                'stderr' => 'Failed to start process',
                'runtime_ms' => 0,
                'timed_out' => false,
            ];
        }

        fwrite($pipes[0], $stdin);
        fclose($pipes[0]);

        stream_set_blocking($pipes[1], false);
        stream_set_blocking($pipes[2], false);

        $stdout = '';
        $stderr = '';
        $timedOut = false;

        while (true) {
            $status = proc_get_status($process);
            $stdout .= stream_get_contents($pipes[1]) ?: '';
            $stderr .= stream_get_contents($pipes[2]) ?: '';

            if (! $status['running']) {
                break;
            }

            if ((microtime(true) - $start) > $timeoutSec) {
                $timedOut = true;
                proc_terminate($process, 9);
                break;
            }

            usleep(10000);
        }

        $stdout .= stream_get_contents($pipes[1]) ?: '';
        $stderr .= stream_get_contents($pipes[2]) ?: '';
        fclose($pipes[1]);
        fclose($pipes[2]);

        $exitCode = proc_close($process);
        $runtimeMs = (int) round((microtime(true) - $start) * 1000);

        return [
            'exit_code' => $timedOut ? 124 : $exitCode,
            'stdout' => $stdout,
            'stderr' => $stderr,
            'runtime_ms' => $runtimeMs,
            'timed_out' => $timedOut,
        ];
    }

    private function normalizeOutput(string $text): string
    {
        $lines = preg_split('/\R/', trim($text)) ?: [];

        return implode("\n", array_map('rtrim', $lines));
    }

    private function findBinary(array $candidates): string
    {
        foreach ($candidates as $path) {
            if (str_starts_with($path, '/') && file_exists($path)) {
                return $path;
            }
        }

        return end($candidates);
    }

    private function ensureBitsHeader(): void
    {
        $bitsPath = storage_path('app/runner/include/bits/stdc++.h');
        if (file_exists($bitsPath)) {
            return;
        }

        File::ensureDirectoryExists(dirname($bitsPath));
        File::put($bitsPath, <<<'CPP'
#pragma once
#include <algorithm>
#include <array>
#include <bitset>
#include <cassert>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <deque>
#include <functional>
#include <iomanip>
#include <iostream>
#include <limits>
#include <list>
#include <map>
#include <numeric>
#include <queue>
#include <set>
#include <sstream>
#include <stack>
#include <string>
#include <tuple>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>
CPP);
    }
}
