import { Flame, Languages, LineChart } from "lucide-react";

const features = [
  { title: "Commit Heatmaps", icon: Flame, description: "Track your coding consistency over 52 weeks." },
  { title: "Language Intelligence", icon: Languages, description: "See which languages power your projects." },
  { title: "Productivity Trends", icon: LineChart, description: "Understand daily, weekly, and monthly patterns." },
];

export function Features() {
  return (
    <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 md:grid-cols-3">
      {features.map(({ title, icon: Icon, description }) => (
        <article key={title} className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
          <Icon className="text-cyan-400" />
          <h3 className="mt-3 font-semibold">{title}</h3>
          <p className="mt-2 text-sm text-slate-300">{description}</p>
        </article>
      ))}
    </section>
  );
}
