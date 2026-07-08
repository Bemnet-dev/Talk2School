// utils/fetchFullProfile.js
import { db } from "../firebaseConfig"; // adjust path if needed

export const fetchFullProfile = async ({ schoolId, classId, sectionId }) => {
  const [schoolSnap, classSnap, sectionSnap] = await Promise.all([
    db.collection("schools").doc(schoolId).get(),
    db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId)
      .get(),
    db
      .collection("schools")
      .doc(schoolId)
      .collection("classes")
      .doc(classId)
      .collection("sections")
      .doc(sectionId)
      .get(),
  ]);

  return {
    schoolId,
    classId,
    sectionId,
    schoolName: schoolSnap.data()?.name || "",
    className: classSnap.data()?.name || "",
    sectionName: sectionSnap.data()?.name || "",
  };
};
