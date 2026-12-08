#include "chatbot_core.hpp"

#include <cassert>
#include <cstdio>
#include <filesystem>
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

namespace fs = std::filesystem;

static void testStringAndConfigHelpers()
{
    assert(trim("  \t hello world \r\n") == "hello world");
    assert(trim("   ") == "");
    assert(toLower("C++ & HTML5") == "c++ & html5");
    assert(stripSurroundingQuotes(" \"secret_key\" ") == "secret_key");
    assert(stripSurroundingQuotes("'abc'") == "abc");
    assert(stripSurroundingQuotes("plain") == "plain");
}

static void testTimingSafeCompare()
{
    assert(timingSafeCompare("secret-token-123", "secret-token-123"));
    assert(!timingSafeCompare("secret-token-123", "secret-token-124"));
    assert(!timingSafeCompare("secret", "secret-longer"));
    assert(timingSafeCompare("", ""));
    assert(!timingSafeCompare("", "a"));
}

static void testTextNormalizationAndTokens()
{
    assert(normalizeText("What is C++ & HTML?") == "what is cplusplus html");
    assert(canonicalToken("cpp") == "cplusplus");
    assert(canonicalToken("where") == "location");
    assert(canonicalToken("ctc") == "creativecollege");

    const auto tokens = intelligenceTokens("Tell me about C++ and BCA placements?");
    assert((tokens == std::vector<std::string>{"bca", "cplusplus", "placement"}));

    assert(inferKnowledgeCategory("What is BCA fee at CTC?") == "Creative Techno College");
    assert(inferKnowledgeCategory("What is C++?") == "Technology");
    assert(inferKnowledgeCategory("Explain REST API") == "AI & APIs");
    assert(inferKnowledgeCategory("How does file handling work?") == "File Handling");
    assert(inferKnowledgeCategory("What is your name?") == "Chatbot Basics");
    assert(inferKnowledgeCategory("Tell me a joke") == "General");

    assert(keywordResponse("  Hello!! ") == "Hello! How can I help you today?");
    assert(keywordResponse("thanks") == "You're welcome! I'm happy to help.");
    assert(keywordResponse("what is c++") == "");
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
    assert(!bcaResults.empty());
    assert(bcaResults[0].question == "What is BCA?");
    assert(bcaResults[0].score >= 0.99);

    // "C++" normalization enables deterministic match even via synonym "cpp"
    const auto cppResults = retrieveRelevantKnowledgeItems(items, "explain cpp", 2, 0.28);
    assert(!cppResults.empty());
    assert(cppResults[0].question == "What is C++?");

    // "where" alone ("location" overlap only) must not falsely trigger address FAQ for unrelated query
    const auto locOnly = retrieveRelevantKnowledgeItems(items, "where is python", 3, 0.28);
    assert(locOnly.empty());
}

static void testBase64AndFilenameSanitization()
{
    bool ok = false;
    assert(base64Decode("SGVsbG8gd29ybGQ=", ok) == "Hello world" && ok);
    assert(base64Decode("  TWFu\n", ok) == "Man" && ok);
    assert(base64Decode("", ok) == "" && ok);
    assert(base64Decode("bad!", ok) == "" && !ok);
    assert(base64Decode("abc", ok) == "" && !ok);
    assert(base64Decode("A===", ok) == "" && !ok);

    assert(sanitizeFilename("../../etc/passwd") == "______etc_passwd");
    assert(sanitizeFilename("...secret.txt...") == "__.secret.txt__");
    assert(sanitizeFilename("  .secret.txt.  ") == "secret.txt");
    assert(sanitizeFilename("CON.txt") == "safe_CON.txt");
    assert(sanitizeFilename("com1") == "safe_com1");
    assert(sanitizeFilename("   .   ") == "uploaded_file");
    assert(sanitizeFilename("   ...") == "__");

    assert(extensionOf("Report.DOCX") == ".docx");
    assert(extensionOf("noext") == "");
    assert(mimeForExtension(".jpg") == "image/jpeg");
    assert(mimeForExtension(".png") == "image/png");
    assert(isSupportedImage(".webp"));
    assert(!isSupportedImage(".docx"));

    assert(looksLikeZip(std::string("PK\x03\x04test", 8)));
    assert(!looksLikeZip("PDF-1.7"));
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
    assert(atomicWriteFile(target.string(), "{\"version\":1}", err, "write failed"));
    assert(err.empty());
    assert(!fs::exists(tmpArtifact));

    // Overwrite existing atomically
    assert(atomicWriteFile(target.string(), "{\"version\":2}", err, "write failed"));
    std::ifstream in(target, std::ios::binary);
    std::string contents((std::istreambuf_iterator<char>(in)), std::istreambuf_iterator<char>());
    in.close();
    assert(contents == "{\"version\":2}");
    assert(!fs::exists(tmpArtifact));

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
