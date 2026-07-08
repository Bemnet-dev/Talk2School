import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Audio } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import React, { useEffect, useState, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  ScrollView, // <-- Add this import
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRoute } from "@react-navigation/native";
import { useTeacher } from "../../../UserContext";
import API_BASE from "../../../../config";

export default function ChatScreen() {
  const route = useRoute();
  const { teacher } = useTeacher();
  const student = route.params?.student;
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editText, setEditText] = useState(""); // Add this state
  const scrollViewRef = useRef(null);

  const sendMessage = async (customText, editingMessage) => {
    const textToSend = customText !== undefined ? customText : input;
    if (textToSend.trim() === "" || !teacher || !student) return;

    if (editingMessage) {
      // Handle edit in place
      try {
        const res = await fetch(
          `${API_BASE}/api/chat/update/${editingMessage.id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content: textToSend }),
          }
        );
        const data = await res.json();
        if (res.ok) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === editingMessage.id ? { ...msg, text: textToSend } : msg
            )
          );
          setEditMode(false);
          setSelectedMessage(null);
          setEditText("");
        } else {
          console.error("Edit failed:", data.error);
        }
      } catch (err) {
        console.error("Edit error:", err);
      }
    } else {
      // Handle send
      const messageObj = {
        content: input,
        sender_id: teacher.email,
        receiver_id: student.email,
        sender_type: "teacher",
        school_id: teacher.schoolId,
        class_id: teacher.classId,
        section_id: teacher.sectionId,
      };
      try {
        const res = await fetch(`${API_BASE}/api/chat/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(messageObj),
        });
        const data = await res.json();
        if (res.ok && data.data && data.data[0]) {
          setMessages((prev) => [
            ...prev,
            {
              id: data.data[0].id,
              text: data.data[0].content,
              sender: "me",
              type: "text",
              createdAt: data.data[0].created_at,
            },
          ]);
          setInput("");
        }
      } catch (err) {
        console.error("Send message error:", err);
      }
    }
  };

  const deleteMessage = async () => {
    if (!selectedMessage) return;
    try {
      const res = await fetch(
        `${API_BASE}/api/chat/delete/${selectedMessage.id}`,
        {
          method: "DELETE",
        }
      );
      if (res.ok) {
        setMessages((prev) =>
          prev.filter((msg) => msg.id !== selectedMessage.id)
        );
        cancelSelection();
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const cancelSelection = () => {
    setSelectedMessage(null);
    setEditMode(false);
    setInput("");
  };

  const handleFileAttachment = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({});
      if (!result.canceled) {
        setMessages((prevMessages) => [
          ...prevMessages,
          {
            id: Date.now(),
            text: result.assets[0].name,
            sender: "me",
            type: "file",
          },
        ]);
      }
    } catch (error) {
      console.error("Document picker error:", error);
    }
  };

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status === "granted") {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
        const newRecording = new Audio.Recording();
        await newRecording.prepareToRecordAsync(
          Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
        );
        await newRecording.startAsync();
        setRecording(newRecording);
        setIsRecording(true);
      }
    } catch (error) {
      console.error("Recording error:", error);
    }
  };

  const stopRecording = async () => {
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          text: "Voice Message",
          sender: "me",
          type: "voice",
          uri,
        },
      ]);
      setIsRecording(false);
    } catch (error) {
      console.error("Stop recording error:", error);
    }
  };

  const handleVoiceRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const renderMessageBubble = (message) => {
    const isUserMessage = message.sender === "me";
    const isSelected = selectedMessage?.id === message.id && editMode;

    return (
      <TouchableOpacity
        key={message.id}
        onLongPress={() => {
          if (message.sender === "me") {
            setSelectedMessage(message);
            setEditMode(false);
          }
        }}
        style={[
          styles.messageBubble,
          isUserMessage && styles.userMessage,
          !isUserMessage && styles.otherMessage,
          selectedMessage?.id === message.id && styles.selectedMessage,
        ]}
        activeOpacity={isSelected ? 1 : 0.7}
      >
        {isSelected ? (
          <>
            <TextInput
              style={[
                styles.messageText,
                { backgroundColor: "#fff", borderRadius: 8, padding: 4 },
              ]}
              value={editText}
              onChangeText={setEditText}
              autoFocus
            />
            <View style={styles.options}>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={async () => {
                  await sendMessage(editText, message); // Update
                }}
              >
                <MaterialCommunityIcons
                  name="check"
                  size={20}
                  color="#24786D"
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.optionButton}
                onPress={() => {
                  setEditMode(false);
                  setSelectedMessage(null);
                }}
              >
                <MaterialCommunityIcons name="close" size={20} color="#888" />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <>
            {message.type === "text" && (
              <Text style={styles.messageText}>{message.text}</Text>
            )}
            {message.type === "voice" && (
              <TouchableOpacity style={styles.voiceMessage}>
                <MaterialCommunityIcons
                  name="microphone"
                  size={20}
                  color="#24786D"
                />
                <Text style={styles.voiceDuration}>0:15</Text>
              </TouchableOpacity>
            )}
            {message.type === "file" && (
              <View style={styles.fileMessage}>
                <MaterialCommunityIcons
                  name="file-document-outline"
                  size={20}
                  color="#24786D"
                />
                <Text style={styles.fileName}>{message.text}</Text>
              </View>
            )}
            {selectedMessage?.id === message.id && (
              <View style={styles.options}>
                <TouchableOpacity
                  style={styles.optionButton}
                  onPress={() => {
                    setEditMode(true);
                    setEditText(message.text);
                    setSelectedMessage(message);
                  }}
                >
                  <MaterialCommunityIcons
                    name="pencil"
                    size={20}
                    color="#24786D"
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.optionButton}
                  onPress={deleteMessage}
                >
                  <MaterialCommunityIcons
                    name="delete"
                    size={20}
                    color="#D32F2F"
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.optionButton}
                  onPress={cancelSelection}
                >
                  <MaterialCommunityIcons name="close" size={20} color="#888" />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </TouchableOpacity>
    );
  };

  useEffect(() => {
    if (!teacher || !student) return;
    const fetchConversation = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/chat/conversation/${teacher.email}/${student.email}?school_id=${teacher.schoolId}&class_id=${teacher.classId}&section_id=${teacher.sectionId}`
        );
        const data = await res.json();
        if (Array.isArray(data)) {
          setMessages(
            data.map((msg) => ({
              id: msg.id,
              text: msg.content,
              sender: msg.sender_id === teacher.email ? "me" : "other",
              type: "text",
              createdAt: msg.created_at,
            }))
          );
        }
      } catch (err) {
        console.error("Fetch conversation error:", err);
      }
    };
    fetchConversation();
  }, [teacher, student]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F5F5" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 80} // Try 60-100 if needed
      >
        <Text style={{ fontWeight: "bold", fontSize: 18, margin: 10 }}>
          Chat with {student?.name || "Student"}
        </Text>

        <ScrollView
          style={styles.messagesContainer}
          contentContainerStyle={{ justifyContent: "flex-end", flexGrow: 1 }}
          ref={scrollViewRef}
          onContentSizeChange={() =>
            scrollViewRef.current?.scrollToEnd({ animated: true })
          }
          keyboardShouldPersistTaps="handled"
        >
          {messages.length === 0 ? (
            <Text style={styles.emptyMessage}>
              No messages yet. Start chatting!
            </Text>
          ) : (
            messages.map((message) => renderMessageBubble(message))
          )}
        </ScrollView>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={input}
            onChangeText={setInput}
          />
          <TouchableOpacity
            onPress={() => sendMessage()}
            style={styles.sendButton}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F5F5F5" },
  messagesContainer: { flex: 1, padding: 10 }, // <-- Removed justifyContent
  emptyMessage: { textAlign: "center", color: "#888", marginTop: 20 },
  messageBubble: {
    maxWidth: "70%",
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    position: "relative",
  },
  userMessage: { alignSelf: "flex-end", backgroundColor: "#DCF8C6" },
  otherMessage: { alignSelf: "flex-start", backgroundColor: "#E0E0E0" },
  selectedMessage: { borderColor: "#24786D", borderWidth: 1 },
  messageText: { fontSize: 16 },
  voiceMessage: { flexDirection: "row", alignItems: "center" },
  voiceDuration: { marginLeft: 10, fontSize: 14, color: "#333" },
  fileMessage: { flexDirection: "row", alignItems: "center" },
  fileName: { marginLeft: 10, fontSize: 14, color: "#333" },
  options: {
    flexDirection: "row",
    marginTop: 5,
    justifyContent: "flex-end",
    gap: 8,
  },
  optionButton: {
    marginHorizontal: 0,
    // paddingVertical: 2,
    // paddingHorizontal: 2,
    // backgroundColor: "#fff",
    borderRadius: 5,
  },
  inputContainer: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#E0E0E0",
    padding: 10,
    alignItems: "center",
  },
  actionButton: { marginHorizontal: 5 },
  input: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#FFF",
  },
  sendButton: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#24786D",
    padding: 10,
    borderRadius: 20,
  },
  sendButtonText: { color: "#FFF", fontWeight: "bold" },
  cancelButton: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#888",
    padding: 10,
    borderRadius: 20,
    marginLeft: 5,
  },
  cancelButtonText: {
    color: "#FFF",
    fontWeight: "bold",
  },
});
