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
#include <cctype>
#include <cstdio>
#include <fstream>
#include <sstream>
#include <string>
#include <unordered_map>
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

inline std::vector<std::string> intelligenceTokens(const std::string &value)
{
    static const std::unordered_map<std::string, bool> stopWords = {
        {"what", true}, {"is", true}, {"are", true}, {"the", true}, {"a", true}, {"an", true},
        {"your", true}, {"you", true}, {"how", true}, {"who", true}, {"can", true}, {"do", true},
        {"to", true}, {"of", true}, {"and", true}, {"in", true}, {"for", true}, {"on", true},
        {"this", true}, {"that", true}, {"tell", true}, {"me", true}, {"please", true}, {"about", true}};

    std::vector<std::string> result;
    std::istringstream stream(normalizeText(value));
    std::string token;
    while (stream >> token)
    {
        if (stopWords.find(token) != stopWords.end())
            continue;
        result.push_back(canonicalToken(token));
    }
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
