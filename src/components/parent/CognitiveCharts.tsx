import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import type { ParentReport } from "@/lib/parentMetrics";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid var(--border)",
  background: "var(--card)",
  color: "var(--foreground)",
  fontSize: 13,
};

const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

export function SkillRadar({ report }: { report: ParentReport }) {
  const first = report.trend[0];
  const data = [
    { skill: "Precision", now: report.precision, before: first?.precision ?? 0 },
    { skill: "Patience", now: report.patience, before: first?.patience ?? 0 },
    { skill: "False clues", now: report.falseClues, before: first?.falseClues ?? 0 },
    { skill: "Independence", now: report.independence, before: first?.independence ?? 0 },
  ];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis dataKey="skill" tick={tick} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar name="6 weeks ago" dataKey="before" stroke="var(--muted-foreground)" fill="var(--muted-foreground)" fillOpacity={0.12} strokeDasharray="4 4" isAnimationActive={false} />
        <Radar name="This week" dataKey="now" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.28} strokeWidth={2} isAnimationActive={false} />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Tooltip contentStyle={tooltipStyle} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function GrowthTrend({ report }: { report: ParentReport }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={report.trend} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="week" tick={tick} tickLine={false} axisLine={{ stroke: "var(--border)" }} />
        <YAxis domain={[40, 100]} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        <Line type="monotone" name="Question Precision" dataKey="precision" stroke="var(--primary)" strokeWidth={3} dot={{ r: 3 }} animationDuration={500} />
        <Line type="monotone" name="Patience Before Guessing" dataKey="patience" stroke="var(--emerald)" strokeWidth={2} dot={{ r: 3 }} animationDuration={500} />
        <Line type="monotone" name="Spotting False Clues" dataKey="falseClues" stroke="var(--amber)" strokeWidth={2} dot={{ r: 3 }} animationDuration={500} />
        <Line type="monotone" name="No-Hint Independence" dataKey="independence" stroke="var(--cyan)" strokeWidth={2} dot={{ r: 3 }} animationDuration={500} />
      </LineChart>
    </ResponsiveContainer>
  );
}
