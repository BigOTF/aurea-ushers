import type { events } from "@/data/events";
import type { components } from "@/types/contract";
export type Plan = (typeof events)[number];
export type Article = { content: Plan; version: number; published: boolean };
export type Applicant = {
  reference: string;
  decision: string;
  created: string;
  payload: components["schemas"]["Application"];
};
export type Change =
  | {
      section: "portfolio";
      data: Plan & { version: number; published: boolean };
    }
  | {
      section: "recruitment";
      data: { reference: string; from: string; to: string };
    };
