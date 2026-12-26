import { ArrowUpRight } from "lucide-react";

interface Day {
  date: string;
  count: number;
  level: number;
}

async function getContributions(): Promise<Day[]> {
  try {
    const response = await fetch("https://github-contributions-api.jogruber.de/v4/Car-Brick?y=last", {
      next: { revalidate: 21600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return [];
    const data = await response.json();
    if (!Array.isArray(data.contributions)) return [];
    return data.contributions.filter((day: Day) =>
      /^\d{4}-\d{2}-\d{2}$/.test(day?.date) && Number.isInteger(day.count) &&
      Number.isInteger(day.level) && day.level >= 0 && day.level <= 4
    );
  } catch {
    return [];
  }
}

export default async function Contributions() {
  const days = await getContributions();
  const total = days.reduce((sum, day) => sum + day.count, 0);
  const offset = days.length ? new Date(days[0].date).getUTCDay() : 0;
  return (
    <section className="mt-10 border-y border-white/10 py-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">GitHub 贡献</h2>
        <a href="https://github.com/Car-Brick" className="flex items-center gap-1 text-sm text-accent">
          {days.length > 0 ? `过去一年 · ${total} 次贡献` : "查看 GitHub 主页"}
          <ArrowUpRight size={16} aria-hidden />
        </a>
      </div>
      {days.length > 0 && (
        <div className="mt-5 overflow-x-auto">
          <div className="contribution-grid">
            {days.map((day, index) => (
              <span
                key={day.date}
                style={index === 0 ? { gridRowStart: offset + 1 } : undefined}
                title={`${day.date} · ${day.count} 次贡献`}
                data-level={day.level}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
