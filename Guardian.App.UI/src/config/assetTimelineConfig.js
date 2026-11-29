import { formatDateForTimeline } from "../utils/time";

const eventVisuals = {
  "Asset Created": {
    tone: "created",
    icon: "＋",
  },

  "Status Changed: Decommissioned": {
    tone: "decommissioned",
    icon: "✕",
  },

  "Status Changed: Under Repair": {
    tone: "repair",
    icon: "🔧",
  },

  "Asset Details Updated": {
    tone: "updated",
    icon: "✎",
  },

  "Billing Started": {
    tone: "billing",
    icon: "$",
  },

  "Asset Repaired": {
    tone: "repaired",
    icon: "✓",
  },
};

export function timelineEvents(events) {
  return events.map((event, index) => {
    const visual = eventVisuals[event.eventName] || {
      tone: "default",
      //icon: "•",
    };

    return {
      date: formatDateForTimeline(event.eventTimestamp),
      title: event.eventName,
      description: event.eventDetails,
      tone: visual.tone,
      //icon: visual.icon,
      isCurrent: index === events.length - 1,
    };
  });
}
