// DailyScreen.jsx (Parent Side)
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Platform,
} from "react-native";
import { AntDesign } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useUser } from "../../UserContext";
import API_BASE from "../../../config";

export default function DailyScreen() {
  const [files, setFiles] = useState([]);
  const { user } = useUser();

  useEffect(() => {
    const fetchTasks = async () => {
      if (!user?.classId || !user?.sectionId) {
        console.warn("No classId or sectionId found in user context.");
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE}/api/tasks/${user.classId}/${user.sectionId}`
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
        console.error("Fetch error:", err);
        Alert.alert("Error", "Failed to fetch tasks.");
      }
    };

    fetchTasks();
  }, [user?.classId, user?.sectionId]);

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
          "Image files are downloaded, but saving to gallery is not supported on parent side."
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

  const renderFileItem = ({ item }) => (
    <View style={styles.fileCard}>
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
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={files}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderFileItem}
        contentContainerStyle={styles.fileListContainer}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            No tasks available.
          </Text>
        }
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
});
