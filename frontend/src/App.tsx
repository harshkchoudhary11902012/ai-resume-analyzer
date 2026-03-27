import { useState } from "react";
import "./App.css";
import { ScoreGauge } from "./components/ScoreGuage";
import { CategoryRadar } from "./components/CategoryRadar";
import { CategoryBars } from "./components/CategoryBars";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:4000";

type ResumeResult = {
    score: number;
    skillsFound: {
        name: string;
        category: string;
        weight: number;
    }[];
    missingSkills: string[];
    suggestions: string[];
    categoryScores: Record<string, number>;
    strengths: string[];
    aiInsights?: {
        strengths: string[];
        missingSkills: string[];
        improvements: string[];
        hireScore: number;
    };
};

function App() {
    const [resume, setResume] = useState("");
    const [result, setResult] = useState<ResumeResult | null>(null);
    const [loading, setLoading] = useState(false);

    const analyzeResume = async () => {
        if (!resume.trim()) return;

        setLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/analyze`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ text: resume }),
            });

            const data = await response.json();
            setResult(data);
        } catch (err) {
            console.error("Error analyzing resume:", err);
        }

        setLoading(false);
    };

    const getScoreClass = (score: number) => {
        if (score < 30) return "score-low";
        if (score < 60) return "score-medium";
        if (score < 85) return "score-high";
        return "score-excellent";
    };

    return (
        <div className="app">
            <div className="container">
                <h1 className="title">✨ AI Powered Resume Analyzer</h1>

                <p className="subtitle">
                    Paste your resume and get instant feedback on skills and
                    improvements.
                </p>

                <textarea
                    className="resume-box"
                    value={resume}
                    onChange={(e) => setResume(e.target.value)}
                    placeholder="Paste your resume here..."
                />

                <button
                    className="analyze-btn"
                    onClick={analyzeResume}
                    disabled={loading}
                >
                    {loading ? "✨ AI Magic in Progress..." : "Analyze Resume"}
                </button>

                {result && (
                    <>
                        <div className="result-card">
                            <h2>Resume Score</h2>

                            <div className="panel score-panel">
                                <h3>ATS Score</h3>

                                <div className="score-bar">
                                    <div
                                        className={`score-fill ${getScoreClass(
                                            result.score
                                        )}`}
                                        style={{ width: `${result.score}%` }}
                                    />
                                </div>

                                <p className="score-number">
                                    {result.score}/100
                                </p>

                                <ScoreGauge score={result.score} />
                            </div>

                            <div className="panel radar-panel">
                                <h3>Skill Distribution</h3>
                                <CategoryRadar
                                    categoryScores={result.categoryScores}
                                />
                            </div>

                            <div className="panel category-panel">
                                <h3>Category Strength</h3>
                                <CategoryBars
                                    categoryScores={result.categoryScores}
                                />
                            </div>

                            <div className="panel skills-panel">
                                <h3>Skills Found</h3>
                                <div className="skills">
                                    {result.skillsFound.map((skill) => (
                                        <span
                                            key={skill.name}
                                            className="skill-badge"
                                        >
                                            {skill.name} • {skill.category}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="panel strengths-panel">
                                <h3>Strengths</h3>

                                <ul className="strengths">
                                    {result.strengths.map((s) => (
                                        <li key={s} className="strength-item">
                                            ✓ {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="panel suggestions-panel">
                                <h3>Suggestions</h3>
                                <ul>
                                    {result.suggestions.map((s) => (
                                        <li key={s}>{s}</li>
                                    ))}
                                </ul>
                            </div>
                            {result.aiInsights && (
                                <div className="panel ai-panel">
                                    <h3>✨ AI Insights</h3>

                                    <div className="ai-hire-score">
                                        AI Hire Score:{" "}
                                        <strong>
                                            {result.aiInsights.hireScore}/10
                                        </strong>
                                    </div>

                                    <div className="ai-section">
                                        <h4>AI Strengths</h4>
                                        <ul>
                                            {result.aiInsights.strengths.map(
                                                (s) => (
                                                    <li key={s}>{s}</li>
                                                )
                                            )}
                                        </ul>
                                    </div>

                                    <div className="ai-section">
                                        <h4>Missing Skills</h4>
                                        <ul>
                                            {result.aiInsights.missingSkills.map(
                                                (s) => (
                                                    <li key={s}>{s}</li>
                                                )
                                            )}
                                        </ul>
                                    </div>

                                    <div className="ai-section">
                                        <h4>Improvements</h4>
                                        <ul>
                                            {result.aiInsights.improvements.map(
                                                (s) => (
                                                    <li key={s}>{s}</li>
                                                )
                                            )}
                                        </ul>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default App;
