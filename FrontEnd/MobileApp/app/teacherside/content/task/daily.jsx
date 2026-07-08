import { AntDesign } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTeacher } from "../../../UserContext";
import API_BASE from "../../../../config";

export default function DailyScreen() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null); // NEW: Track selected file
  const { teacher } = useTeacher();

  // Fetch files for the teacher's classId and sectionId
  useEffect(() => {
    const fetchFiles = async () => {
      if (!teacher?.classId || !teacher?.sectionId) return;

      try {
        const response = await fetch(
          `${API_BASE}/api/tasks/${teacher.classId}/${teacher.sectionId}`
        );
        const data = await response.json();

        if (response.ok) {
          const formattedFiles = data.files.map((file, index) => ({
            id: index + 1,
            name: file.name,
            uri: file.url,
            uploadedAt: new Date().toLocaleString(),
          }));
          setFiles(formattedFiles);
        } else {
          console.error("Error fetching tasks:", data.error);
          Alert.alert("Error", "Could not load tasks for the class.");
        }
      } catch (err) {
        console.error("Error loading tasks:", err);
        Alert.alert("Error", "An error occurred while fetching tasks.");
      }
    };

    fetchFiles();
  }, [teacher?.classId, teacher?.sectionId]);

  const handleDownload = async (file) => {
    try {
      const fileName = file.name;
      const fileUri = file.uri;

      // Download to a temporary location first
      const tempUri = FileSystem.cacheDirectory + fileName;
      const downloadResumable = FileSystem.createDownloadResumable(
        fileUri,
        tempUri
      );
      const { uri: downloadedUri } = await downloadResumable.downloadAsync();

      if (
        fileName.endsWith(".jpg") ||
        fileName.endsWith(".jpeg") ||
        fileName.endsWith(".png")
      ) {
        Alert.alert(
          "Image Downloaded",
          "Image files are downloaded, but saving to gallery is not supported here."
        );
      } else if (
        fileName.endsWith(".pdf") ||
        fileName.endsWith(".txt") ||
        fileName.endsWith(".docx")
      ) {
        if (Platform.OS === "android" && FileSystem.StorageAccessFramework) {
          // Ask user to pick a folder (Downloads)
          const permissions =
            await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) {
            Alert.alert(
              "Permission denied",
              "Cannot save file without permission."
            );
            return;
          }
          // Create file in selected directory
          await FileSystem.StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            fileName,
            fileName.endsWith(".pdf") ? "application/pdf" : "text/plain"
          ).then(async (uri) => {
            // Write the file contents
            const fileContent = await FileSystem.readAsStringAsync(
              downloadedUri,
              {
                encoding: FileSystem.EncodingType.Base64,
              }
            );
            await FileSystem.writeAsStringAsync(uri, fileContent, {
              encoding: FileSystem.EncodingType.Base64,
            });
            Alert.alert("Success", `File saved to Downloads!`);
          });
        } else {
          // Fallback to sharing for iOS or if not supported
          if (!(await Sharing.isAvailableAsync())) {
            Alert.alert(
              "Not Supported",
              "Sharing is not available on this device."
            );
            return;
          }
          await Sharing.shareAsync(downloadedUri);
        }
      } else {
        Alert.alert(
          "Unsupported File",
          "This file type is not supported for download."
        );
      }
    } catch (error) {
      console.error("Error downloading file:", error);
      Alert.alert("Download Error", "Failed to download file.");
    }
  };

  const handleAttachFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        type: "*/*",
      });

      if (result.canceled || !result.assets?.length) {
        Alert.alert("Cancelled", "No file selected.");
        return;
      }

      const file = result.assets[0];

      if (!teacher?.classId || !teacher?.sectionId) {
        Alert.alert("Error", "Missing class or section assignment.");
        return;
      }

      const formData = new FormData();
      formData.append("classId", teacher.classId);
      formData.append("sectionId", teacher.sectionId);
      formData.append("teacherId", teacher.id || teacher.uid); // fallback

      const fileInfo = await FileSystem.getInfoAsync(file.uri);

      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || "application/octet-stream",
      });

      const response = await fetch(`${API_BASE}/api/tasks/upload`, {
        method: "POST",
        body: formData,
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || "Upload failed");

      Alert.alert("Success", `Task "${file.name}" uploaded successfully!`);

      // Refresh files
      const refreshedResponse = await fetch(
        `${API_BASE}/api/tasks/${teacher.classId}/${teacher.sectionId}`
      );
      const refreshedData = await refreshedResponse.json();
      if (refreshedResponse.ok) {
        const formattedFiles = refreshedData.files.map((file, index) => ({
          id: index + 1,
          name: file.name,
          uri: file.url,
          uploadedAt: new Date().toLocaleString(),
        }));
        setFiles(formattedFiles);
      }
    } catch (error) {
      console.error("Upload error:", error);
      Alert.alert("Error", error.message || "Failed to upload task");
    }
  };

  // Delete file handler
  const handleDeleteFile = async (file) => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${file.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const response = await fetch(
                `${API_BASE}/api/tasks/${teacher.classId}/${
                  teacher.sectionId
                }/${encodeURIComponent(file.name)}`,
                { method: "DELETE" }
              );
              const data = await response.json();
              if (response.ok) {
                setFiles((prev) => prev.filter((f) => f.name !== file.name));
                setSelectedFile(null);
                Alert.alert("Deleted", "Task deleted successfully.");
              } else {
                Alert.alert("Error", data.error || "Failed to delete task.");
              }
            } catch (err) {
              Alert.alert(
                "Error",
                "An error occurred while deleting the task."
              );
            }
          },
        },
      ]
    );
  };

  // Render each file item
  const renderFileItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.fileCard,
        selectedFile?.name === item.name && { backgroundColor: "#ffeaea" },
      ]}
      onPress={() => handleDownload(item)}
      onLongPress={() => setSelectedFile(item)}
      delayLongPress={400}
    >
      {item.name.endsWith(".pdf") ? (
        <AntDesign
          name="pdffile1"
          size={40}
          color="#24786D"
          style={styles.fileIcon}
        />
      ) : item.name.endsWith(".jpg") || item.name.endsWith(".png") ? (
        <AntDesign
          name="picture"
          size={40}
          color="#24786D"
          style={styles.fileIcon}
        />
      ) : (
        <AntDesign
          name="filetext1"
          size={40}
          color="#24786D"
          style={styles.fileIcon}
        />
      )}

      <View style={styles.fileDetails}>
        <Text style={styles.fileName}>{item.name}</Text>
        <Text style={styles.uploadedTime}>Uploaded at: {item.uploadedAt}</Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDownload(item)}
        style={styles.downloadButton}
      >
        <AntDesign name="download" size={24} color="#24786D" />
      </TouchableOpacity>
      {selectedFile?.name === item.name && (
        <TouchableOpacity
          style={{
            backgroundColor: "#ff4d67",
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 6,
            marginLeft: 10,
            alignSelf: "center",
          }}
          onPress={() => handleDeleteFile(item)}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Delete</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  // Deselect file if user taps elsewhere
  useEffect(() => {
    if (!selectedFile) return;
    const timeout = setTimeout(() => setSelectedFile(null), 4000);
    return () => clearTimeout(timeout);
  }, [selectedFile]);

  return (
    <View style={styles.container}>
      <View style={styles.classNameContainer}>
        <Text style={styles.classNameLabel}>Class:</Text>
        <Text style={styles.classNameValue}>
          {teacher?.className || "No class assigned"}
        </Text>
      </View>

      <TouchableOpacity
        onPress={handleAttachFile}
        style={styles.addMaterialContainer}
      >
        <View style={styles.addMaterialContent}>
          <AntDesign name="pluscircleo" size={30} color="#24786D" />
          <Text style={styles.addMaterialText}>Click to add Task</Text>
          <Text style={styles.addMaterialFileType}>SVG, PNG, JPG or PDF</Text>
        </View>
      </TouchableOpacity>

      <FlatList
        data={files}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderFileItem}
        contentContainerStyle={styles.fileListContainer}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    padding: 20,
  },
  fileListContainer: {
    flexGrow: 1,
    gap: 15,
  },
  fileCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CCC",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  fileIcon: {
    marginRight: 15,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  uploadedTime: {
    fontSize: 12,
    color: "#888",
    marginTop: 4,
  },
  downloadButton: {
    marginLeft: 10,
  },
  addMaterialContainer: {
    borderWidth: 1,
    borderColor: "#24786D",
    borderStyle: "dashed",
    borderRadius: 10,
    padding: 20,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F9FAFB",
  },
  addMaterialContent: {
    alignItems: "center",
  },
  addMaterialText: {
    color: "#24786D",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 5,
  },
  addMaterialFileType: {
    color: "#6B7280",
    fontSize: 14,
    marginTop: 5,
  },
  classNameContainer: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
  },
  classNameLabel: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#24786D",
    marginRight: 8,
  },
  classNameValue: {
    fontSize: 16,
    color: "#1F2937",
  },
});
