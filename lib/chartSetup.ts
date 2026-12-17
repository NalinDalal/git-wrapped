import {
    ArcElement,
    CategoryScale,
    Chart as ChartJS,
    Filler,
    LinearScale,
    LineElement,
    PointElement,
    RadialLinearScale,
    Tooltip,
} from "chart.js";

let registered = false;

/** Register Chart.js elements once (idempotent). */
export function ensureChartRegistered() {
    if (!registered) {
        ChartJS.register(ArcElement, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, CategoryScale, LinearScale);
        registered = true;
    }
}
