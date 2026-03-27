import { RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";

type ScoreGaugeProps = {
    score: number;
};

export function ScoreGauge({ score }: ScoreGaugeProps) {
    const data = [{ name: "score", value: score }];

    return (
        <div style={{ display: "flex", justifyContent: "center" }}>
            <RadialBarChart
                width={250}
                height={250}
                cx="50%"
                cy="50%"
                innerRadius="70%"
                outerRadius="90%"
                barSize={15}
                data={data}
                startAngle={90}
                endAngle={-270}
            >
                <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                <RadialBar dataKey="value" cornerRadius={10} fill="#6366f1" />
            </RadialBarChart>

            <div
                style={{
                    position: "absolute",
                    fontSize: "32px",
                    fontWeight: "bold",
                    marginTop: "90px",
                }}
            >
                {score}
            </div>
        </div>
    );
}
