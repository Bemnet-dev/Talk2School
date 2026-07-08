// CalendarScreen.jsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
} from "react-native";
import { Calendar } from "react-native-calendars";
import { useUser } from "../../../UserContext";
import API_BASE from "../../../../config";

export default function CalendarScreen() {
  const { user } = useUser();
  const [selectedDate, setSelectedDate] = useState(null);
  const [calendarEvents, setCalendarEvents] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user?.schoolId) return;

      try {
        const response = await fetch(
          `${API_BASE}/api/calendar?school_id=${user.schoolId}`
        );
        const data = await response.json();

        if (Array.isArray(data)) {
          const mappedEvents = data.map((event) => ({
            id: event.id,
            title: event.title,
            description: event.description,
            time: new Date(event.start_date).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            date: new Date(event.start_date).toISOString().slice(0, 10),
          }));
          setCalendarEvents(mappedEvents);
        }
      } catch (err) {
        console.error("Error fetching calendar events:", err);
      }
    };

    fetchEvents();
  }, [user?.schoolId]);

  const todayString = new Date().toISOString().slice(0, 10);

  const markedDates = {};
  if (selectedDate) {
    markedDates[selectedDate] = {
      selected: true,
      selectedColor: "#24786D",
      selectedTextColor: "#FFF",
    };
  }
  if (!selectedDate || selectedDate !== todayString) {
    markedDates[todayString] = {
      selected: true,
      selectedColor: "#24786D",
      selectedTextColor: "#FFF",
    };
  }

  const visibleEvents = calendarEvents.filter((event) => {
    const [year, month] = event.date.split("-");
    return `${year}-${month}` === currentMonth;
  });

  return (
    <View style={styles.container}>
      <Calendar
        onDayPress={(day) => setSelectedDate(day.dateString)}
        onMonthChange={(monthObj) => {
          setCurrentMonth(
            `${monthObj.year}-${String(monthObj.month).padStart(2, "0")}`
          );
        }}
        markedDates={markedDates}
        theme={{
          calendarBackground: "#F5F5F5",
          textSectionTitleColor: "#333",
          selectedDayBackgroundColor: "#24786D",
          selectedDayTextColor: "#FFF",
          todayTextColor: "#24786D",
          dayTextColor: "#333",
          arrowColor: "#24786D",
        }}
        style={styles.calendar}
      />

      <View
        style={{
          borderBottomWidth: 1,
          borderColor: "#ccc",
          marginBottom: 10,
          marginTop: -20,
        }}
      />

      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
          {visibleEvents.length === 0 ? (
            <Text style={styles.noEventsText}>No events scheduled.</Text>
          ) : (
            visibleEvents.map((event) => (
              <TouchableOpacity
                key={event.id + event.date}
                style={styles.eventCard}
                onPress={() => {
                  setSelectedEvent(event);
                  setShowModal(true);
                }}
              >
                <View style={styles.eventDateCircle}>
                  <Text style={styles.eventDateText}>
                    {parseInt(event.date.split("-")[2], 10)}
                  </Text>
                </View>
                <View style={styles.eventContent}>
                  <Text style={styles.eventCardTitle}>{event.title}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>

      {selectedEvent && (
        <Modal
          transparent={true}
          animationType="fade"
          visible={showModal}
          onRequestClose={() => setShowModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>{selectedEvent.title}</Text>
              <Text style={styles.modalDate}>📅 {selectedEvent.date}</Text>
              <Text style={styles.modalDescription}>
                {selectedEvent.description || "No description available."}
              </Text>
              <Text
                style={styles.modalClose}
                onPress={() => setShowModal(false)}
              >
                Close
              </Text>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    padding: 20,
  },
  calendar: {
    marginBottom: 20,
    borderRadius: 8,
    elevation: 3,
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#24786D",
    borderRadius: 12,
    marginBottom: 16,
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  eventDateCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#1B5E53",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  eventDateText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  eventContent: {
    flex: 1,
    justifyContent: "center",
  },
  eventCardTitle: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 2,
  },
  noEventsText: {
    textAlign: "center",
    color: "#888",
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalDate: {
    fontSize: 14,
    color: "#666",
    marginBottom: 10,
  },
  modalDescription: {
    fontSize: 15,
    color: "#444",
    marginBottom: 20,
  },
  modalClose: {
    textAlign: "right",
    color: "#24786D",
    fontWeight: "bold",
    fontSize: 16,
  },
});
