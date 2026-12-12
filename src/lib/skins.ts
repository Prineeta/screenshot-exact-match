import { Fingerprint, GraduationCap, Rocket, type LucideIcon } from "lucide-react";

import type { SkinId } from "@/data/scenarios";

export const SKINS: Record<SkinId, { id: SkinId; label: string; icon: LucideIcon; badge: string; terminal: string }> = {
  space: { id: "space", label: "Space Station", icon: Rocket, badge: "Orbital Investigator", terminal: "Station comms link" },
  cyber: { id: "cyber", label: "Cyber Spy", icon: Fingerprint, badge: "Field Agent", terminal: "Encrypted channel" },
  school: { id: "school", label: "School Mystery", icon: GraduationCap, badge: "Hallway Detective", terminal: "Interview room" },
};

export const SKIN_ORDER: SkinId[] = ["space", "cyber", "school"];
