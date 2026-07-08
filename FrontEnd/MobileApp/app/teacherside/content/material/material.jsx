// MaterialScreen.tsx
import { AntDesign, Feather, Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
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

export default function MaterialScreen() {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const { teacher } = useTeacher();

  useEffect(() => {
    const fetchFiles = async () => {
      if (!teacher?.classId) return;

      try {
        const response = await fetch(
          `${API_BASE}/api/materials/${teacher.classId}`
        );
        const data = await response.json();

        if (response.ok) {
          const formattedFiles = data.files.map((file, index) => ({
            id: index + 1,
            name: file.name,
            uri: file.url,
          }));
          setFiles(formattedFiles);
        } else {
          console.error("Error fetching files:", data.error);
          Alert.alert("Error", "Could not load files for the class.");
        }
      } catch (err) {
        console.error("Error loading files:", err);
        Alert.alert("Error", "An error occurred while fetching files.");
      }
    };

    fetchFiles();
  }, [teacher?.classId]);

  const handleDownload = async (file) => {
    try {
      const fileName = file.name;
      const fileUri = file.uri;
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
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permission Denied",
            "Cannot save file without permission."
          );
          return;
        }
        const asset = await MediaLibrary.createAssetAsync(downloadedUri);
        let album = await MediaLibrary.getAlbumAsync("Download");
        if (!album) {
          album = await MediaLibrary.createAlbumAsync("Download", asset, false);
        } else {
          await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
        }
        Alert.alert("Success", `Image "${fileName}" downloaded successfully!`);
      } else if (
        fileName.endsWith(".pdf") ||
        fileName.endsWith(".txt") ||
        fileName.endsWith(".docx")
      ) {
        if (Platform.OS === "android" && FileSystem.StorageAccessFramework) {
          const permissions =
            await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
          if (!permissions.granted) {
            Alert.alert(
              "Permission denied",
              "Cannot save file without permission."
            );
            return;
          }
          await FileSystem.StorageAccessFramework.createFileAsync(
            permissions.directoryUri,
            fileName,
            fileName.endsWith(".pdf") ? "application/pdf" : "text/plain"
          ).then(async (uri) => {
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

      if (!teacher?.classId) {
        Alert.alert("Error", "No class assigned to your account.");
        return;
      }

      const formData = new FormData();
      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || "application/octet-stream",
      });
      formData.append("classId", teacher.classId);

      const response = await fetch(`${API_BASE}/api/materials/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", `File "${file.name}" uploaded successfully!`);

        // Refresh the file list
        const refreshed = await fetch(
          `${API_BASE}/api/materials/${teacher.classId}`
        );
        const refreshedData = await refreshed.json();
        if (refreshed.ok) {
          const formattedFiles = refreshedData.files.map((file, index) => ({
            id: index + 1,
            name: file.name,
            uri: file.url,
          }));
          setFiles(formattedFiles);
        }
      } else {
        Alert.alert("Upload Error", data.error || "Failed to upload file.");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      Alert.alert("Error", "An error occurred while uploading the file.");
    }
  };

  const handleDeleteFile = async (file) => {
    Alert.alert("Delete Material", `Delete "${file.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(
              `${API_BASE}/api/materials/${
                teacher.classId
              }/${encodeURIComponent(file.name)}`,
              { method: "DELETE" }
            );
            const data = await response.json();
            if (response.ok) {
              setFiles((prev) => prev.filter((f) => f.name !== file.name));
              setSelectedFile(null);
              Alert.alert("Deleted", "Material deleted successfully.");
            } else {
              Alert.alert("Error", data.error || "Failed to delete file.");
            }
          } catch (err) {
            Alert.alert("Error", "An error occurred while deleting the file.");
          }
        },
      },
    ]);
  };

  const renderFileItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.fileItem,
        selectedFile?.name === item.name && { backgroundColor: "#ffeaea" },
      ]}
      onPress={() => handleDownload(item)}
      onLongPress={() => setSelectedFile(item)}
      delayLongPress={400}
    >
      <View style={styles.fileIconContainer}>
        {item.name.endsWith(".pdf") ? (
          <AntDesign name="pdffile1" size={24} color="#24786D" />
        ) : item.name.endsWith(".jpg") || item.name.endsWith(".png") ? (
          <Feather name="image" size={24} color="#24786D" />
        ) : (
          <Ionicons name="document-text-outline" size={24} color="#24786D" />
        )}
      </View>
      <View style={styles.fileDetails}>
        <Text style={styles.fileName}>{item.name}</Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDownload(item)}
        style={styles.downloadButtonContainer}
      >
        <AntDesign name="download" size={24} color="#24786D" />
      </TouchableOpacity>
      {selectedFile?.name === item.name && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteFile(item)}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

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
          <Text style={styles.addMaterialText}>Click to add Material</Text>
          <Text style={styles.addMaterialFileType}>SVG, PNG, JPG or PDF</Text>
        </View>
      </TouchableOpacity>

      <FlatList
        data={files}
        keyExtractor={(item) => item.name}
        renderItem={renderFileItem}
        contentContainerStyle={styles.fileListContainer}
        extraData={selectedFile}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  fileListContainer: { flexGrow: 1 },
  fileItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  fileIconContainer: { marginRight: 15 },
  fileDetails: { flex: 1 },
  fileName: { fontSize: 16, fontWeight: "bold", color: "#333" },
  downloadButtonContainer: { marginLeft: 10 },
  addMaterialContainer: {
    borderWidth: 1,
    borderColor: "#24786D",
    borderStyle: "dashed",
    borderRadius: 10,
    padding: 20,
    marginBottom: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  addMaterialContent: { alignItems: "center" },
  addMaterialText: { color: "#24786D", fontSize: 16, marginTop: 5 },
  addMaterialFileType: { color: "#24786D", fontSize: 14, marginTop: 5 },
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
  classNameValue: { fontSize: 16, color: "#1F2937" },
  deleteButton: {
    backgroundColor: "#ff4d67",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginLeft: 10,
    alignSelf: "center",
  },
  deleteButtonText: { color: "#fff", fontWeight: "bold" },
});
