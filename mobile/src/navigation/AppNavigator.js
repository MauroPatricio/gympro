import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector, useDispatch } from 'react-redux';
import { ActivityIndicator, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { restoreSession } from '../store/slices/authSlice';

import LoginScreen from '../screens/auth/LoginScreen';
import DashboardScreen from '../screens/home/DashboardScreen';
import SubscriptionScreen from '../screens/home/SubscriptionScreen';
import NutritionScreen from '../screens/home/NutritionScreen';
import WorkoutListScreen from '../screens/workouts/WorkoutListScreen';
import WorkoutDetailScreen from '../screens/workouts/WorkoutDetailScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const WorkoutStack = createStackNavigator();

const AuthNavigator = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
    </Stack.Navigator>
);

const WorkoutNavigator = () => (
    <WorkoutStack.Navigator>
        <WorkoutStack.Screen name="WorkoutList" component={WorkoutListScreen} options={{ title: 'My Workouts' }} />
        <WorkoutStack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} options={{ title: 'Workout Details' }} />
    </WorkoutStack.Navigator>
);

const MainNavigator = () => (
    <Tab.Navigator
        screenOptions={{
            tabBarActiveTintColor: '#1976d2',
        }}
    >
        <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="view-dashboard" size={size} color={color} />
                ),
            }}
        />
        <Tab.Screen
            name="Workouts"
            component={WorkoutNavigator}
            options={{
                headerShown: false,
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="dumbbell" size={size} color={color} />
                ),
            }}
        />
        <Tab.Screen
            name="Nutrition"
            component={NutritionScreen}
            options={{
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="food-apple" size={size} color={color} />
                ),
            }}
        />
        <Tab.Screen
            name="Subscription"
            component={SubscriptionScreen}
            options={{
                tabBarIcon: ({ color, size }) => (
                    <MaterialCommunityIcons name="credit-card-outline" size={size} color={color} />
                ),
            }}
        />
    </Tab.Navigator>
);

const AppNavigator = () => {
    const { isAuthenticated, isLoading } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(restoreSession());
    }, [dispatch]);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#1976d2" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};

export default AppNavigator;
