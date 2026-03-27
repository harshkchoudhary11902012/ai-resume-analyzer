const express = require("express");
const cors = require("cors");

const app = express();

const PORT = process.env.PORT || 4000;
const CORS_ORIGIN = process.env.CORS_ORIGIN;

app.use(
    cors({
        origin: CORS_ORIGIN || true,
    })
);
app.use(express.json());

/*
==============================
Skill database
==============================
*/

const SKILLS = {
    /* =====================
     Languages
  ===================== */

    javascript: { weight: 8, category: "language" },
    typescript: { weight: 10, category: "language" },
    python: { weight: 8, category: "language" },
    java: { weight: 8, category: "language" },
    csharp: { weight: 7, category: "language" },
    go: { weight: 9, category: "language" },
    rust: { weight: 9, category: "language" },

    /* =====================
     Frontend
  ===================== */

    react: { weight: 12, category: "frontend" },
    vue: { weight: 10, category: "frontend" },
    angular: { weight: 10, category: "frontend" },
    nextjs: { weight: 12, category: "frontend" },
    nuxt: { weight: 10, category: "frontend" },

    html: { weight: 5, category: "frontend" },
    css: { weight: 5, category: "frontend" },
    tailwind: { weight: 7, category: "frontend" },
    sass: { weight: 6, category: "frontend" },

    redux: { weight: 8, category: "frontend" },
    zustand: { weight: 7, category: "frontend" },

    /* =====================
     Backend
  ===================== */

    node: { weight: 10, category: "backend" },
    express: { weight: 8, category: "backend" },
    nestjs: { weight: 10, category: "backend" },

    django: { weight: 10, category: "backend" },
    flask: { weight: 8, category: "backend" },
    fastapi: { weight: 9, category: "backend" },

    spring: { weight: 10, category: "backend" },

    graphql: { weight: 8, category: "backend" },
    rest: { weight: 7, category: "backend" },

    /* =====================
     Databases
  ===================== */

    sql: { weight: 6, category: "database" },
    postgresql: { weight: 8, category: "database" },
    mysql: { weight: 6, category: "database" },

    mongodb: { weight: 6, category: "database" },
    redis: { weight: 7, category: "database" },
    elasticsearch: { weight: 8, category: "database" },

    /* =====================
     DevOps
  ===================== */

    docker: { weight: 8, category: "devops" },
    kubernetes: { weight: 10, category: "devops" },

    terraform: { weight: 9, category: "devops" },
    ansible: { weight: 8, category: "devops" },

    cicd: { weight: 9, category: "devops" },
    githubactions: { weight: 8, category: "devops" },
    jenkins: { weight: 8, category: "devops" },

    nginx: { weight: 7, category: "devops" },

    /* =====================
     Cloud
  ===================== */

    aws: { weight: 8, category: "cloud" },
    gcp: { weight: 8, category: "cloud" },
    azure: { weight: 8, category: "cloud" },

    lambda: { weight: 7, category: "cloud" },
    serverless: { weight: 8, category: "cloud" },

    /* =====================
     Testing
  ===================== */

    jest: { weight: 6, category: "testing" },
    mocha: { weight: 6, category: "testing" },
    cypress: { weight: 7, category: "testing" },
    playwright: { weight: 8, category: "testing" },

    /* =====================
     Architecture / Systems
  ===================== */

    microservices: { weight: 10, category: "architecture" },
    distributed: { weight: 9, category: "architecture" },
    eventdriven: { weight: 8, category: "architecture" },

    kafka: { weight: 9, category: "architecture" },
    rabbitmq: { weight: 8, category: "architecture" },

    /* =====================
     Tools
  ===================== */

    git: { weight: 6, category: "tooling" },
    linux: { weight: 7, category: "tooling" },
    bash: { weight: 6, category: "tooling" },
};

const SUGGESTION_RULES = {
    react: "Consider adding React projects to demonstrate frontend expertise.",
    vue: "Vue.js experience can strengthen your frontend development profile.",
    angular:
        "Angular knowledge is valuable for enterprise frontend applications.",
    typescript:
        "TypeScript is increasingly expected in modern JavaScript development.",
    node: "Node.js backend experience is highly valuable for full-stack roles.",
    docker: "Docker experience improves deployment and DevOps capabilities.",
    kubernetes: "Kubernetes knowledge is valuable for scalable infrastructure.",
    aws: "Cloud skills like AWS are highly valued by employers.",
    gcp: "Google Cloud experience can strengthen your cloud infrastructure profile.",
    sql: "SQL knowledge is fundamental for working with relational databases.",
    mongodb:
        "NoSQL databases like MongoDB are widely used in modern applications.",
    cicd: "CI/CD knowledge is essential for modern development workflows.",
    graphql: "GraphQL experience can enhance your API design skills.",
    microservices:
        "Microservices architecture experience is valuable for scalable systems.",
};

/*
==============================
API Route
==============================
*/

