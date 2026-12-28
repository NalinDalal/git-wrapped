import TotalCommits from "./slides/TotalCommits";
import CommitRank from "./slides/CommitRank";
import TopLanguages from "./slides/TopLanguages";
import Streak from "./slides/Streak";
import Summary from "./slides/Summary";
import Persona from "./slides/Persona";
import Achievements from "./slides/Achievements";
import Intro from "./slides/Intro";
import MostActiveDay from "./slides/MostActiveDay";
import MostActiveMonth from "./slides/MostActiveMonth";
import StarsEarned from "./slides/StarsEarned";
import Heatmap from "./slides/Heatmap";
import World from "./slides/World";
import CodingHour from "./slides/CodingHour";
import CommitWords from "./slides/CommitWords";
import CommitTypes from "./slides/CommitTypes";
import PullRequests from "./slides/PullRequests";
import YearOverYear from "./slides/YearOverYear";
import Archetype from "./slides/Archetype";
import TopRepos from "./slides/TopRepos";
import { WrappedSlide, type WrappedConfig } from "@/types/wrapped";
import type { GitHubStats } from "@/types/github";

interface SlideRendererProps {
    slide: WrappedSlide;
    stats: GitHubStats;
    config?: WrappedConfig;
    onNext?: () => void;
}

export default function SlideRenderer({ slide, stats, config, onNext }: SlideRendererProps) {
    const common = { stats, onNext };

    switch (slide) {
        case "intro":
            return <Intro {...common} />;
        case "totalCommits":
            return <TotalCommits {...common} />;
        case "commitRank":
            return <CommitRank {...common} />;
        case "topLanguages":
            return <TopLanguages {...common} />;
        case "topRepos":
            return <TopRepos {...common} />;
        case "mostActiveDay":
            return <MostActiveDay {...common} />;
        case "mostActiveMonth":
            return <MostActiveMonth {...common} />;
        case "longestStreak":
            return <Streak {...common} />;
        case "starsEarned":
            return <StarsEarned {...common} />;
        case "summary":
            return <Summary {...common} />;
        case "persona":
            return <Persona {...common} />;
        case "achievements":
            return <Achievements {...common} />;
        case "heatmap":
            return <Heatmap {...common} />;
        case "world":
            return <World stats={stats} worldId={config?.world} />;
        case "codingHour":
            return <CodingHour {...common} />;
        case "commitWords":
            return <CommitWords {...common} />;
        case "commitTypes":
            return <CommitTypes {...common} />;
        case "pullRequests":
            return <PullRequests {...common} />;
        case "yearOverYear":
            return <YearOverYear {...common} />;
        case "archetype":
            return <Archetype {...common} />;
        default:
            return (
                <div className="w-full h-full flex items-center justify-center bg-w-bg text-w-muted">
                    <p>Unknown slide type</p>
                </div>
            );
    }
}
