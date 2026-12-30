#pragma once

#if defined(_WIN32)
#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#endif

#include <algorithm>
#include <array>
#include <cctype>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <fstream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>

struct KnowledgeItem
{
    std::string question;
    std::string answer;
};

struct RetrievedChunk
{
    std::string question;
    std::string answer;
    std::string category;
    double score = 0.0;
    double bm25Score = 0.0;
    double vectorScore = 0.0;
    double rrfScore = 0.0;
    std::string retrievalMethod;
};

inline std::string trim(const std::string &value)
{
    std::size_t begin = 0;

    while (begin < value.size() &&
           std::isspace(static_cast<unsigned char>(value[begin])))
    {
        ++begin;
    }

    std::size_t end = value.size();

    while (end > begin &&
           std::isspace(static_cast<unsigned char>(value[end - 1])))
    {
        --end;
    }

    return value.substr(begin, end - begin);
}

inline std::string toLower(std::string value)
{
    std::transform(
        value.begin(),
        value.end(),
        value.begin(),
        [](unsigned char c)
        { return static_cast<char>(std::tolower(c)); });

    return value;
}

inline std::string stripSurroundingQuotes(std::string value)
{
    value = trim(value);
    if (value.size() >= 2 &&
        ((value.front() == '"' && value.back() == '"') ||
         (value.front() == '\'' && value.back() == '\'')))
    {
        return value.substr(1, value.size() - 2);
    }
    return value;
}

inline bool timingSafeCompare(const std::string &a, const std::string &b)
{
    const std::size_t aLen = a.size();
    const std::size_t bLen = b.size();
    const std::size_t maxLen = (std::max)(aLen, bLen);

    volatile std::size_t diff = aLen ^ bLen;
    for (std::size_t i = 0; i < maxLen; ++i)
    {
        unsigned char byteA = (i < aLen) ? static_cast<unsigned char>(a[i]) : 0;
        unsigned char byteB = (i < bLen) ? static_cast<unsigned char>(b[i]) : 0;
        diff |= static_cast<std::size_t>(byteA ^ byteB);
    }
    return (diff == 0);
}

inline std::string normalizeText(const std::string &value)
{
    std::string normalized = toLower(value);
    {
        std::size_t pos = 0;
        while ((pos = normalized.find("c++", pos)) != std::string::npos)
        {
            normalized.replace(pos, 3, " cplusplus ");
            pos += 11;
        }
    }
    std::string output;
    output.reserve(normalized.size());

    bool previousSpace = false;

    for (char c : normalized)
    {
        if (std::isalnum(static_cast<unsigned char>(c)))
        {
            output.push_back(c);
            previousSpace = false;
        }
        else if (!previousSpace)
        {
            output.push_back(' ');
            previousSpace = true;
        }
    }

    return trim(output);
}

inline std::string canonicalToken(const std::string &token)
{
    static const std::unordered_map<std::string, std::string> synonyms = {
        {"cpp", "cplusplus"}, {"cxx", "cplusplus"}, {"cplusplus", "cplusplus"},
        {"js", "javascript"}, {"javascript", "javascript"},
        {"ai", "artificialintelligence"}, {"artificial", "artificial"}, {"intelligence", "intelligence"},
        {"bot", "chatbot"}, {"chatbot", "chatbot"},
        {"faq", "frequentlyaskedquestions"}, {"question", "question"}, {"questions", "question"},
        {"answer", "answer"}, {"answers", "answer"},
        {"api", "applicationprogramminginterface"}, {"interface", "applicationprogramminginterface"},
        {"application", "application"}, {"programming", "programming"},
        {"html", "html"}, {"css", "css"}, {"styling", "style"}, {"style", "style"},
        {"webpage", "web"}, {"website", "web"}, {"web", "web"},
        {"file", "file"}, {"files", "file"}, {"handling", "handling"},
        {"history", "history"}, {"conversation", "conversation"}, {"conversations", "conversation"},
        {"help", "help"}, {"doing", "do"}, {"does", "do"}, {"work", "work"}, {"working", "work"},
        {"use", "use"}, {"using", "use"}, {"make", "create"}, {"making", "create"},
        {"ctc", "creativecollege"}, {"creative", "creativecollege"}, {"college", "creativecollege"},
        {"bca", "bca"}, {"mca", "mca"}, {"bba", "bba"}, {"mba", "mba"},
        {"fees", "fee"}, {"fee", "fee"}, {"hostels", "hostel"}, {"hostel", "hostel"},
        {"placements", "placement"}, {"placement", "placement"},
        {"courses", "course"}, {"course", "course"},
        {"admissions", "admission"}, {"admission", "admission"},
        {"contacts", "contact"}, {"contact", "contact"},
        {"address", "address"}, {"where", "location"}, {"located", "location"}, {"location", "location"},
        {"phone", "contact"}, {"email", "contact"}, {"scholarships", "scholarship"},
        {"helpline", "contact"}, {"call", "contact"},
        {"faculty", "faculty"}, {"faculties", "faculty"}, {"teacher", "faculty"}, {"teachers", "faculty"}, {"professor", "faculty"}, {"professors", "faculty"},
        {"salary", "package"}, {"lpa", "package"}, {"ctcpackage", "package"},
        {"timings", "timing"}, {"timing", "timing"}, {"hours", "timing"},
        {"seats", "seat"}, {"seat", "seat"}, {"intake", "seat"},
        {"notices", "notice"}, {"notice", "notice"},
        {"documents", "document"}, {"document", "document"},
        {"clubs", "club"}, {"club", "club"}, {"events", "event"}, {"event", "event"}};
    const auto &it = synonyms.find(token);
    return it == synonyms.end() ? token : it->second;
}

