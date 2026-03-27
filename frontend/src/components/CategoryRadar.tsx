import {
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    Radar,
    ResponsiveContainer,
} from "recharts";

type CategoryRadarProps = {
    categoryScores: Record<string, number>;
};

export function CategoryRadar({ categoryScores }: CategoryRadarProps) {
    const data = Object.entries(categoryScores).map(([name, value]) => ({
        category: name,
        score: value,
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={data}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="category" />
                <Radar
                    dataKey="score"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.6}
                />
            </RadarChart>
        </ResponsiveContainer>
    );
}
