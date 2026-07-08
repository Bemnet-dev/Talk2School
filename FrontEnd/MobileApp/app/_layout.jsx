// layout.jsx
import { createStackNavigator } from "@react-navigation/stack";
import React from "react";

import OnboardingScreen from "@/app/screen/OnboardingScreen";
import ParentForgotPasswordScreen from "@/app/screen/parent/ParentForgotPasswordScreen";
import ParentLoginScreen from "@/app/screen/parent/ParentLoginScreen";
import ParentResetPasswordScreen from "@/app/screen/parent/ParentResetPasswordScreen";
import ParentSignUpScreen from "@/app/screen/parent/ParentSignUpScreen";
import TeacherForgotPasswordScreen from "@/app/screen/teacher/TeacherForgotPasswordScreen";
import TeacherLoginScreen from "@/app/screen/teacher/TeacherLoginScreen";
import TeacherResetPasswordScreen from "@/app/screen/teacher/TeacherResetPasswordScreen";
import TeacherSignupScreen from "@/app/screen/teacher/TeacherSignUpScreen";
import WelcomeScreen from "@/app/screen/WelcomeScreen";
import ParentApp from "./parentside/App";
import TeacherApp from "./teacherside/App";
import Chat from "./teacherside/content/chat/chat";
import { UserProvider } from "./UserContext";

// Main screen
const Stack = createStackNavigator();

export default function Layout() {
  return (
    <UserProvider>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen
          name="Home"
          component={WelcomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ParentLogin"
          component={ParentLoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TeacherLogin"
          component={TeacherLoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ParentSignUp"
          component={ParentSignUpScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TeacherSignUp"
          component={TeacherSignupScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ParentForgotPassword"
          component={ParentForgotPasswordScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ParentResetPassword"
          component={ParentResetPasswordScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TeacherResetPassword"
          component={TeacherResetPasswordScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TeacherForgotPassword"
          component={TeacherForgotPasswordScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ParentApp"
          component={ParentApp}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="TeacherApp"
          component={TeacherApp}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Chat"
          component={Chat}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </UserProvider>
  );
}