inline const std::unordered_map<std::string, bool> &ragStopWords()
{
    static const std::unordered_map<std::string, bool> stopWords = {
        {"what", true}, {"is", true}, {"are", true}, {"the", true}, {"a", true}, {"an", true},
        {"your", true}, {"you", true}, {"how", true}, {"who", true}, {"can", true}, {"do", true},
        {"to", true}, {"of", true}, {"and", true}, {"in", true}, {"for", true}, {"on", true},
        {"this", true}, {"that", true}, {"tell", true}, {"me", true}, {"please", true}, {"about", true}};
    return stopWords;
}

inline std::vector<std::string> intelligenceTokenList(const std::string &value)
{
    const auto &stopWords = ragStopWords();
    std::vector<std::string> result;
    std::istringstream stream(normalizeText(value));
    std::string token;
    while (stream >> token)
    {
        if (stopWords.find(token) != stopWords.end())
            continue;
        result.push_back(canonicalToken(token));
    }
    return result;
}

inline std::vector<std::string> intelligenceTokens(const std::string &value)
{
    std::vector<std::string> result = intelligenceTokenList(value);
    std::sort(result.begin(), result.end());
    result.erase(std::unique(result.begin(), result.end()), result.end());
    return result;
}

inline std::string inferKnowledgeCategory(const std::string &question)
{
    const std::string q = normalizeText(question);
    if (q.find("college") != std::string::npos || q.find("creative") != std::string::npos ||
        q.find("ctc") != std::string::npos || q.find("campus") != std::string::npos ||
        q.find("admission") != std::string::npos || q.find("course") != std::string::npos ||
        q.find("fee") != std::string::npos || q.find("hostel") != std::string::npos ||
        q.find("placement") != std::string::npos || q.find("scholarship") != std::string::npos ||
        q.find("bca") != std::string::npos || q.find("mca") != std::string::npos ||
        q.find("bba") != std::string::npos || q.find("mba") != std::string::npos ||
        q.find("angul") != std::string::npos || q.find("utkal") != std::string::npos ||
        q.find("guide") != std::string::npos || q.find("swastik") != std::string::npos ||
        q.find("website") != std::string::npos || q.find("portal") != std::string::npos ||
        q.find("technocrat") != std::string::npos || q.find("tech fest") != std::string::npos ||
        q.find("library") != std::string::npos || q.find("canteen") != std::string::npos ||
        q.find("transport") != std::string::npos || q.find("bus") != std::string::npos ||
        q.find("sports") != std::string::npos || q.find("gym") != std::string::npos ||
        q.find("recruiter") != std::string::npos || q.find("company") != std::string::npos ||
        q.find("eligibility") != std::string::npos || q.find("chairman") != std::string::npos ||
        q.find("principal") != std::string::npos || q.find("dean") != std::string::npos ||
        q.find("aicte") != std::string::npos || q.find("eoa") != std::string::npos ||
        q.find("bput") != std::string::npos || q.find("ojee") != std::string::npos ||
        q.find("mission 40") != std::string::npos || q.find("job a thon") != std::string::npos ||
        q.find("iqac") != std::string::npos || q.find("eqfc") != std::string::npos ||
        q.find("icc") != std::string::npos || q.find("grc") != std::string::npos ||
        q.find("sc st") != std::string::npos || q.find("viksit") != std::string::npos ||
        q.find("vikshit") != std::string::npos || q.find("ckf") != std::string::npos ||
        q.find("faculty") != std::string::npos || q.find("warden") != std::string::npos ||
        q.find("disha") != std::string::npos || q.find("csr") != std::string::npos ||
        q.find("package") != std::string::npos || q.find("whatsapp") != std::string::npos ||
        q.find("notice") != std::string::npos || q.find("gymkhana") != std::string::npos ||
        q.find("value added") != std::string::npos || q.find("enhancement") != std::string::npos ||
        q.find("cultural") != std::string::npos || q.find("award") != std::string::npos ||
        q.find("brochure") != std::string::npos || q.find("mahima") != std::string::npos ||
        q.find("krushnasish") != std::string::npos || q.find("bhabani") != std::string::npos ||
        q.find("manoj") != std::string::npos || q.find("monika") != std::string::npos ||
        q.find("subhrajyoti") != std::string::npos || q.find("sarat") != std::string::npos ||
        q.find("abhishek") != std::string::npos || q.find("satya") != std::string::npos ||
        q.find("timing") != std::string::npos || q.find("document") != std::string::npos)
        return "Creative Techno College";
    if (q.find("cpp") != std::string::npos || q.find("cplusplus") != std::string::npos || q.find("html") != std::string::npos || q.find("css") != std::string::npos || q.find("javascript") != std::string::npos)
        return "Technology";
    if (q.find("api") != std::string::npos || q.find("application programming interface") != std::string::npos || q.find("ai") != std::string::npos || q.find("artificial intelligence") != std::string::npos)
        return "AI & APIs";
    if (q.find("file") != std::string::npos)
        return "File Handling";
    if (q.find("chat") != std::string::npos || q.find("conversation") != std::string::npos || q.find("name") != std::string::npos)
        return "Chatbot Basics";
    return "General";
}

inline bool containsKeyword(const std::string &message, const std::vector<std::string> &keywords)
{
    const std::string normalizedMessage = normalizeText(message);

    for (const std::string &keyword : keywords)
    {
        const std::string normalizedKeyword = normalizeText(keyword);
        if (normalizedKeyword.empty())
        {
            continue;
        }

        if (normalizedMessage == normalizedKeyword)
        {
            return true;
        }
    }

    return false;
}

inline std::string keywordResponse(const std::string &message)
{
    if (containsKeyword(message, {"hi", "hello", "hey", "good morning", "good afternoon", "good evening"}))
    {
        return "Hello! How can I help you today?";
    }

    if (containsKeyword(message, {"bye", "goodbye", "see you", "see you later"}))
    {
        return "Goodbye! Have a nice day!";
    }

    if (containsKeyword(message, {"thanks", "thank you"}))
    {
        return "You're welcome! I'm happy to help.";
    }

    return "";
}

