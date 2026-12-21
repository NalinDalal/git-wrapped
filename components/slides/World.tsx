"use client";

import { useMemo } from "react";
import type { GitHubStats } from "@/types/github";
import type { WorldId } from "@/types/wrapped";
import { buildWorldModel } from "@/lib/worldModel";
import WorldScene from "@/components/worlds/WorldScene";

export default function World({ stats, worldId = "towers" }: { stats: GitHubStats; worldId?: WorldId }) {
  const model = useMemo(() => buildWorldModel(stats, worldId), [stats, worldId]);
  return <WorldScene model={model} />;
}
