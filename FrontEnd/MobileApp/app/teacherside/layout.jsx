// layout.jsx
import { createStackNavigator } from "@react-navigation/stack";
import Attendance from "./content/attendance/attendance";
import Calendar from "./content/calander/calander";
import Chat from "./content/chat/chat";
import ChatPerson from "./content/chat/chat.person";
import Grade from "./content/grade/grade";
import Material from "./content/material/material";
import HelpCenter from "./content/setting/HelpCenter";
import ProfileSettings from "./content/setting/ProfileSettings";
import SettingScreen from "./content/setting/setting";
import Daily from "./content/task/daily";
import Nav from "./Nav/nav";

const Stack = createStackNavigator();

export default function Layout() {
  return (
    <Stack.Navigator initialRouteName="Nav">
      <Stack.Screen
        name="Nav"
        component={Nav}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Chat" component={Chat} />
      <Stack.Screen name="ChatPerson" component={ChatPerson} />
      <Stack.Screen name="Material" component={Material} />
      <Stack.Screen name="Daily" component={Daily} />
      <Stack.Screen name="Grade" component={Grade} />
      <Stack.Screen name="Attendance" component={Attendance} />
      <Stack.Screen name="Calendar" component={Calendar} />
      <Stack.Screen name="Setting" component={SettingScreen} />
      <Stack.Screen name="ProfileSettings" component={ProfileSettings} />
      <Stack.Screen name="HelpCenter" component={HelpCenter} />
    </Stack.Navigator>
  );
}