inline bool atomicWriteFile(const std::string &targetPath, const std::string &content, std::string &error, const std::string &ioFailureMsg)
{
    const std::string tempPath = targetPath + ".tmp";
    std::ofstream output(tempPath, std::ios::out | std::ios::trunc | std::ios::binary);
    if (!output.is_open())
    {
        error = ioFailureMsg;
        return false;
    }

    output.write(content.data(), static_cast<std::streamsize>(content.size()));
    output.flush();
    const bool writeOk = !output.fail();
    output.close();
    if (!writeOk || output.fail())
    {
        std::remove(tempPath.c_str());
        error = ioFailureMsg;
        return false;
    }

#if defined(_WIN32)
    if (!MoveFileExA(tempPath.c_str(), targetPath.c_str(), MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH))
#else
    if (std::rename(tempPath.c_str(), targetPath.c_str()) != 0)
#endif
    {
        std::remove(tempPath.c_str());
        error = ioFailureMsg;
        return false;
    }

    return true;
}

inline std::vector<RetrievedChunk> retrieveRelevantKnowledgeItems(
    const std::vector<KnowledgeItem> &items,
    const std::string &message,
    std::size_t topK = 3,
    double minScore = 0.28)
{
    std::vector<RetrievedChunk> results;
    const std::string normalizedMessage = normalizeText(message);
    if (normalizedMessage.empty())
    {
        return results;
    }

    const std::vector<std::string> messageTokens = intelligenceTokens(normalizedMessage);

    for (const KnowledgeItem &item : items)
    {
        const std::string normalizedQuestion = normalizeText(item.question);
        double score = 0.0;

        if (normalizedMessage == normalizedQuestion)
        {
            score = 1.0;
        }

        const std::vector<std::string> questionTokens = intelligenceTokens(normalizedQuestion);
        if (!messageTokens.empty() && !questionTokens.empty())
        {
            std::size_t overlap = 0;
            bool hasNonLocationOverlap = false;
            for (const std::string &token : messageTokens)
            {
                if (std::find(questionTokens.begin(), questionTokens.end(), token) != questionTokens.end())
                {
                    ++overlap;
                    if (token != "location")
                    {
                        hasNonLocationOverlap = true;
                    }
                }
            }
            if (!hasNonLocationOverlap)
            {
                continue;
            }
            const double coverage = static_cast<double>(overlap) / static_cast<double>((std::max)(static_cast<std::size_t>(1), questionTokens.size()));
            const double messageCoverage = static_cast<double>(overlap) / static_cast<double>((std::max)(static_cast<std::size_t>(1), messageTokens.size()));
            double tokenScore = 0.35 * coverage + 0.65 * messageCoverage;

            // Avoid ranking specialized sub-topic FAQs above course overviews for broad queries.
            static const std::vector<std::string> qualifierTokens = {
                "eligibility", "admission", "fee", "seat", "seats", "syllabus",
                "lab", "experiment", "experiments", "exam", "pattern", "hostel",
                "transport", "bus", "library", "canteen", "scholarship", "placement", "recruiters"};
            bool questionHasUnrequestedQualifier = false;
            for (const std::string &qTok : questionTokens)
            {
                if (std::find(qualifierTokens.begin(), qualifierTokens.end(), qTok) != qualifierTokens.end() &&
                    std::find(messageTokens.begin(), messageTokens.end(), qTok) == messageTokens.end())
                {
                    questionHasUnrequestedQualifier = true;
                    break;
                }
            }
            if (questionHasUnrequestedQualifier)
            {
                tokenScore *= 0.65;
            }
            score = (std::max)(score, tokenScore);
        }

        if (normalizedQuestion.length() >= 4)
        {
            const std::string paddedMessage = " " + normalizedMessage + " ";
            const std::string paddedQuestion = " " + normalizedQuestion + " ";
            if (paddedMessage.find(paddedQuestion) != std::string::npos)
            {
                score = (std::max)(score, 0.88);
            }
            else if (normalizedMessage.length() >= 6 && paddedQuestion.find(paddedMessage) != std::string::npos)
            {
                score = (std::max)(score, 0.75);
            }
        }

        if (!messageTokens.empty() && !item.answer.empty())
        {
            const std::string normalizedAnswer = normalizeText(item.answer);
            const std::vector<std::string> answerTokens = intelligenceTokens(normalizedAnswer);
            if (!answerTokens.empty())
            {
                std::size_t answerOverlap = 0;
                for (const std::string &token : messageTokens)
                {
                    if (std::find(answerTokens.begin(), answerTokens.end(), token) != answerTokens.end())
                    {
                        ++answerOverlap;
                    }
                }
                const double ansCoverage = static_cast<double>(answerOverlap) / static_cast<double>((std::max)(static_cast<std::size_t>(1), messageTokens.size()));
                if (ansCoverage > 0.3)
                {
                    score = (std::max)(score, 0.65 * score + 0.35 * ansCoverage);
                }
            }
        }

        if (score >= minScore)
        {
            RetrievedChunk chunk;
            chunk.question = item.question;
            chunk.answer = item.answer;
            chunk.category = inferKnowledgeCategory(item.question);
            chunk.score = score;
            results.push_back(chunk);
        }
    }

    std::sort(results.begin(), results.end(), [](const RetrievedChunk &a, const RetrievedChunk &b)
              { return a.score > b.score; });

    if (results.size() > topK)
    {
        results.resize(topK);
    }

    return results;
}

