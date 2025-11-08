//CalendarTimetable
import React, { useMemo } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { addDays, format, isSameDay } from "date-fns";

export default function CalendarTimetable({
  events = [],
  startHour = 7,
  endHour = 17,
  slotMinutes = 60,
  days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  columnWidth = 50,
  rowHeight = 44,
  renderEvent,
  style,
  weekStart = new Date(),
  highlightDate = null,
  onEventPress,   // 🔹 new
}) {
  const dayToIndex = (d) =>
    ({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[d] ?? 0);

  const parseHM = (hm) => {
    if (!hm) return 0;
    const [h, m] = hm.split(":").map((n) => parseInt(n, 10));
    return h * 60 + (m || 0);
  };

  const totalMinutes = (endHour - startHour) * 60;
  const rowsCount = Math.ceil(totalMinutes / slotMinutes);
  const gutterWidth = 35;

  const positioned = useMemo(() => {
    const startMin = startHour * 60;
    return events
      .map((ev) => {
        const dayIdx =
          typeof ev.dayIndex === "number" ? ev.dayIndex : dayToIndex(ev.day);
        const start = parseHM(ev.start);
        const end = parseHM(ev.end);
        const clampedStart = Math.max(start, startMin);
        const clampedEnd = Math.min(end, endHour * 60);
        const minutesFromTop = clampedStart - startMin;
        const duration = Math.max(clampedEnd - clampedStart, 0);

        return {
          ...ev,
          _dayIdx: dayIdx,
          _top: (minutesFromTop / slotMinutes) * rowHeight,
          _height: Math.max((duration / slotMinutes) * rowHeight, rowHeight / 4),
        };
      })
      .filter((ev) => ev._height > 0);
  }, [events, startHour, endHour, slotMinutes, rowHeight]);

  // Utility: generate consistent color
  const hashColor = (text) => {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = hash % 360;
    return `hsl(${hue}, 70%, 50%)`;
  };

  const weekDates = days.map((_, idx) => addDays(weekStart, idx));

  return (
    <View style={[styles.wrap, style]}>
      {/* Header */}
      <View style={[styles.headerRow, { paddingLeft: gutterWidth }]}>
        {weekDates.map((date, idx) => {
          const dayLabel = days[idx];
          const dateNum = format(date, "d");
          const isTodayCol = highlightDate && isSameDay(date, highlightDate);
          return (
            <View
              key={dayLabel}
              style={[
                styles.headerCell,
                { width: columnWidth },
                isTodayCol && styles.todayHeaderWrapper,
              ]}
            >
              <Text
                style={[
                  styles.headerText,
                  isTodayCol && styles.todayHeaderText,
                ]}
              >
                {dayLabel} {dateNum}
              </Text>
            </View>
          );
        })}
      </View>

      <ScrollView horizontal>
        <ScrollView>
          <View style={{ flexDirection: "row" }}>
            {/* Time gutter */}
            <View style={{ width: gutterWidth }}>
              {Array.from({ length: rowsCount + 1 }).map((_, i) => {
                const minutes = startHour * 60 + i * slotMinutes;
                const h = Math.floor(minutes / 60);
                const m = minutes % 60;
                const hm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
                return (
                  <View
                    key={`gutter-${i}`}
                    style={[styles.gutterCell, { height: rowHeight }]}
                  >
                    <Text style={styles.gutterText}>{hm}</Text>
                  </View>
                );
              })}
            </View>

            {/* Day columns */}
            {weekDates.map((date, idx) => {
              const dayKey = days[idx];
              const isTodayCol = highlightDate && isSameDay(date, highlightDate);

              return (
                <View
                  key={dayKey}
                  style={{
                    width: columnWidth,
                    height: rowsCount * rowHeight,
                    borderLeftWidth: 1,
                    borderColor: "#eee",
                    position: "relative",
                    backgroundColor: isTodayCol ? "#FFFBEB" : "transparent",
                  }}
                >
                  {positioned
                    .filter((ev) => ev._dayIdx === dayToIndex(dayKey))
                    .map((ev) => (
                      <TouchableOpacity
                        key={ev.id}
                        onPress={() => onEventPress?.(ev)}
                        style={{
                          position: "absolute",
                          top: ev._top,
                          height: ev._height,
                          left: 4,
                          right: 4,
                          backgroundColor: ev.color || hashColor(ev.title),
                          borderRadius: 6,
                          padding: 4,
                          justifyContent: "center",
                        }}
                      >
                        {renderEvent ? (
                          renderEvent(ev)
                        ) : (
                          <>
                            <Text style={{ color: "white", fontWeight: "700", fontSize: 10 }}>
                              {ev.title}
                            </Text>
                            <Text style={{ color: "white", fontWeight: "700", fontSize: 8 }}>
                              {ev.title2}
                            </Text>
                            {ev.subtitle ? (
                              <Text style={{ color: "white", fontSize: 7 }}>
                                {ev.subtitle}
                              </Text>
                            ) : null}
                          </>
                        )}
                      </TouchableOpacity>
                    ))}
                </View>
              );
            })}
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#ddd" },
  headerRow: { flexDirection: "row", alignItems: "center", height: 36, borderBottomWidth: 1, borderColor: "#ddd", backgroundColor: "#f9fafb" },
  headerCell: { justifyContent: "center", alignItems: "center" },
  headerText: { fontSize: 12, fontWeight: "600" },
  todayHeaderWrapper: { backgroundColor: "#FEF3C7" },
  todayHeaderText: { color: "#92400E", fontWeight: "bold" },
  gutterCell: { justifyContent: "flex-start", alignItems: "flex-end", paddingRight: 6 },
  gutterText: { fontSize: 10, color: "#6b7280" },
});
