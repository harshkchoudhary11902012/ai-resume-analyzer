type CategoryRadarProps = {
    categoryScores: Record<string, number>;
};

export function CategoryBars({ categoryScores }: CategoryRadarProps) {
    const max = 20;

    return (
        <div>
            {Object.entries(categoryScores).map(([category, score]) => (
                <div key={category} style={{ marginBottom: "12px" }}>
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "space-between",
                        }}
                    >
                        <span>{category}</span>
                        <span>{score}</span>
                    </div>

                    <div
                        style={{
                            background: "#1e293b",
                            height: "10px",
                            borderRadius: "6px",
                            overflow: "hidden",
                        }}
                    >
                        <div
                            style={{
                                width: `${(score / max) * 100}%`,
                                background:
                                    "linear-gradient(90deg,#6366f1,#8b5cf6)",
                                height: "100%",
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}