inline std::string base64Decode(const std::string &input, bool &ok)
{
    static const std::string alphabet =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

    ok = true;

    std::string cleaned;
    cleaned.reserve(input.size());

    for (char c : input)
    {
        if (std::isspace(static_cast<unsigned char>(c)))
        {
            continue;
        }

        cleaned.push_back(c);
    }

    if (cleaned.empty())
    {
        return {};
    }

    if (cleaned.size() % 4 != 0)
    {
        ok = false;
        return {};
    }

    std::string output;
    output.reserve((cleaned.size() / 4) * 3);

    for (std::size_t i = 0; i < cleaned.size(); i += 4)
    {
        int values[4] = {0, 0, 0, 0};
        int padding = 0;

        for (int j = 0; j < 4; ++j)
        {
            const char c = cleaned[i + static_cast<std::size_t>(j)];

            if (c == '=')
            {
                ++padding;
                values[j] = 0;

                if (j < 2)
                {
                    ok = false;
                    return {};
                }

                continue;
            }

            if (padding > 0)
            {
                ok = false;
                return {};
            }

            const std::size_t position = alphabet.find(c);

            if (position == std::string::npos)
            {
                ok = false;
                return {};
            }

            values[j] = static_cast<int>(position);
        }

        if (cleaned[i + 2] == '=' && cleaned[i + 3] != '=')
        {
            ok = false;
            return {};
        }

        output.push_back(static_cast<char>(
            (values[0] << 2) | (values[1] >> 4)));

        if (cleaned[i + 2] != '=')
        {
            output.push_back(static_cast<char>(
                ((values[1] & 0x0F) << 4) | (values[2] >> 2)));
        }

        if (cleaned[i + 3] != '=')
        {
            output.push_back(static_cast<char>(
                ((values[2] & 0x03) << 6) | values[3]));
        }
    }

    return output;
}

inline std::string sanitizeFilename(const std::string &rawFilename)
{
    std::string clean;
    clean.reserve(rawFilename.size());
    for (char c : rawFilename)
    {
        if (c == '/' || c == '\\' || c == ':' || c == '*' || c == '?' || c == '"' || c == '<' || c == '>' || c == '|')
        {
            clean.push_back('_');
        }
        else if (static_cast<unsigned char>(c) >= 32)
        {
            clean.push_back(c);
        }
    }
    while (clean.find("..") != std::string::npos)
    {
        auto pos = clean.find("..");
        clean.replace(pos, 2, "__");
    }

    while (!clean.empty() && (clean.front() == ' ' || clean.front() == '.'))
    {
        clean.erase(clean.begin());
    }
    while (!clean.empty() && (clean.back() == ' ' || clean.back() == '.'))
    {
        clean.pop_back();
    }

    std::string baseName = clean;
    auto dotPos = baseName.find('.');
    if (dotPos != std::string::npos)
    {
        baseName = baseName.substr(0, dotPos);
    }
    std::string upperBase;
    upperBase.reserve(baseName.size());
    for (char ch : baseName)
    {
        upperBase.push_back(static_cast<char>(std::toupper(static_cast<unsigned char>(ch))));
    }

    if (upperBase == "CON" || upperBase == "PRN" || upperBase == "AUX" || upperBase == "NUL" ||
        (upperBase.rfind("COM", 0) == 0 && upperBase.size() == 4 &&
         std::isdigit(static_cast<unsigned char>(upperBase[3]))) ||
        (upperBase.rfind("LPT", 0) == 0 && upperBase.size() == 4 &&
         std::isdigit(static_cast<unsigned char>(upperBase[3]))))
    {
        clean = "safe_" + clean;
    }

    return clean.empty() ? "uploaded_file" : clean;
}

inline std::string extensionOf(const std::string &filename)
{
    const std::size_t dot = filename.find_last_of('.');

    if (dot == std::string::npos)
    {
        return "";
    }

    return toLower(filename.substr(dot));
}

inline std::string mimeForExtension(const std::string &extension)
{
    if (extension == ".png")
        return "image/png";
    if (extension == ".jpg" || extension == ".jpeg")
        return "image/jpeg";
    if (extension == ".webp")
        return "image/webp";
    if (extension == ".gif")
        return "image/gif";
    if (extension == ".bmp")
        return "image/bmp";

    return "application/octet-stream";
}

inline bool isSupportedImage(const std::string &extension)
{
    return extension == ".png" ||
           extension == ".jpg" ||
           extension == ".jpeg" ||
           extension == ".webp" ||
           extension == ".gif" ||
           extension == ".bmp";
}

inline bool looksLikeZip(const std::string &bytes)
{
    return bytes.size() >= 4 &&
           static_cast<unsigned char>(bytes[0]) == 0x50 &&
           static_cast<unsigned char>(bytes[1]) == 0x4B &&
           static_cast<unsigned char>(bytes[2]) == 0x03 &&
           static_cast<unsigned char>(bytes[3]) == 0x04;
}

// ============================================================
// HYBRID RAG INDEX (Okapi BM25 + 512-dim Signed TF-IDF Vector + RRF)
// ============================================================
// Pure C++17, zero external dependencies, deterministic across OS/CPU.
// Vector representation uses Weinberger signed feature hashing over
// canonical word tokens and boundary-padded character 3-5 n-grams,
// weighted by sublinear TF * smoothed IDF and L2-normalized for cosine similarity.

class HybridRagIndex
{
public:
    static constexpr std::size_t kVectorDim = 1024;
    static constexpr double kBm25K1 = 1.2;
    static constexpr double kBm25B = 0.75;
    static constexpr double kQuestionFieldWeight = 2.5;
    static constexpr double kAnswerFieldWeight = 1.0;
    static constexpr double kRrfK = 60.0;
    static constexpr std::size_t kFusionPoolSize = 20;

