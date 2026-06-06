import React, { useState } from 'react';
import { View, ActivityIndicator, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Context ve Ekranlar
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import LoginScreen from '../src/screens/LoginScreen';
import RegisterScreen from '../src/screens/RegisterScreen';
import StudentDashboard from '../src/screens/StudentDashboard';
import TeacherDashboard from '../src/screens/TeacherDashboard';
import ProfileScreen from '../src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

function NavigationWrapper() {
  const { user, loading, logout } = useAuth();
  const [showRegister, setShowRegister] = useState(false);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  // Giriş yapmamış kullanıcı
  if (!user) {
    return showRegister ? (
      <RegisterScreen onBack={() => setShowRegister(false)} />
    ) : (
      <LoginScreen onRegisterSwitch={() => setShowRegister(true)} />
    );
  }

  // Giriş yapmış kullanıcı için Tab Navigation
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = route.name === 'Ana Sayfa' ? 'home' : 'person';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#0284c7',
        tabBarInactiveTintColor: 'gray',
        headerRight: () => (
          <TouchableOpacity onPress={logout} style={{ marginRight: 15 }}>
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        ),
      })}
    >
      <Tab.Screen name="Ana Sayfa">
  {(props) => 
    user.role === 'teacher' ? (
      <TeacherDashboard {...props} user={user} logout={logout} />
    ) : (
      <StudentDashboard {...props} user={user} logout={logout} />
    )
  }
</Tab.Screen>
      <Tab.Screen name="Profil">
        {(props) => <ProfileScreen {...props} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationWrapper />
    </AuthProvider>
  );
}