app.post("/analyze", async (req, res) => {
    try {
        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                error: "Resume text is required",
            });
        }

        const baseAnalysis = analyzeResume(text);

        /*
        ==============================
        Optional AI enhancement
        ==============================
        */

        let aiInsights = null;

        try {
            aiInsights = await getAIInsights(text);
        } catch (err) {
            console.log("AI service unavailable");
        }

        res.json({
            ...baseAnalysis,
            aiInsights,
            analyzedAt: new Date(),
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            error: "Internal server error",
        });
    }
});

/*
==============================
Core Resume Analyzer
==============================
*/

function analyzeResume(text) {
    let skillWeightFound = 0;
    let totalPossibleWeight = 0;

    const skillsFound = [];
    const missingSkills = [];
    const categoryScores = {};
    const categoriesFound = new Set();

    for (const skill in SKILLS) {
        const skillData = SKILLS[skill];

        totalPossibleWeight += skillData.weight;

        const regex = new RegExp(`\\b${skill}\\b`, "i");

        if (regex.test(text)) {
            skillWeightFound += skillData.weight;

            skillsFound.push({
                name: skill,
                category: skillData.category,
                weight: skillData.weight,
            });

            categoriesFound.add(skillData.category);

            categoryScores[skillData.category] =
                (categoryScores[skillData.category] || 0) + skillData.weight;
        } else {
            missingSkills.push(skill);
        }
    }

    /* =========================
       Skill coverage score
    ========================= */

    // Instead of dividing by ALL skills, cap expected weight
    const EXPECTED_WEIGHT = 120;

    const skillCoverage = Math.min(skillWeightFound / EXPECTED_WEIGHT, 1);

    const skillScore = skillCoverage * 65;

    /* =========================
       Category diversity
    ========================= */

    const totalCategories = new Set(
        Object.values(SKILLS).map((s) => s.category)
    ).size;

    const categoryCoverage = categoriesFound.size / totalCategories;

    const categoryScore = categoryCoverage * 25;

    /* =========================
       Depth bonus
    ========================= */

    let depthBonus = 0;

    for (const category in categoryScores) {
        if (categoryScores[category] >= 15) depthBonus += 3;
        if (categoryScores[category] >= 25) depthBonus += 2;
    }

    /* =========================
       Resume length bonus
    ========================= */

    const lengthBonus = text.length > 600 ? 5 : text.length > 400 ? 3 : 0;

    /* =========================
       Final Score
    ========================= */

    const baseScore = 15;

    const finalScore = Math.min(
        Math.round(
            baseScore + skillScore + categoryScore + depthBonus + lengthBonus
        ),
        100
    );

    return {
        score: finalScore,
        skillsFound,
        missingSkills,
        categoryScores,
        suggestions: generateSuggestions(missingSkills),
        strengths: detectStrengths(categoryScores),
        resumeLength: text.length,
    };
}

/*
==============================
Suggestions engine
==============================
*/

function generateSuggestions(missing) {
    const suggestions = [];

    for (const skill of missing) {
        if (SUGGESTION_RULES[skill]) {
            suggestions.push(SUGGESTION_RULES[skill]);
        }
    }

    // Shuffle suggestions (Fisher-Yates)
    for (let i = suggestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [suggestions[i], suggestions[j]] = [suggestions[j], suggestions[i]];
    }

    return suggestions.slice(0, 5);
}

/*
==============================
Strength detection
==============================
*/

function detectStrengths(categoryScores) {
    const strengths = [];

    for (const category in categoryScores) {
        if (categoryScores[category] >= 15) {
            strengths.push(`Strong ${category} experience`);
        }
    }

    return strengths;
}

/*
==============================
AI Integration
==============================
*/

async function getAIInsights(resumeText) {
    /*
    Example OpenAI call
    Replace with your API key
    */

    const response = await fetch(
        "https://g4f.space/api/groq/chat/completions",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                temperature: 0.7,

                messages: [
                    {
                        role: "system",
                        content: `
                        You are an ATS resume analyzer.

                        Return ONLY valid JSON. Do NOT wrap it in markdown.

                        {
                            "strengths": [],
                            "missingSkills": [],
                            "improvements": [],
                            "hireScore": number (between 0 to 10)
                        }
                        `,
                    },
                    {
                        role: "user",
                        content: `
                            Analyze this resume and provide:
                            1. Key strengths
                            2. Missing skills
                            3. Hiring likelihood
                            4. Improvement suggestions

                            Resume:
                            ${resumeText}
                            `,
                    },
                ],
            }),
        }
    );

    const data = await response.json();

    const raw = data?.choices?.[0]?.message?.content;

    if (!raw) return null;

    try {
        // Remove markdown if the model still returns it
        const cleaned = raw
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const parsed = JSON.parse(cleaned);

        return parsed;
    } catch (err) {
        console.error("AI JSON parse error:", err);
        console.log("RAW AI OUTPUT:", raw);

        return null;
    }
}

/*
==============================
Server start
==============================
*/

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
