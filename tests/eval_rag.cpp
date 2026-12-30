#include "chatbot_core.hpp"
#include "json.hpp"

#include <algorithm>
#include <chrono>
#include <cmath>
#include <cstddef>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <map>
#include <string>
#include <vector>

using json = nlohmann::json;

namespace
{
struct EvalCase
{
    std::string id;
    std::string category;
    std::string query;
    std::vector<std::string> expectedQuestions;
    std::vector<std::string> requiredFacts;
};

struct MethodStats
{
    std::string name;
    std::size_t answerable = 0;
    std::size_t hit1 = 0;
    std::size_t hit4 = 0;
    double mrrSum = 0.0;
    std::size_t factGrounded = 0;
    std::size_t oosTotal = 0;
    std::size_t oosAbstained = 0;
    std::map<std::string, std::pair<std::size_t, std::size_t>> catHit1;
    std::vector<double> latenciesUs;
    std::vector<std::string> misses;
};

std::string lowerSimple(std::string s)
{
    std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c)
                   { return static_cast<char>(std::tolower(c)); });
    return s;
}

bool matchesExpected(const RetrievedChunk &chunk, const EvalCase &tc)
{
    const std::string qNorm = normalizeText(chunk.question);
    for (const std::string &exp : tc.expectedQuestions)
    {
        if (qNorm == normalizeText(exp))
            return true;
    }
    return false;
}

bool containsAllFacts(const std::string &answer, const std::vector<std::string> &facts)
{
    if (facts.empty())
        return false;
    const std::string ansLow = lowerSimple(answer);
    for (const std::string &fact : facts)
    {
        if (ansLow.find(lowerSimple(fact)) == std::string::npos)
            return false;
    }
    return true;
}

double percentile(std::vector<double> values, double p)
{
    if (values.empty())
        return 0.0;
    std::sort(values.begin(), values.end());
    const double idx = (p / 100.0) * static_cast<double>(values.size() - 1);
    const std::size_t lo = static_cast<std::size_t>(std::floor(idx));
    const std::size_t hi = static_cast<std::size_t>(std::ceil(idx));
    const double frac = idx - static_cast<double>(lo);
    return values[lo] * (1.0 - frac) + values[hi] * frac;
}

double mean(const std::vector<double> &values)
{
    if (values.empty())
        return 0.0;
    double sum = 0.0;
    for (double v : values)
        sum += v;
    return sum / static_cast<double>(values.size());
}

template <typename SearchFn>
MethodStats runBenchmark(
    const std::string &name,
    const std::vector<EvalCase> &cases,
    SearchFn searchFn,
    double abstentionThreshold,
    int latencyPasses = 20)
{
    MethodStats stats;
    stats.name = name;

    // 1. Accuracy & grounding pass (single pass)
    for (const EvalCase &tc : cases)
    {
        const auto results = searchFn(tc.query);
        if (tc.category == "out_of_scope")
        {
            ++stats.oosTotal;
            const bool rejected = results.empty() || results[0].score < abstentionThreshold;
            if (rejected)
                ++stats.oosAbstained;
            else
                stats.misses.push_back(tc.id + " [FP " + std::to_string(results[0].score).substr(0, 4) + "] -> " + results[0].question);
            continue;
        }

        ++stats.answerable;
        stats.catHit1[tc.category].second += 1;

        std::size_t foundRank = 0;
        for (std::size_t i = 0; i < results.size(); ++i)
        {
            if (matchesExpected(results[i], tc))
            {
                foundRank = i + 1;
                break;
            }
        }

        if (foundRank == 1)
        {
            ++stats.hit1;
            stats.catHit1[tc.category].first += 1;
        }
        else
        {
            const std::string got = results.empty() ? "(none)" : results[0].question + " (" + std::to_string(results[0].score).substr(0, 4) + ")";
            stats.misses.push_back(tc.id + " [rank=" + (foundRank ? std::to_string(foundRank) : "miss") + "] " + tc.query + " -> " + got);
        }

        if (foundRank >= 1 && foundRank <= 4)
        {
            ++stats.hit4;
            stats.mrrSum += 1.0 / static_cast<double>(foundRank);
        }

        // Fact grounding: top-1 answer must contain every ground-truth fact/entity
        if (!results.empty() && results[0].score >= abstentionThreshold && containsAllFacts(results[0].answer, tc.requiredFacts))
        {
            ++stats.factGrounded;
        }
    }

    // 2. Latency measurement passes (warm CPU, steady_clock)
    stats.latenciesUs.reserve(cases.size() * static_cast<std::size_t>(latencyPasses));
    volatile std::size_t sink = 0;
    for (int pass = 0; pass < latencyPasses; ++pass)
    {
        for (const EvalCase &tc : cases)
        {
            const auto t0 = std::chrono::steady_clock::now();
            const auto results = searchFn(tc.query);
            const auto t1 = std::chrono::steady_clock::now();
            sink += results.size();
            const double us = std::chrono::duration<double, std::micro>(t1 - t0).count();
            stats.latenciesUs.push_back(us);
        }
    }
    (void)sink;

    return stats;
}

double pct(std::size_t num, std::size_t den)
{
    return den == 0 ? 0.0 : (100.0 * static_cast<double>(num)) / static_cast<double>(den);
}
} // namespace