    void build(const std::vector<KnowledgeItem> &items)
    {
        const auto start = std::chrono::steady_clock::now();

        docs_.clear();
        bm25Df_.clear();
        vecFeatDf_.clear();
        avgDocLen_ = 0.0;

        const std::size_t nDocs = items.size();
        if (nDocs == 0)
        {
            const auto end = std::chrono::steady_clock::now();
            buildTimeMs_ = std::chrono::duration<double, std::milli>(end - start).count();
            return;
        }

        docs_.reserve(nDocs);
        std::vector<std::unordered_map<std::string, float>> docFeatWeights(nDocs);
        double totalWeightedLen = 0.0;

        for (std::size_t i = 0; i < nDocs; ++i)
        {
            DocEntry entry;
            entry.item = items[i];
            entry.normalizedQuestion = normalizeText(items[i].question);
            entry.category = inferKnowledgeCategory(items[i].question);

            const std::vector<std::string> qTokens = intelligenceTokenList(entry.normalizedQuestion);
            const std::vector<std::string> aTokens = intelligenceTokenList(items[i].answer);

            entry.questionTokensUniq = qTokens;
            std::sort(entry.questionTokensUniq.begin(), entry.questionTokensUniq.end());
            entry.questionTokensUniq.erase(
                std::unique(entry.questionTokensUniq.begin(), entry.questionTokensUniq.end()),
                entry.questionTokensUniq.end());

            entry.hasQualifier = containsQualifierToken(entry.questionTokensUniq);

            std::unordered_set<std::string> seenDocTerms;
            for (const std::string &tok : qTokens)
            {
                entry.weightedTf[tok] += kQuestionFieldWeight;
                seenDocTerms.insert(tok);
            }
            for (const std::string &tok : aTokens)
            {
                entry.weightedTf[tok] += kAnswerFieldWeight;
                seenDocTerms.insert(tok);
            }
            for (const std::string &tok : seenDocTerms)
            {
                bm25Df_[tok] += 1;
            }

            entry.weightedLen =
                kQuestionFieldWeight * static_cast<double>(qTokens.size()) +
                kAnswerFieldWeight * static_cast<double>(aTokens.size());
            totalWeightedLen += entry.weightedLen;

            // Collect raw vector features (question boosted 2.2x vs answer 1.0x)
            // before hashing so IDF is computed on true features without collision bias.
            auto &featMap = docFeatWeights[i];
            collectTextFeatures(entry.normalizedQuestion, 2.2f, featMap);
            collectTextFeatures(normalizeText(items[i].answer), 1.0f, featMap);

            for (const auto &kv : featMap)
            {
                vecFeatDf_[kv.first] += 1;
            }

            docs_.push_back(std::move(entry));
        }

        avgDocLen_ = totalWeightedLen / static_cast<double>(nDocs);
        if (avgDocLen_ <= 1e-9)
        {
            avgDocLen_ = 1.0;
        }

        const double nD = static_cast<double>(nDocs);
        // Project exact pre-hash TF-IDF features into signed 1024-dim L2-normalized vectors.
        for (std::size_t i = 0; i < nDocs; ++i)
        {
            std::array<float, kVectorDim> vec{};
            for (const auto &kv : docFeatWeights[i])
            {
                const auto dfIt = vecFeatDf_.find(kv.first);
                const double df = dfIt == vecFeatDf_.end() ? 0.0 : static_cast<double>(dfIt->second);
                const float idfW = static_cast<float>(std::log(1.0 + (nD + 1.0) / (df + 1.0)));
                const float subTf = static_cast<float>(1.0 + std::log(static_cast<double>(kv.second)));
                addHashedFeature(kv.first, subTf * idfW, vec);
            }
            normalizeL2(vec);
            docs_[i].vec = vec;
        }

        const auto end = std::chrono::steady_clock::now();
        buildTimeMs_ = std::chrono::duration<double, std::milli>(end - start).count();
    }

    std::size_t size() const { return docs_.size(); }
    std::size_t vectorDim() const { return kVectorDim; }
    double buildTimeMs() const { return buildTimeMs_; }

    std::vector<RetrievedChunk> searchBM25(
        const std::string &query,
        std::size_t topK = 4,
        double minScore = 0.25) const
    {
        if (docs_.empty())
            return {};
        const std::string normQuery = normalizeText(query);
        if (normQuery.empty())
            return {};

        const std::vector<std::string> qTokens = intelligenceTokens(normQuery);
        if (qTokens.empty())
            return {};

        const double maxPossible = maxPossibleBm25(qTokens);
        std::vector<ScoredCandidate> scored;
        scored.reserve(docs_.size());

        for (std::size_t i = 0; i < docs_.size(); ++i)
        {
            const DocEntry &doc = docs_[i];
            if (isLocationOnlyOverlap(qTokens, doc.questionTokensUniq))
                continue;

            const double raw = computeBm25(qTokens, doc);
            if (raw <= 0.0)
                continue;

            double ratio = maxPossible > 1e-9 ? (std::min)(1.0, raw / maxPossible) : 0.0;
            if (normQuery == doc.normalizedQuestion)
            {
                ratio = 1.0;
            }
            else if (hasUnrequestedQualifier(doc, qTokens))
            {
                ratio *= 0.65;
            }

            if (ratio >= minScore)
            {
                scored.push_back({i, ratio, ratio, 0.0, 0.0, normQuery == doc.normalizedQuestion ? "exact" : "bm25"});
            }
        }

        return finalizeTopK(scored, topK);
    }

    std::vector<RetrievedChunk> searchVector(
        const std::string &query,
        std::size_t topK = 4,
        double minScore = 0.22) const
    {
        if (docs_.empty())
            return {};
        const std::string normQuery = normalizeText(query);
        if (normQuery.empty())
            return {};

        const std::vector<std::string> qTokens = intelligenceTokens(normQuery);
        const std::array<float, kVectorDim> qVec = buildQueryVector(normQuery);
        if (isZeroVector(qVec))
            return {};

        std::vector<ScoredCandidate> scored;
        scored.reserve(docs_.size());

        for (std::size_t i = 0; i < docs_.size(); ++i)
        {
            const DocEntry &doc = docs_[i];
            double cosSim = dotProduct(qVec, doc.vec);
            if (cosSim <= 0.0)
                continue;

            if (normQuery == doc.normalizedQuestion)
            {
                cosSim = 1.0;
            }
            else if (hasUnrequestedQualifier(doc, qTokens))
            {
                cosSim *= 0.65;
            }

            if (cosSim >= minScore)
            {
                scored.push_back({i, cosSim, 0.0, cosSim, 0.0, normQuery == doc.normalizedQuestion ? "exact" : "vector"});
            }
        }

        return finalizeTopK(scored, topK);
    }

