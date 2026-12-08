#include "chatbot_core.hpp"

#include <cstdlib>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

namespace fs = std::filesystem;

namespace
{
void requireCondition(bool condition, const char *expr, int line)
{
    if (!condition)
    {
        std::cerr << "Test failed at line " << line << ": " << expr << std::endl;
        std::exit(1);
    }
}
} // namespace

#define CHECK_TRUE(cond) requireCondition(static_cast<bool>(cond), #cond, __LINE__)

static void testStringAndConfigHelpers()
{
    CHECK_TRUE(trim("  \t hello world \r\n") == "hello world");
    CHECK_TRUE(trim("   ") == "");
    CHECK_TRUE(toLower("C++ & HTML5") == "c++ & html5");
    CHECK_TRUE(stripSurroundingQuotes(" \"secret_key\" ") == "secret_key");
    CHECK_TRUE(stripSurroundingQuotes("'abc'") == "abc");
    CHECK_TRUE(stripSurroundingQuotes("plain") == "plain");
}

static void testTimingSafeCompare()
{
    CHECK_TRUE(timingSafeCompare("secret-token-123", "secret-token-123"));
    CHECK_TRUE(!timingSafeCompare("secret-token-123", "secret-token-124"));
    CHECK_TRUE(!timingSafeCompare("secret", "secret-longer"));
    CHECK_TRUE(timingSafeCompare("", ""));
    CHECK_TRUE(!timingSafeCompare("", "a"));
}

static void testTextNormalizationAndTokens()
{
    CHECK_TRUE(normalizeText("What is C++ & HTML?") == "what is cplusplus html");
    CHECK_TRUE(canonicalToken("cpp") == "cplusplus");
    CHECK_TRUE(canonicalToken("where") == "location");
    CHECK_TRUE(canonicalToken("ctc") == "creativecollege");

    const auto tokens = intelligenceTokens("Tell me about C++ and BCA placements?");
    CHECK_TRUE((tokens == std::vector<std::string>{"bca", "cplusplus", "placement"}));

    CHECK_TRUE(inferKnowledgeCategory("What is BCA fee at CTC?") == "Creative Techno College");
    CHECK_TRUE(inferKnowledgeCategory("What is C++?") == "Technology");
    CHECK_TRUE(inferKnowledgeCategory("Explain REST API") == "AI & APIs");
    CHECK_TRUE(inferKnowledgeCategory("How does file handling work?") == "File Handling");
    CHECK_TRUE(inferKnowledgeCategory("What is your name?") == "Chatbot Basics");
    CHECK_TRUE(inferKnowledgeCategory("Tell me a joke") == "General");

    CHECK_TRUE(keywordResponse("  Hello!! ") == "Hello! How can I help you today?");
    CHECK_TRUE(keywordResponse("thanks") == "You're welcome! I'm happy to help.");
    CHECK_TRUE(keywordResponse("what is c++") == "");
}

static void testKnowledgeRetrievalRanking()
{
    const std::vector<KnowledgeItem> items = {
        {"What is BCA?", "Bachelor of Computer Application (BCA) is a 3-year undergraduate degree."},
        {"What is the BCA fee structure?", "Annual tuition details are published by the admissions office."},
        {"What is BCA eligibility?", "10+2 pass from a recognized board."},
        {"What is C++?", "C++ is a statically typed systems programming language."},
        {"Where is the college address?", "Creative Techno College is located in Angul, Odisha."}};

    // Broad query must rank the overview FAQ ahead of specialized sub-topic FAQs
    const auto bcaResults = retrieveRelevantKnowledgeItems(items, "what is bca", 3, 0.28);
    CHECK_TRUE(!bcaResults.empty());
    CHECK_TRUE(bcaResults[0].question == "What is BCA?");
    CHECK_TRUE(bcaResults[0].score >= 0.99);

    // "C++" normalization enables deterministic match even via synonym "cpp"
    const auto cppResults = retrieveRelevantKnowledgeItems(items, "explain cpp", 2, 0.28);
    CHECK_TRUE(!cppResults.empty());
    CHECK_TRUE(cppResults[0].question == "What is C++?");

    // "where" alone ("location" overlap only) must not falsely trigger address FAQ for unrelated query
    const auto locOnly = retrieveRelevantKnowledgeItems(items, "where is python", 3, 0.28);
    CHECK_TRUE(locOnly.empty());
}

static void testBase64AndFilenameSanitization()
{
    bool ok = false;
    CHECK_TRUE(base64Decode("SGVsbG8gd29ybGQ=", ok) == "Hello world" && ok);
    CHECK_TRUE(base64Decode("  TWFu\n", ok) == "Man" && ok);
    CHECK_TRUE(base64Decode("", ok) == "" && ok);
    CHECK_TRUE(base64Decode("bad!", ok) == "" && !ok);
    CHECK_TRUE(base64Decode("abc", ok) == "" && !ok);
    CHECK_TRUE(base64Decode("A===", ok) == "" && !ok);

    CHECK_TRUE(sanitizeFilename("../../etc/passwd") == "______etc_passwd");
    CHECK_TRUE(sanitizeFilename("...secret.txt...") == "__.secret.txt__");
    CHECK_TRUE(sanitizeFilename("  .secret.txt.  ") == "secret.txt");
    CHECK_TRUE(sanitizeFilename("CON.txt") == "safe_CON.txt");
    CHECK_TRUE(sanitizeFilename("com1") == "safe_com1");
    CHECK_TRUE(sanitizeFilename("   .   ") == "uploaded_file");
    CHECK_TRUE(sanitizeFilename("   ...") == "__");

    CHECK_TRUE(extensionOf("Report.DOCX") == ".docx");
    CHECK_TRUE(extensionOf("noext") == "");
    CHECK_TRUE(mimeForExtension(".jpg") == "image/jpeg");
    CHECK_TRUE(mimeForExtension(".png") == "image/png");
    CHECK_TRUE(isSupportedImage(".webp"));
    CHECK_TRUE(!isSupportedImage(".docx"));

    CHECK_TRUE(looksLikeZip(std::string("PK\x03\x04test", 8)));
    CHECK_TRUE(!looksLikeZip("PDF-1.7"));
}

static void testAtomicWriteFile()
{
    const fs::path tempDir = fs::temp_directory_path() / "cpp_chatbot_unit_test";
    fs::create_directories(tempDir);
    const fs::path target = tempDir / "sample.json";
    const fs::path tmpArtifact = tempDir / "sample.json.tmp";
    std::error_code ec;
    fs::remove(target, ec);
    fs::remove(tmpArtifact, ec);

    std::string err;
    CHECK_TRUE(atomicWriteFile(target.string(), "{\"version\":1}", err, "write failed"));
    CHECK_TRUE(err.empty());
    CHECK_TRUE(!fs::exists(tmpArtifact));

    // Overwrite existing atomically
    CHECK_TRUE(atomicWriteFile(target.string(), "{\"version\":2}", err, "write failed"));
    std::ifstream in(target, std::ios::binary);
    std::string contents((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
    in.close();
    CHECK_TRUE(contents == "{\"version\":2}");
    CHECK_TRUE(!fs::exists(tmpArtifact));

    fs::remove_all(tempDir, ec);
}

int main()
{
    testStringAndConfigHelpers();
    testTimingSafeCompare();
    testTextNormalizationAndTokens();
    testKnowledgeRetrievalRanking();
    testBase64AndFilenameSanitization();
    testAtomicWriteFile();
    std::cout << "All 6 cpp-chatbot core C++ test suites passed!" << std::endl;
    return 0;
}
