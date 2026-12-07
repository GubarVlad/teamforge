<?php

namespace App\Services\ContestAdapters;

class ProblemStatementCatalog
{
    /**
     * @return array<int, string>
     */
    public static function allKeys(): array
    {
        return array_keys(self::CATALOG);
    }

    /**
     * @return array{
     *   time_limit: string,
     *   memory_limit: string,
     *   statement: string,
     *   input_spec: string,
     *   output_spec: string,
     *   constraints: string,
     *   sample_input: string,
     *   sample_output: string
     * }|null
     */
    public static function find(string $key): ?array
    {
        $clean = strtoupper(trim(str_replace(['CF ', 'CF'], '', $key)));

        return self::CATALOG[$clean] ?? null;
    }

    private const CATALOG = [
        '20C' => [
            'time_limit' => '1 sec',
            'memory_limit' => '64 MB',
            'statement' => 'You are given a weighted undirected graph. The vertices are enumerated from 1 to n. Your task is to find the shortest path between the vertex 1 and the vertex n.',
            'input_spec' => 'The first line contains two integers n and m (2 ≤ n ≤ 10^5, 0 ≤ m ≤ 10^5), where n is the number of vertices and m is the number of edges. Following m lines contain one edge each in form a_i, b_i and w_i (1 ≤ a_i, b_i ≤ n, 1 ≤ w_i ≤ 10^6).',
            'output_spec' => 'Write the only integer -1 in case of no path. Write the shortest path in opposite case. If there are many solutions, print any of them.',
            'constraints' => '2 ≤ n ≤ 10^5 · 0 ≤ m ≤ 10^5 · 1 ≤ w_i ≤ 10^6',
            'sample_input' => "5 6\n1 2 2\n2 5 5\n2 3 4\n1 4 1\n4 3 3\n3 5 1",
            'sample_output' => '1 4 3 5',
        ],
        '449B' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Jzzhu is the president of country A. There are n cities numbered from 1 to n in his country. City 1 is the capital of A. Also there are m roads connecting the cities, and k train routes from the capital to some cities. Find the maximum number of train routes that can be closed without increasing the shortest distance from city 1 to any city.',
            'input_spec' => 'The first line contains three integers n, m, k (2 ≤ n ≤ 10^5; 1 ≤ m ≤ 3·10^5; 1 ≤ k ≤ 10^5). Each of the next m lines contains u_i, v_i, x_i. Each of the next k lines contains s_i, y_i.',
            'output_spec' => 'Output a single integer representing the maximum number of the train routes which can be closed.',
            'constraints' => '2 ≤ n ≤ 10^5 · 1 ≤ m ≤ 3·10^5 · 1 ≤ k ≤ 10^5',
            'sample_input' => "5 5 3\n1 2 1\n2 3 2\n1 3 3\n3 4 4\n1 5 5\n3 5\n4 5\n5 5",
            'sample_output' => '2',
        ],
        '339D' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Xenia the beginner programmer has a sequence a, consisting of 2^n non-negative integers. She builds a segment-tree-like structure applying bitwise OR and XOR alternately by level and asks m point-update queries, outputting the root value v after each update.',
            'input_spec' => 'The first line contains two integers n and m (1 ≤ n ≤ 17, 1 ≤ m ≤ 10^5). The next line contains 2^n integers a_1, a_2, ..., a_{2^n}. Each of the next m lines contains p and b.',
            'output_spec' => 'Print m integers — the value v after each query.',
            'constraints' => '1 ≤ n ≤ 17 · 1 ≤ m ≤ 10^5 · 0 ≤ a_i < 2^{30}',
            'sample_input' => "2 4\n1 6 3 5\n1 4\n3 4\n1 2\n1 2",
            'sample_output' => "1\n3\n3\n3",
        ],
        '706D' => [
            'time_limit' => '3.5 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Vasiliy has a multiset of integers initially containing only 0. Process q queries: "+ x" (add x), "- x" (remove one occurrence of x), and "? x" (find the maximum value of x XOR y among all y currently in the multiset).',
            'input_spec' => 'The first line contains q (1 ≤ q ≤ 200000). Each of the next q lines contains one query in format "+ x", "- x", or "? x" (1 ≤ x ≤ 10^9).',
            'output_spec' => 'For each "? x" query print the maximum possible XOR value on a separate line.',
            'constraints' => '1 ≤ q ≤ 2·10^5 · 1 ≤ x ≤ 10^9',
            'sample_input' => "10\n+ 8\n+ 9\n+ 11\n+ 6\n+ 1\n? 3\n- 8\n? 3\n? 8\n? 11",
            'sample_output' => "11\n10\n14\n13",
        ],
        '455A' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Alex does not like boredom. Given a sequence a of n integers, on each step he picks an element a_k, earns a_k points, and deletes all elements equal to a_k + 1 and a_k - 1. Find the maximum number of points he can earn.',
            'input_spec' => 'The first line contains integer n (1 ≤ n ≤ 10^5). The second line contains n integers a_1, a_2, ..., a_n (1 ≤ a_i ≤ 10^5).',
            'output_spec' => 'Print a single integer — the maximum number of points Alex can earn.',
            'constraints' => '1 ≤ n ≤ 10^5 · 1 ≤ a_i ≤ 10^5',
            'sample_input' => "9\n1 2 1 3 2 2 2 2 3",
            'sample_output' => '10',
        ],
        '474D' => [
            'time_limit' => '1.5 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Marmot eats red and white flowers. To stay happy, white flowers can only be eaten in contiguous groups of size k. For t queries [a_i, b_i], compute the number of valid ways to eat between a_i and b_i flowers modulo 10^9 + 7.',
            'input_spec' => 'The first line contains two integers t and k (1 ≤ t, k ≤ 10^5). Each of the next t lines contains a_i and b_i (1 ≤ a_i ≤ b_i ≤ 10^5).',
            'output_spec' => 'Print t lines, each with the answer modulo 1000000007.',
            'constraints' => '1 ≤ t, k ≤ 10^5 · 1 ≤ a_i ≤ b_i ≤ 10^5',
            'sample_input' => "3 2\n1 3\n2 3\n4 4",
            'sample_output' => "6\n5\n5",
        ],
        '189A' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Polycarpus has a ribbon of length n. He wants to cut it into pieces such that every piece has length a, b, or c, and the total number of pieces is maximized.',
            'input_spec' => 'The first line contains four space-separated integers n, a, b and c (1 ≤ n, a, b, c ≤ 4000).',
            'output_spec' => 'Print a single integer — the maximum possible number of ribbon pieces.',
            'constraints' => '1 ≤ n, a, b, c ≤ 4000',
            'sample_input' => '5 5 3 2',
            'sample_output' => '2',
        ],
        '4A' => [
            'time_limit' => '1 sec',
            'memory_limit' => '64 MB',
            'statement' => 'Pete and Billy bought a watermelon weighing w kilos. They want to divide it into two parts so that each of the two parts weighs an even number of kilos (positive weight).',
            'input_spec' => 'The first (and the only) input line contains integer number w (1 ≤ w ≤ 100) — the weight of the watermelon.',
            'output_spec' => 'Print YES, if the boys can divide the watermelon into two parts, each weighing even number of kilos; and NO in the opposite case.',
            'constraints' => '1 ≤ w ≤ 100',
            'sample_input' => '8',
            'sample_output' => 'YES',
        ],
        '1A' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Theatre Square in the capital city of Berland has a rectangular shape with the size n × m meters. Flagstones are of the size a × a. What is the least number of flagstones needed to pave the Square?',
            'input_spec' => 'The input contains three positive integer numbers in the first line: n, m and a (1 ≤ n, m, a ≤ 10^9).',
            'output_spec' => 'Write the needed number of flagstones.',
            'constraints' => '1 ≤ n, m, a ≤ 10^9',
            'sample_input' => '6 6 4',
            'sample_output' => '4',
        ],
        '71A' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Sometimes some words like "localization" or "internationalization" are so long that writing them many times in one text is quite tiresome. Let us consider a word too long, if its length is strictly more than 10 characters. All too long words should be replaced with a special abbreviation: first letter, number of letters between first and last, and last letter.',
            'input_spec' => 'The first line contains an integer n (1 ≤ n ≤ 100). Each of the following n lines contains one word of lowercase Latin letters with length from 1 to 100.',
            'output_spec' => 'Print n lines. The i-th line should contain the result of replacing of the i-th word from the input data.',
            'constraints' => '1 ≤ n ≤ 100 · 1 ≤ |s| ≤ 100',
            'sample_input' => "4\nword\nlocalization\ninternationalization\npneumonoultramicroscopicsilicovolcanoconiosis",
            'sample_output' => "word\nl10n\ni18n\np43s",
        ],
        '231A' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'One day three best friends Petya, Vasya and Tonya decided to form a team and take part in programming contests. They will implement a problem if at least two of them are sure about the solution. Count how many problems the team will implement.',
            'input_spec' => 'The first input line contains a single integer n (1 ≤ n ≤ 1000). Each of the next n lines contains three integers (0 or 1) showing if each friend is sure about the problem.',
            'output_spec' => 'Print a single integer — the number of problems the friends will implement on the contest.',
            'constraints' => '1 ≤ n ≤ 1000',
            'sample_input' => "3\n1 1 0\n1 1 1\n1 0 0",
            'sample_output' => '2',
        ],
        '580C' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Kefa decided to celebrate his first big salary by going to a restaurant. The park is a rooted tree of n vertices with root at vertex 1, and leaves are restaurants. Some vertices have cats. Kefa will not go to a restaurant if the path from vertex 1 to it contains more than m consecutive vertices with cats.',
            'input_spec' => 'The first line contains two integers n and m (2 ≤ n ≤ 10^5, 1 ≤ m ≤ n). The second line contains n integers a_1..a_n (0 or 1). Next n - 1 lines describe tree edges.',
            'output_spec' => 'A single integer — the number of leaves Kefa can reach.',
            'constraints' => '2 ≤ n ≤ 10^5 · 1 ≤ m ≤ n',
            'sample_input' => "4 1\n1 1 0 0\n1 2\n1 3\n1 4",
            'sample_output' => '2',
        ],
        '520B' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Vasya has found a strange device with a red button (multiplies the number by 2) and a blue button (subtracts 1). Currently the device displays n, and Vasya wants to get m. Find the minimum number of button clicks.',
            'input_spec' => 'The first and the only line of the input contains two distinct integers n and m (1 ≤ n, m ≤ 10^4).',
            'output_spec' => 'Print a single number — the minimum number of times one needs to push the button required to get the number m out of number n.',
            'constraints' => '1 ≤ n, m ≤ 10^4',
            'sample_input' => '4 6',
            'sample_output' => '2',
        ],
        '279B' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'Valera has t free minutes to read books. There are n books in a row, and reading book i takes a_i minutes. He chooses a starting book i and reads books i, i+1, ... while he has enough time. Find the maximum number of books he can read.',
            'input_spec' => 'The first line contains two integers n and t (1 ≤ n ≤ 10^5, 1 ≤ t ≤ 10^9). The second line contains n integers a_1..a_n (1 ≤ a_i ≤ 10^4).',
            'output_spec' => 'Print a single integer — the maximum number of books Valera can read.',
            'constraints' => '1 ≤ n ≤ 10^5 · 1 ≤ t ≤ 10^9',
            'sample_input' => "4 5\n3 1 2 1",
            'sample_output' => '3',
        ],
        '1352C' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'You are given two positive integers n and k. Print the k-th positive integer that is not divisible by n.',
            'input_spec' => 'The first line contains t (1 ≤ t ≤ 1000) — the number of test cases. Each test case contains two integers n and k (2 ≤ n ≤ 10^9, 1 ≤ k ≤ 10^9).',
            'output_spec' => 'For each test case, print the k-th positive integer that is not divisible by n.',
            'constraints' => '1 ≤ t ≤ 1000 · 2 ≤ n ≤ 10^9 · 1 ≤ k ≤ 10^9',
            'sample_input' => "6\n3 7\n4 12\n2 1000000000\n7 97\n1000000000 1000000000\n2 1",
            'sample_output' => "10\n15\n1999999999\n113\n1000000001\n1",
        ],
        '489C' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'You have a positive integer m and a non-negative integer s. Find the smallest and the largest non-negative integers of length m (without leading zeroes) whose sum of digits equals s.',
            'input_spec' => 'The single line of the input contains a pair of integers m, s (1 ≤ m ≤ 100, 0 ≤ s ≤ 900).',
            'output_spec' => 'Print the pair of required numbers (smallest first, then largest), or "-1 -1" if no such numbers exist.',
            'constraints' => '1 ≤ m ≤ 100 · 0 ≤ s ≤ 900',
            'sample_input' => '2 15',
            'sample_output' => '69 96',
        ],
        '550A' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'You are given a string s. Determine whether s contains two non-overlapping substrings "AB" and "BA".',
            'input_spec' => 'The only line contains a string s of length between 1 and 10^5 consisting of uppercase Latin letters.',
            'output_spec' => 'Print "YES" if s contains non-overlapping "AB" and "BA", otherwise print "NO".',
            'constraints' => '1 ≤ |s| ≤ 10^5',
            'sample_input' => 'ABA',
            'sample_output' => 'NO',
        ],
        '1526C2' => [
            'time_limit' => '1 sec',
            'memory_limit' => '256 MB',
            'statement' => 'There are n potions in a line, with potion i changing your health by a_i. Starting from 0 health, walk from left to right and choose whether to drink each potion without ever letting your health become negative. Maximize the number of potions you drink.',
            'input_spec' => 'The first line contains n (1 ≤ n ≤ 200000). The second line contains n integers a_1..a_n (-10^9 ≤ a_i ≤ 10^9).',
            'output_spec' => 'Print a single integer — the maximum number of potions you can drink.',
            'constraints' => '1 ≤ n ≤ 2·10^5 · -10^9 ≤ a_i ≤ 10^9',
            'sample_input' => "6\n4 -4 1 -3 1 -3",
            'sample_output' => '5',
        ],
        '1398C' => [
            'time_limit' => '2 sec',
            'memory_limit' => '256 MB',
            'statement' => 'You are given an array a_1..a_n consisting of digits 0..9. A subarray a[l..r] is good if the sum of its elements equals r - l + 1 (its length). Count the number of good subarrays.',
            'input_spec' => 'The first line contains t (1 ≤ t ≤ 1000). Each test case has n (1 ≤ n ≤ 10^5) and a string of n digits.',
            'output_spec' => 'For each test case print the number of good subarrays.',
            'constraints' => '1 ≤ t ≤ 1000 · 1 ≤ n ≤ 10^5',
            'sample_input' => "3\n3\n120\n5\n11011\n6\n600005",
            'sample_output' => "3\n6\n1",
        ],
        '1133F2' => [
            'time_limit' => '3 sec',
            'memory_limit' => '256 MB',
            'statement' => 'You are given an undirected unweighted connected graph of n vertices and m edges, and an integer D. Find any spanning tree such that the degree of vertex 1 is exactly D, or report that no such spanning tree exists.',
            'input_spec' => 'The first line contains three integers n, m and D (2 ≤ n ≤ 2·10^5, n - 1 ≤ m ≤ 2·10^5, 1 ≤ D < n). Each of the next m lines contains an edge u_i, v_i.',
            'output_spec' => 'Print "YES" followed by n - 1 edges of the spanning tree, or "NO" if impossible.',
            'constraints' => '2 ≤ n ≤ 2·10^5 · n - 1 ≤ m ≤ 2·10^5',
            'sample_input' => "4 5 1\n1 2\n1 3\n1 4\n2 3\n3 4",
            'sample_output' => "YES\n2 1\n2 3\n3 4",
        ],
    ];
}