    std::vector<RetrievedChunk> searchHybrid(
        const std::string &query,
        std::size_t topK = 4,
        double minScore = 0.28) const
    {
        if (docs_.empty())
            return {};
        const std::string normQuery = normalizeText(query);
        if (normQuery.empty())
            return {};

        const std::vector<std::string> qTokens = intelligenceTokens(normQuery);
        const std::array<float, kVectorDim> qVec = buildQueryVector(normQuery);
        const bool hasQueryVec = !isZeroVector(qVec);
        const double maxPossible = qTokens.empty() ? 0.0 : maxPossibleBm25(qTokens);

        std::vector<std::pair<std::size_t, double>> bm25Pool;
        std::vector<std::pair<std::size_t, double>> vecPool;
        bm25Pool.reserve(docs_.size());
        vecPool.reserve(docs_.size());

        std::vector<double> bm25Ratios(docs_.size(), 0.0);
        std::vector<double> vecSims(docs_.size(), 0.0);

        for (std::size_t i = 0; i < docs_.size(); ++i)
        {
            const DocEntry &doc = docs_[i];
            const bool exactMatch = (normQuery == doc.normalizedQuestion);
            const bool qualPenalty = !exactMatch && hasUnrequestedQualifier(doc, qTokens);
            const bool locOnly = isLocationOnlyOverlap(qTokens, doc.questionTokensUniq);

            if (!qTokens.empty() && !locOnly)
            {
                const double raw = computeBm25(qTokens, doc);
                if (raw > 0.0 && maxPossible > 1e-9)
                {
                    double ratio = (std::min)(1.0, raw / maxPossible);
                    if (exactMatch)
                        ratio = 1.0;
                    else if (qualPenalty)
                        ratio *= 0.65;
                    bm25Ratios[i] = ratio;
                    bm25Pool.push_back({i, ratio});
                }
            }

            if (hasQueryVec)
            {
                double cosSim = dotProduct(qVec, doc.vec);
                if (cosSim > 0.0)
                {
                    if (exactMatch)
                        cosSim = 1.0;
                    else if (qualPenalty)
                        cosSim *= 0.65;
                    // Suppress accidental address match for unrelated "where is X" queries
                    if (locOnly && cosSim < 0.45)
                        continue;
                    vecSims[i] = cosSim;
                    vecPool.push_back({i, cosSim});
                }
            }
        }

        auto sortDesc = [](const std::pair<std::size_t, double> &a, const std::pair<std::size_t, double> &b)
        { return a.second > b.second; };
        std::sort(bm25Pool.begin(), bm25Pool.end(), sortDesc);
        std::sort(vecPool.begin(), vecPool.end(), sortDesc);

        if (bm25Pool.size() > kFusionPoolSize)
            bm25Pool.resize(kFusionPoolSize);
        if (vecPool.size() > kFusionPoolSize)
            vecPool.resize(kFusionPoolSize);

        std::unordered_map<std::size_t, double> rrfMap;
        std::unordered_map<std::size_t, bool> inBm25;
        std::unordered_map<std::size_t, bool> inVec;

        for (std::size_t r = 0; r < bm25Pool.size(); ++r)
        {
            const std::size_t idx = bm25Pool[r].first;
            if (bm25Pool[r].second < 0.14)
                continue;
            rrfMap[idx] += 1.0 / (kRrfK + static_cast<double>(r + 1));
            inBm25[idx] = true;
        }
        for (std::size_t r = 0; r < vecPool.size(); ++r)
        {
            const std::size_t idx = vecPool[r].first;
            if (vecPool[r].second < 0.18)
                continue;
            rrfMap[idx] += 1.0 / (kRrfK + static_cast<double>(r + 1));
            inVec[idx] = true;
        }

        const double maxRrf = 2.0 / (kRrfK + 1.0);
        const std::string paddedMessage = " " + normQuery + " ";
        std::vector<ScoredCandidate> fused;
        fused.reserve(rrfMap.size());

        for (const auto &kv : rrfMap)
        {
            const std::size_t i = kv.first;
            const DocEntry &doc = docs_[i];
            const double rrf = kv.second;
            const double rrfNorm = rrf / maxRrf;
            const double bm25R = bm25Ratios[i];
            const double vecS = vecSims[i];

            const bool exactMatch = (normQuery == doc.normalizedQuestion);
            const bool qualPenalty = !exactMatch && hasUnrequestedQualifier(doc, qTokens);

            // Absolute evidence gate prevents weak out-of-scope queries from passing RRF rank alone.
            const double evidence = (std::max)(bm25R, vecS);
            double subBoost = 0.0;
            if (doc.normalizedQuestion.size() >= 4)
            {
                const std::string paddedQ = " " + doc.normalizedQuestion + " ";
                if (paddedMessage.find(paddedQ) != std::string::npos)
                {
                    subBoost = 0.88;
                }
                else if (normQuery.size() >= 6 && paddedQ.find(paddedMessage) != std::string::npos)
                {
                    subBoost = 0.75;
                }
            }

            if (!exactMatch && subBoost == 0.0 && evidence < 0.24 && !(bm25R >= 0.18 && vecS >= 0.20))
            {
                continue;
            }

            // Apply qualifier penalty once (already folded into bm25R/vecS above — never double-penalize).
            double score = 0.45 * rrfNorm + 0.55 * evidence;
            if (inBm25[i] && inVec[i])
            {
                score = (std::max)(score, 0.55 * rrfNorm + 0.45 * (0.5 * bm25R + 0.5 * vecS) + 0.08);
            }
            if (subBoost > 0.0)
            {
                score = (std::max)(score, qualPenalty ? subBoost * 0.82 : subBoost);
            }
            if (exactMatch)
            {
                score = 1.0;
            }
            score = (std::min)(1.0, (std::max)(0.0, score));

            if (score >= minScore)
            {
                std::string method = "hybrid_rrf";
                if (exactMatch)
                    method = "exact";
                else if (inBm25[i] && !inVec[i])
                    method = "bm25";
                else if (!inBm25[i] && inVec[i])
                    method = "vector";

                fused.push_back({i, score, bm25R, vecS, rrf, method});
            }
        }

        return finalizeTopK(fused, topK);
    }

private:
    struct DocEntry
    {
        KnowledgeItem item;
        std::string normalizedQuestion;
        std::string category;
        std::vector<std::string> questionTokensUniq;
        std::unordered_map<std::string, double> weightedTf;
        double weightedLen = 0.0;
        bool hasQualifier = false;
        std::array<float, kVectorDim> vec{};
    };

