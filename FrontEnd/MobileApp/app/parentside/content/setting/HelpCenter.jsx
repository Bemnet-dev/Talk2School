import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FAQItem = ({ question, answer, isExpanded, onPress }) => (
  <TouchableOpacity style={styles.faqItem} onPress={onPress}>
    <View style={styles.faqHeader}>
      <Text style={styles.faqQuestion}>{question}</Text>
      <MaterialCommunityIcons
        name={isExpanded ? "chevron-up" : "chevron-down"}
        size={24}
        color="#6B7280"
      />
    </View>
    {isExpanded && <Text style={styles.faqAnswer}>{answer}</Text>}
  </TouchableOpacity>
);

export default function HelpCenter() {
  const [expandedFaq, setExpandedFaq] = useState(null);

  const handleFaqPress = (id) => {
    setExpandedFaq(expandedFaq === id ? null : id);
  };

  const handleOpenLink = (url) => {
    Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          {[
            {
              id: 1,
              question: "How do I update my profile information?",
              answer:
                "To update your profile information, go to Settings > Profile. Here you can edit your personal information, contact details, and account settings.",
            },
            {
              id: 2,
              question: "How do I view my child's grades?",
              answer:
                "You can view your child's grades by going to the Grades section in the main menu. Here you'll find detailed information about their academic performance.",
            },
            {
              id: 3,
              question: "How do I communicate with teachers?",
              answer:
                "You can communicate with teachers through the Messages section. Select the teacher you want to contact and start a conversation.",
            },
            {
              id: 4,
              question: "How do I set up notifications?",
              answer:
                "Go to Settings > Notifications to customize your notification preferences. You can choose which updates you want to receive and how you want to receive them.",
            },
          ].map((faq) => (
            <FAQItem
              key={faq.id}
              question={faq.question}
              answer={faq.answer}
              isExpanded={expandedFaq === faq.id}
              onPress={() => handleFaqPress(faq.id)}
            />
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Support</Text>
          <TouchableOpacity
            style={styles.contactButton}
            onPress={() => handleOpenLink("mailto:support@talk2school.com")}
          >
            <MaterialCommunityIcons
              name="email-outline"
              size={24}
              color="#24786D"
            />
            <Text style={styles.contactButtonText}>Email Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
    marginTop: -50,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#1F2937",
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E5E7EB",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#F9FAFB",
  },
  faqItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestion: {
    fontSize: 16,
    color: "#1F2937",
    flex: 1,
    marginRight: 16,
  },
  faqAnswer: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 8,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  contactButtonText: {
    fontSize: 16,
    color: "#24786D",
    marginLeft: 12,
  },
  resourceButton: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  resourceButtonText: {
    fontSize: 16,
    color: "#24786D",
  },
});
