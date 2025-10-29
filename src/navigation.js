import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

// Import all screens
import Logo from "./screens/Logo";
import Welcome from "./screens/Welcome";
import Permission from "./screens/Permission";
import SetLimit from "./screens/SetLimit";
import Dashboard from "./screens/Dashboard";
import Blocked from "./screens/Blocked";

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Logo"
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: "#1a1a1a" },
          animationEnabled: true,
          gestureEnabled: true,
        }}
      >
        <Stack.Screen
          name="Logo"
          component={Logo}
          options={{
            animationTypeForReplace: "push",
          }}
        />
        <Stack.Screen
          name="Welcome"
          component={Welcome}
          options={{
            animationTypeForReplace: "push",
          }}
        />
        <Stack.Screen
          name="Auth"
          component={Permission}
          options={{
            animationTypeForReplace: "push",
          }}
        />
        <Stack.Screen
          name="Permission"
          component={Permission}
          options={{
            animationTypeForReplace: "push",
          }}
        />
        <Stack.Screen
          name="SetLimit"
          component={SetLimit}
          options={{
            animationTypeForReplace: "push",
          }}
        />
        <Stack.Screen
          name="Dashboard"
          component={Dashboard}
          options={{
            animationTypeForReplace: "push",
          }}
        />
        <Stack.Screen
          name="Blocked"
          component={Blocked}
          options={{
            animationTypeForReplace: "push",
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
