// UserContext.jsx
import { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const UserContext = createContext();
const TeacherContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [homeroomTeacher, setHomeroomTeacher] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("parentUser");
        const storedTeacher = await AsyncStorage.getItem("teacherUser");
        const storedHomeroomTeacher = await AsyncStorage.getItem("homeroomTeacher");
        if (storedUser) setUser(JSON.parse(storedUser));
        if (storedTeacher) setTeacher(JSON.parse(storedTeacher));
        if (storedHomeroomTeacher) setHomeroomTeacher(JSON.parse(storedHomeroomTeacher));
      } catch (e) {
        console.error("Failed to load ", e);
        // handle error
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (user) AsyncStorage.setItem("parentUser", JSON.stringify(user));
  }, [user]);
  useEffect(() => {
    if (teacher) AsyncStorage.setItem("teacherUser", JSON.stringify(teacher));
  }, [teacher]);
  useEffect(() => {
    if (homeroomTeacher) AsyncStorage.setItem("homeroomTeacher", JSON.stringify(homeroomTeacher));
  }, [homeroomTeacher]);

  return (
    <UserContext.Provider value={{ user, setUser, homeroomTeacher, setHomeroomTeacher }}>
      <TeacherContext.Provider value={{ teacher, setTeacher }}>
        {children}
      </TeacherContext.Provider>
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);
export const useTeacher = () => useContext(TeacherContext);

export default UserProvider;