    struct ScoredCandidate
    {
        std::size_t docIndex = 0;
        double score = 0.0;
        double bm25Score = 0.0;
        double vectorScore = 0.0;
        double rrfScore = 0.0;
        std::string method;
    };

    std::vector<DocEntry> docs_;
    std::unordered_map<std::string, std::size_t> bm25Df_;
    std::unordered_map<std::string, std::size_t> vecFeatDf_;
    double avgDocLen_ = 1.0;
    double buildTimeMs_ = 0.0;

    static const std::vector<std::string> &qualifierTokens()
    {
        static const std::vector<std::string> qualifiers = {
            "eligibility", "admission", "fee", "seat", "seats", "syllabus",
            "lab", "experiment", "experiments", "exam", "pattern", "hostel",
            "transport", "bus", "library", "canteen", "scholarship", "placement", "recruiters"};
        return qualifiers;
    }

    static bool containsQualifierToken(const std::vector<std::string> &tokens)
    {
        const auto &quals = qualifierTokens();
        for (const std::string &tok : tokens)
        {
            if (std::find(quals.begin(), quals.end(), tok) != quals.end())
                return true;
        }
        return false;
    }

    static double bigramDice(const std::string &a, const std::string &b)
    {
        if (a.size() < 2 || b.size() < 2)
            return a == b ? 1.0 : 0.0;
        std::unordered_map<std::string, int> counts;
        int totalA = 0;
        for (std::size_t i = 0; i + 1 < a.size(); ++i)
        {
            counts[a.substr(i, 2)] += 1;
            ++totalA;
        }
        int overlap = 0;
        int totalB = 0;
        for (std::size_t i = 0; i + 1 < b.size(); ++i)
        {
            const std::string bg = b.substr(i, 2);
            auto it = counts.find(bg);
            if (it != counts.end() && it->second > 0)
            {
                it->second -= 1;
                ++overlap;
            }
            ++totalB;
        }
        return (2.0 * static_cast<double>(overlap)) / static_cast<double>(totalA + totalB);
    }

    static bool queryMentionsQualifier(const std::string &qualTok, const std::vector<std::string> &queryTokens)
    {
        for (const std::string &qTok : queryTokens)
        {
            if (qTok == qualTok)
                return true;
            // Treat close typos/stems (e.g. "admisn"~"admission", "hostl"~"hostel") as requested qualifiers.
            if (qTok.size() >= 4 && qualTok.size() >= 4 && bigramDice(qTok, qualTok) >= 0.45)
                return true;
        }
        return false;
    }

    static bool hasUnrequestedQualifier(const DocEntry &doc, const std::vector<std::string> &queryTokens)
    {
        if (!doc.hasQualifier)
            return false;
        const auto &quals = qualifierTokens();
        for (const std::string &qTok : doc.questionTokensUniq)
        {
            if (std::find(quals.begin(), quals.end(), qTok) != quals.end() &&
                !queryMentionsQualifier(qTok, queryTokens))
            {
                return true;
            }
        }
        return false;
    }

    static bool isLocationOnlyOverlap(
        const std::vector<std::string> &queryTokens,
        const std::vector<std::string> &docQuestionTokens)
    {
        if (queryTokens.empty())
            return false;
        const bool queryHasLocation =
            std::find(queryTokens.begin(), queryTokens.end(), "location") != queryTokens.end();
        if (!queryHasLocation)
            return false;
        for (const std::string &tok : queryTokens)
        {
            if (tok == "location")
                continue;
            if (std::find(docQuestionTokens.begin(), docQuestionTokens.end(), tok) != docQuestionTokens.end())
                return false;
        }
        return true;
    }

    static std::uint32_t fnv1a32(const std::string &text)
    {
        std::uint32_t hash = 2166136261u;
        for (unsigned char c : text)
        {
            hash ^= static_cast<std::uint32_t>(c);
            hash *= 16777619u;
        }
        return hash;
    }

    static void addHashedFeature(const std::string &feature, float weight, std::array<float, kVectorDim> &vec)
    {
        const std::uint32_t h = fnv1a32(feature);
        const std::size_t bucket = static_cast<std::size_t>(h % kVectorDim);
        const float sign = ((h >> 31) & 1u) ? -1.0f : 1.0f;
        vec[bucket] += sign * weight;
    }

    static void normalizeL2(std::array<float, kVectorDim> &vec)
    {
        double normSq = 0.0;
        for (float v : vec)
        {
            normSq += static_cast<double>(v) * static_cast<double>(v);
        }
        const float norm = static_cast<float>(std::sqrt(normSq));
        if (norm > 1e-8f)
        {
            const float inv = 1.0f / norm;
            for (float &v : vec)
            {
                v *= inv;
            }
        }
    }