int main(int argc, char **argv)
{
    const std::string kbPath = argc >= 2 ? argv[1] : "Source/knowledge.json";
    const std::string evalPath = argc >= 3 ? argv[2] : "tests/eval_dataset.json";

    std::ifstream kbIn(kbPath, std::ios::binary);
    if (!kbIn.is_open())
    {
        std::cerr << "ERROR: Cannot open knowledge file: " << kbPath << std::endl;
        return 1;
    }
    json kbJson;
    kbIn >> kbJson;
    std::vector<KnowledgeItem> items;
    items.reserve(kbJson.size());
    for (const auto &el : kbJson)
    {
        if (el.contains("question") && el.contains("answer"))
        {
            items.push_back({el["question"].get<std::string>(), el["answer"].get<std::string>()});
        }
    }

    std::ifstream evalIn(evalPath, std::ios::binary);
    if (!evalIn.is_open())
    {
        std::cerr << "ERROR: Cannot open eval dataset: " << evalPath << std::endl;
        return 1;
    }
    json evalJson;
    evalIn >> evalJson;
    std::vector<EvalCase> cases;
    cases.reserve(evalJson.size());
    for (const auto &el : evalJson)
    {
        EvalCase tc;
        tc.id = el["id"].get<std::string>();
        tc.category = el["category"].get<std::string>();
        tc.query = el["query"].get<std::string>();
        for (const auto &q : el["expected_questions"])
            tc.expectedQuestions.push_back(q.get<std::string>());
        for (const auto &f : el["required_facts"])
            tc.requiredFacts.push_back(f.get<std::string>());
        cases.push_back(std::move(tc));
    }

    HybridRagIndex index;
    index.build(items);

    std::cout << "Corpus: " << kbPath << " (" << items.size() << " docs)\n";
    std::cout << "Eval set: " << evalPath << " (" << cases.size() << " queries)\n";
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "HybridRagIndex build time: " << index.buildTimeMs() << " ms (vector_dim=" << index.vectorDim() << ")\n\n";

    // Use production thresholds (offline/auto abstention check at 0.35 matching chatbot.cpp)
    constexpr double kAbstentionThreshold = 0.35;

    std::vector<MethodStats> results;
    results.push_back(runBenchmark("Legacy Overlap", cases, [&](const std::string &q)
                                   { return retrieveRelevantKnowledgeItems(items, q, 4, 0.30); }, kAbstentionThreshold));
    results.push_back(runBenchmark("BM25 Only", cases, [&](const std::string &q)
                                   { return index.searchBM25(q, 4, 0.25); }, kAbstentionThreshold));
    results.push_back(runBenchmark("Vector Only (1024d)", cases, [&](const std::string &q)
                                   { return index.searchVector(q, 4, 0.22); }, kAbstentionThreshold));
    results.push_back(runBenchmark("Hybrid RRF", cases, [&](const std::string &q)
                                   { return index.searchHybrid(q, 4, 0.30); }, kAbstentionThreshold));

    std::cout << "| Method | Hit@1 | Hit@4 (Recall@4) | MRR | Fact Grounding | OOS Abstention | Latency p50 | Latency p95 | Latency mean |\n";
    std::cout << "| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |\n";
    for (const auto &s : results)
    {
        const double mrr = s.answerable ? s.mrrSum / static_cast<double>(s.answerable) : 0.0;
        std::cout << std::fixed << std::setprecision(1)
                  << "| " << s.name
                  << " | " << pct(s.hit1, s.answerable) << "% (" << s.hit1 << "/" << s.answerable << ")"
                  << " | " << pct(s.hit4, s.answerable) << "% (" << s.hit4 << "/" << s.answerable << ")"
                  << " | " << std::setprecision(3) << mrr << std::setprecision(1)
                  << " | " << pct(s.factGrounded, s.answerable) << "% (" << s.factGrounded << "/" << s.answerable << ")"
                  << " | " << pct(s.oosAbstained, s.oosTotal) << "% (" << s.oosAbstained << "/" << s.oosTotal << ")"
                  << " | " << std::setprecision(0) << percentile(s.latenciesUs, 50.0) << " us"
                  << " | " << percentile(s.latenciesUs, 95.0) << " us"
                  << " | " << mean(s.latenciesUs) << " us |\n";
    }

    std::cout << "\nCategory Hit@1 Breakdown:\n";
    std::cout << "| Category | Legacy | BM25 | Vector 1024d | Hybrid RRF |\n";
    std::cout << "| :--- | :---: | :---: | :---: | :---: |\n";
    for (const char *cat : {"exact", "synonym", "typo", "qualifier", "study"})
    {
        std::cout << "| " << cat;
        for (const auto &s : results)
        {
            const auto it = s.catHit1.find(cat);
            if (it != s.catHit1.end())
                std::cout << " | " << it->second.first << "/" << it->second.second;
            else
                std::cout << " | 0/0";
        }
        std::cout << " |\n";
    }

    for (const auto &s : results)
    {
        std::cout << "\n--- Misses / False Positives: " << s.name << " (" << s.misses.size() << ") ---\n";
        for (const auto &m : s.misses)
            std::cout << "  " << m << "\n";
    }

    return 0;
}
