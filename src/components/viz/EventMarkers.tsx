"use client";

import type { TimelineEvent } from "@/lib/data/timelineScale";

type EventMarkersProps = {
  events: TimelineEvent[];
  dateToX: (d: Date) => number;
  plotTop: number;
  plotBottom: number;
  selectedEventId?: string | null;
  onSelectEvent?: (id: string | null) => void;
  eventIds?: Set<string>;
};

export function EventMarkers({
  events,
  dateToX,
  plotTop,
  plotBottom,
  selectedEventId,
  onSelectEvent,
  eventIds,
}: EventMarkersProps) {
  const filtered = eventIds
    ? events.filter((e) => eventIds.has(e.id))
    : events;

  return (
    <g>
      {filtered.map((ev) => {
        const x = dateToX(ev.date);
        const active = selectedEventId === ev.id;
        return (
          <g key={ev.id}>
            <line
              x1={x}
              x2={x}
              y1={plotTop}
              y2={plotBottom}
              stroke={active ? "#84583a" : "#d0d0d0"}
              strokeWidth={1}
              strokeDasharray="4 4"
            />
            {onSelectEvent ? (
              <text
                x={x}
                y={plotBottom + 14}
                textAnchor="middle"
                className="cursor-pointer fill-text-muted text-[9px] hover:fill-text-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectEvent(active ? null : ev.id);
                }}
              >
                {ev.label.length > 18
                  ? `${ev.label.slice(0, 16)}…`
                  : ev.label}
              </text>
            ) : (
              <text
                x={x}
                y={plotBottom + 14}
                textAnchor="middle"
                className="fill-text-muted text-[9px]"
              >
                {ev.date.getFullYear()}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}