    static void collectTextFeatures(
        const std::string &normalizedText,
        float fieldWeight,
        std::unordered_map<std::string, float> &featMap)
    {
        const auto &stopWords = ragStopWords();
        std::istringstream stream(normalizedText);
        std::string rawTok;
        while (stream >> rawTok)
        {
            if (stopWords.find(rawTok) != stopWords.end())
                continue;

            const std::string canon = canonicalToken(rawTok);
            featMap["w:" + canon] += fieldWeight * 2.2f;

            // Boundary-padded char 3-5 n-grams capture typos and morphological variants.
            const std::string padded = "#" + rawTok + "#";
            for (std::size_t n = 3; n <= 5; ++n)
            {
                if (padded.size() < n)
                    continue;
                for (std::size_t pos = 0; pos + n <= padded.size(); ++pos)
                {
                    featMap["c:" + padded.substr(pos, n)] += fieldWeight * 0.65f;
                }
            }
            if (canon != rawTok)
            {
                const std::string canonPadded = "#" + canon + "#";
                for (std::size_t n = 3; n <= 4; ++n)
                {
                    if (canonPadded.size() < n)
                        continue;
                    for (std::size_t pos = 0; pos + n <= canonPadded.size(); ++pos)
                    {
                        featMap["c:" + canonPadded.substr(pos, n)] += fieldWeight * 0.40f;
                    }
                }
            }
        }
    }

    std::array<float, kVectorDim> buildQueryVector(const std::string &normalizedQuery) const
    {
        std::unordered_map<std::string, float> featMap;
        collectTextFeatures(normalizedQuery, 1.0f, featMap);

        std::array<float, kVectorDim> out{};
        const double nD = static_cast<double>(docs_.size());
        for (const auto &kv : featMap)
        {
            const auto dfIt = vecFeatDf_.find(kv.first);
            if (dfIt == vecFeatDf_.end())
            {
                // Avoid unseen whole-word typos inflating L2 norm; keep unseen char n-grams softly weighted.
                if (kv.first.rfind("w:", 0) == 0)
                    continue;
                const float subTf = static_cast<float>(1.0 + std::log(static_cast<double>(kv.second)));
                addHashedFeature(kv.first, subTf * 0.5f, out);
                continue;
            }
            const double df = static_cast<double>(dfIt->second);
            const float idfW = static_cast<float>(std::log(1.0 + (nD + 1.0) / (df + 1.0)));
            const float subTf = static_cast<float>(1.0 + std::log(static_cast<double>(kv.second)));
            addHashedFeature(kv.first, subTf * idfW, out);
        }
        normalizeL2(out);
        return out;
    }

    static bool isZeroVector(const std::array<float, kVectorDim> &vec)
    {
        for (float v : vec)
        {
            if (v != 0.0f)
                return false;
        }
        return true;
    }

    static double dotProduct(const std::array<float, kVectorDim> &a, const std::array<float, kVectorDim> &b)
    {
        double sum = 0.0;
        for (std::size_t d = 0; d < kVectorDim; ++d)
        {
            sum += static_cast<double>(a[d]) * static_cast<double>(b[d]);
        }
        return sum;
    }

    double idf(const std::string &term) const
    {
        const double nD = static_cast<double>(docs_.size());
        const auto it = bm25Df_.find(term);
        const double df = it == bm25Df_.end() ? 0.0 : static_cast<double>(it->second);
        return std::log(1.0 + (nD - df + 0.5) / (df + 0.5));
    }

    double maxPossibleBm25(const std::vector<std::string> &queryTokens) const
    {
        double maxSum = 0.0;
        for (const std::string &term : queryTokens)
        {
            if (bm25Df_.find(term) != bm25Df_.end())
            {
                maxSum += idf(term) * (kBm25K1 + 1.0);
            }
            else
            {
                // Keep unseen terms in the denominator so unknown queries don't saturate to 1.0.
                const double nD = static_cast<double>(docs_.size());
                maxSum += std::log(1.0 + (nD + 0.5) / 0.5) * (kBm25K1 + 1.0);
            }
        }
        return maxSum;
    }

    double computeBm25(const std::vector<std::string> &queryTokens, const DocEntry &doc) const
    {
        double score = 0.0;
        const double lenNorm = kBm25K1 * (1.0 - kBm25B + kBm25B * (doc.weightedLen / avgDocLen_));
        for (const std::string &term : queryTokens)
        {
            const auto it = doc.weightedTf.find(term);
            if (it == doc.weightedTf.end())
                continue;
            const double tf = it->second;
            score += idf(term) * (tf * (kBm25K1 + 1.0)) / (tf + lenNorm);
        }
        return score;
    }

    std::vector<RetrievedChunk> finalizeTopK(std::vector<ScoredCandidate> &scored, std::size_t topK) const
    {
        std::sort(scored.begin(), scored.end(), [](const ScoredCandidate &a, const ScoredCandidate &b)
                  {
                      if (std::fabs(a.score - b.score) > 1e-9)
                          return a.score > b.score;
                      return a.docIndex < b.docIndex;
                  });
        if (scored.size() > topK)
            scored.resize(topK);

        std::vector<RetrievedChunk> out;
        out.reserve(scored.size());
        for (const ScoredCandidate &c : scored)
        {
            const DocEntry &doc = docs_[c.docIndex];
            RetrievedChunk chunk;
            chunk.question = doc.item.question;
            chunk.answer = doc.item.answer;
            chunk.category = doc.category;
            chunk.score = c.score;
            chunk.bm25Score = c.bm25Score;
            chunk.vectorScore = c.vectorScore;
            chunk.rrfScore = c.rrfScore;
            chunk.retrievalMethod = c.method;
            out.push_back(std::move(chunk));
        }
        return out;
    }
};
