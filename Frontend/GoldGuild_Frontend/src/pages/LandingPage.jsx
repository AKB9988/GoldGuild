import { useState } from "react";
import { Trophy, Banknote, Target, Flame, Users, ChartNoAxesColumn, ArrowRight, Lock } from "lucide-react";

const FEATURES = [
    {
        id: "expenses",
        icon: Banknote,
        title: "Track Expenses",
        summary: "Log daily spending across 8 categories and earn +10 XP every time you stay on top of your money.",
        highlight: "Instant monthly totals & recent transaction feed",
    },
    {
        id: "budgets",
        icon: ChartNoAxesColumn,
        title: "Smart Budgets",
        summary: "Set monthly limits per category and see clear progress bars before you overspend.",
        highlight: "Visual alerts when a category nears or passes its limit",
    },
    {
        id: "goals",
        icon: Target,
        title: "Saving Goals",
        summary: "Create target goals with deadlines, track your savings, and unlock +100 XP when you complete one.",
        highlight: "Turn big milestones into rewarding progress",
    },
    {
        id: "gamification",
        icon: Flame,
        title: "XP, Streaks & Badges",
        summary: "Build daily logging streaks, level up every 500 XP, and collect 9 achievement badges.",
        highlight: "+50 XP welcome bonus on your first sign-up",
    },
    {
        id: "leaderboard",
        icon: Users,
        title: "Friends & Leaderboard",
        summary: "Add friends, compare streaks, and climb the GoldGuild leaderboard together.",
        highlight: "Friendly competition that keeps your habits consistent",
    },
];

export default function LandingPage({ onNavigateToLogin, onNavigateToRegister }) {
    const [selectedFeatureId, setSelectedFeatureId] = useState(FEATURES[0].id);
    const activeFeature = FEATURES.find((f) => f.id === selectedFeatureId) || FEATURES[0];
    const ActiveIcon = activeFeature.icon;

    return (
        <div className="min-h-screen bg-surface-bg text-white flex flex-col font-sans">
            {/* Navbar */}
            <header className="border-b border-border-custom bg-surface-bg/90 backdrop-blur-md sticky top-0 z-30">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[10px] flex items-center justify-center shadow-[0_0_15px_rgba(251,191,36,0.3)]">
                            <Trophy size={18} className="text-white" />
                        </div>
                        <span className="text-lg font-extrabold text-amber-500 tracking-tight">GoldGuild</span>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <button
                            onClick={onNavigateToLogin}
                            className="px-4 py-2 rounded-lg text-sm font-semibold text-zinc-200 border border-border-custom bg-surface-card hover:border-gold-dim hover:text-gold transition-all cursor-pointer"
                        >
                            Sign In
                        </button>
                        <button
                            onClick={onNavigateToRegister}
                            className="px-4 py-2 rounded-lg text-sm font-semibold bg-gold text-[#0F0F0F] hover:bg-[#fbbf24] hover:shadow-gold transition-all cursor-pointer"
                        >
                            Get Started
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-14 sm:py-20 flex flex-col justify-center">
                <div className="max-w-2xl mx-auto text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-glow border border-gold-dim text-gold text-xs font-semibold mb-5">
                        Gamified Personal Finance
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
                        Master your <span className="text-gold">finances</span>, level up your life.
                    </h1>
                    <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed mb-7">
                        Track expenses, stay under monthly budgets, hit saving goals, earn XP &amp; badges, and compete with friends on the leaderboard.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <button
                            onClick={onNavigateToRegister}
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gold text-[#0F0F0F] font-bold text-sm hover:bg-[#fbbf24] hover:shadow-gold transition-all cursor-pointer"
                        >
                            Create Free Account (+50 XP)
                            <ArrowRight size={16} />
                        </button>
                        <button
                            onClick={onNavigateToLogin}
                            className="px-6 py-3 rounded-xl bg-surface-card border border-border-custom text-white font-semibold text-sm hover:border-gold-dim transition-all cursor-pointer"
                        >
                            Sign In
                        </button>
                    </div>
                </div>

                {/* Simple Interactive Feature Explorer */}
                <div className="bg-surface-card border border-border-custom rounded-2xl p-5 sm:p-6">
                    <div className="flex flex-wrap gap-2 mb-6">
                        {FEATURES.map((feature) => {
                            const Icon = feature.icon;
                            const isActive = feature.id === activeFeature.id;
                            return (
                                <button
                                    key={feature.id}
                                    type="button"
                                    onClick={() => setSelectedFeatureId(feature.id)}
                                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                                        isActive
                                            ? "bg-gold-glow border-gold-dim text-gold"
                                            : "bg-surface-2 border-border-custom text-[#9CA3AF] hover:text-white"
                                    }`}
                                >
                                    <Icon size={16} />
                                    {feature.title}
                                </button>
                            );
                        })}
                    </div>

                    <div className="bg-gradient-to-br from-[#1c1507] to-surface-2 border border-gold-dim/60 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                        <div className="space-y-2 max-w-xl">
                            <div className="inline-flex items-center gap-2 text-gold font-bold text-sm">
                                <ActiveIcon size={18} />
                                {activeFeature.title}
                            </div>
                            <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
                                {activeFeature.summary}
                            </p>
                            <p className="text-xs text-[#9CA3AF]">{activeFeature.highlight}</p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-2 flex-shrink-0">
                            <button
                                onClick={onNavigateToLogin}
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-gold text-[#0F0F0F] font-bold text-sm hover:bg-[#fbbf24] transition-colors cursor-pointer"
                            >
                                <Lock size={14} />
                                Sign In to Use
                            </button>
                            <span className="text-[11px] text-[#8A8A8A]">
                                New user?{" "}
                                <button
                                    type="button"
                                    onClick={onNavigateToRegister}
                                    className="text-gold font-semibold hover:underline cursor-pointer bg-transparent border-0 p-0"
                                >
                                    Sign up free
                                </button>
                            </span>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-border-custom/40 py-6 px-6 text-center text-xs text-[#8A8A8A] bg-surface-bg">
                <p className="font-semibold text-gold/90 text-sm mb-1">GoldGuild — Master Your Financial Future 🏆</p>
                <p>Empowering you to save smarter, track expenditures, and level up your financial freedom every single day.</p>
            </footer>
        </div>
    );
}
