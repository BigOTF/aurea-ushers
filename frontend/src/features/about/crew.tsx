"use client";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { Photo } from "@/components/shared/editorial";
const roles = [
  [
    "Floor lead",
    "Your point of contact from briefing to close. The lead assigns stations, confirms the running order with your producer and moves people between posts when queues build.",
    "nigeria/forum",
    "A team discussing plans at a table",
  ],
  [
    "Registration team",
    "Desk staff check names, hand out badges and keep a separate line for guest list changes. A designated contact on your team approves exceptions away from the main queue.",
    "staff/crowd",
    "Attendees gathered for a group photograph",
  ],
  [
    "Guest ushers",
    "Ushers meet guests at decision points, from lift lobbies to aisle entrances. They help late arrivals find seats between sessions and walk guests to accessible routes when requested.",
    "nigeria/group",
    "People seated for a discussion in Lagos",
  ],
  [
    "VIP hosts",
    "A named host coordinates each arrival with the organiser, takes speakers to the holding room and confirms when their stage contact is ready. We keep personal itineraries off public desk lists.",
    "nigeria/show",
    "A performance on stage in Lagos",
  ],
];
export function Crew() {
  const [active, set] = useState(0);
  const reduced = useReducedMotion();
  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-16">
      <div className="relative aspect-[5/3] self-start overflow-hidden rounded-2xl lg:aspect-[5/4]">
        <motion.div
          key={active}
          initial={reduced ? false : { clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.45 }}
        >
          <Photo
            id={roles[active][2]}
            alt={roles[active][3]}
            className="aspect-[5/3] lg:aspect-[5/4]"
          />
        </motion.div>
      </div>
      <div>
        {roles.map(([name, copy], i) => (
          <div key={name} className="border-t border-neutral-300 last:border-b">
            <h3>
              <button
                className="flex w-full items-center justify-between py-5 text-left text-xl font-bold md:text-2xl"
                aria-expanded={i === active}
                aria-disabled={i === active}
                aria-controls={"role" + i}
                onClick={() => set(i)}
              >
                {name}
                <motion.span animate={{ rotate: i === active ? 45 : 0 }}>
                  <Plus size={21} />
                </motion.span>
              </button>
            </h3>
            <div id={"role" + i}>
              <AnimatePresence initial={false}>
                {i === active && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.28 }}
                    className="overflow-hidden"
                  >
                    <p className="pb-7 leading-7 text-neutral-700">{copy}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
