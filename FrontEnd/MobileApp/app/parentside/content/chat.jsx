import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect, useState, useRef } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import API_BASE from "../../../config";
import { useUser } from "../../UserContext";

export default function ChatScreen() {
  const { homeroomTeacher, user } = useUser();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recording, setRecording] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editText, setEditText] = useState("");
  const scrollViewRef = useRef(null);

  useEffect(() => {
    if (!homeroomTeacher || !user?.email) return;
    const fetchConversation = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/api/chat/conversation/${user.email}/${homeroomTeacher.email}?school_id=${user.schoolId}&class_id=${user.classId}&section_id=${user.sectionId}`
        );
        const data = await res.json();
        if (Array.isArray(data)) {
          setMessages(
            data.map((msg) => ({
              id: msg.id || msg.created_at,
              text: msg.content,
              sender: msg.sender_id === user.email ? "me" : "other",
              type: "text",
              createdAt: msg.created_at,
            }))
          );
        }
      } catch (err) {
        console.error("Failed to fetch conversation:", err);
      }
    };
    fetchConversation();
  }, [homeroomTeacher, user]);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }
    );

    return () => {
      keyboardDidShowListener.remove();
    };
  }, []);

  const sendMessage = async (customText, editingMessage) => {
    const textToSend = customText !== undefined ? customText : input;
    if (textToSend.trim() === "" || !homeroomTeacher || !user?.email) return;

    if (editingMessage) {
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
      const messageObj = {
        content: input,
        sender_id: user.email,
        receiver_id: homeroomTeacher.email,
        sender_type: "student",
        school_id: user.schoolId,
        class_id: user.classId,
        section_id: user.sectionId,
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
              id: data.data[0].id || Date.now(),
              text: data.data[0].content,
              sender: "me",
              type: "text",
              createdAt: data.data[0].created_at,
            },
          ]);
          setInput("");
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 100);
        } else {
          console.error("Failed to send message:", data.error);
        }
      } catch (err) {
        console.error("Error sending message:", err);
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
    setEditText("");
    setInput("");
  };

  const renderMessageBubble = (message) => {
    const isUserMessage = message.sender === "me";
    const isSelected = selectedMessage?.id === message.id && editMode;

    return (
      <TouchableOpacity
        key={message.id}
        onLongPress={() => {
          if (isUserMessage) {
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
                  await sendMessage(editText, message);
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

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F5F5F5" }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 80}
      >
        <Text style={{ fontWeight: "bold", fontSize: 18, margin: 10 }}>
          Chat with {homeroomTeacher?.name || "Homeroom Teacher"}
        </Text>

        <ScrollView
          style={styles.messagesContainer}
          contentContainerStyle={{
            paddingBottom: 100,
            justifyContent: "flex-end",
            flexGrow: 1,
          }}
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
  messagesContainer: {
    padding: 10,
    flex: 1,
    marginBottom: -70,
  },
  emptyMessage: { textAlign: "center", color: "#888", marginTop: 20 },
  messageBubble: {
    maxWidth: "70%",
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    position: "relative",
  },
  userMessage: {
    alignSelf: "flex-end",
    backgroundColor: "#DCF8C6",
    marginLeft: "30%",
  },
  otherMessage: {
    alignSelf: "flex-start",
    backgroundColor: "#E0E0E0",
    marginRight: "30%",
  },
  selectedMessage: { borderColor: "#24786D", borderWidth: 1 },
  messageText: { fontSize: 16 },
  voiceMessage: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  voiceDuration: { marginLeft: 10, fontSize: 14, color: "#333" },
  fileMessage: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  fileName: { marginLeft: 10, fontSize: 14, color: "#333" },
  options: {
    flexDirection: "row",
    marginTop: 5,
    justifyContent: "flex-end",
    gap: 8,
  },
  optionButton: {
    marginHorizontal: 0,
    borderRadius: 5,
    padding: 5,
  },
  inputContainer: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderColor: "#E0E0E0",
    padding: 10,
    alignItems: "center",
    backgroundColor: "#FFF",
  },
  actionButton: {
    marginHorizontal: 5,
    padding: 8,
  },
  input: {
    flex: 1,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 20,
    marginRight: 10,
    backgroundColor: "#FFF",
    maxHeight: 100,
  },
  sendButton: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#24786D",
    padding: 10,
    borderRadius: 20,
    minWidth: 60,
  },
  sendButtonText: { color: "#FFF", fontWeight: "bold" },
});
