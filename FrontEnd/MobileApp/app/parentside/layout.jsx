import { createStackNavigator } from "@react-navigation/stack";
import React from "react";
import Nav from "./Nav/nav";
import Calendar from "./content/calander";
import Chat from "./content/chat";
import Daily from "./content/daily";
import Grade from "./content/grade";
import Material from "./content/material";
import HelpCenter from "./content/setting/HelpCenter";

import ProfileSettings from "./content/setting/ProfileSettings";
import Setting from "./content/setting/setting";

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
      <Stack.Screen name="Calendar" component={Calendar} />
      <Stack.Screen name="Daily" component={Daily} />
      <Stack.Screen name="Grade" component={Grade} />
      <Stack.Screen name="Material" component={Material} />
      <Stack.Screen name="Settings" component={Setting} />
      <Stack.Screen name="ProfileSettings" component={ProfileSettings} />
      <Stack.Screen name="HelpCenter" component={HelpCenter} />
    </Stack.Navigator>
  );
}
