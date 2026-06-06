import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../context/AuthContext';

const ProfileScreen = () => {
  const { user, updateProfile } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [age, setAge] = useState('');
  const [branch, setBranch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) {
      return;
    }

    const nameParts = user.name?.split(' ') || [];
    setFirstName(nameParts[0] || '');
    setLastName(nameParts.slice(1).join(' ') || '');
    setAge(user.age ? String(user.age) : '');
    setBranch(user.branch || '');
  }, [user]);

  const handleSave = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      Alert.alert('Hata', 'Lütfen ad ve soyad girin.');
      return;
    }

    setSaving(true);
    try {
      const updatedName = `${firstName.trim()} ${lastName.trim()}`;
      const payload = {
        name: updatedName,
      };

      if (age.trim()) {
        payload.age = Number(age);
      }

      if (user?.role === 'teacher') {
        payload.branch = branch;
      }

      await updateProfile(payload);
      Alert.alert('Başarılı', 'Profiliniz güncellendi.');
    } catch (error) {
      console.log('Profil güncelleme hatası:', error);
      Alert.alert('Hata', error.response?.data?.message || 'Profil güncellenirken bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Profil Düzenle</Text>
      <Text style={styles.subtitle}>Bilgileriniz güncellendiğinde, anında uygulamaya yansır.</Text>

      <Text style={styles.label}>Ad</Text>
      <TextInput
        style={styles.input}
        value={firstName}
        onChangeText={setFirstName}
        placeholder="Adınız"
      />

      <Text style={styles.label}>Soyad</Text>
      <TextInput
        style={styles.input}
        value={lastName}
        onChangeText={setLastName}
        placeholder="Soyadınız"
      />

      <Text style={styles.label}>Yaş</Text>
      <TextInput
        style={styles.input}
        value={age}
        onChangeText={setAge}
        placeholder="Yaşınızı girin"
        keyboardType="numeric"
      />

      {user.role === 'teacher' && (
        <>
          <Text style={styles.label}>Branş</Text>
          <View style={styles.pickerBox}>
            <Picker selectedValue={branch} onValueChange={(value) => setBranch(value)}>
              <Picker.Item label="Branş seçin" value="" />
              <Picker.Item label="Matematik" value="Matematik" />
              <Picker.Item label="Fizik" value="Fizik" />
              <Picker.Item label="Kimya" value="Kimya" />
              <Picker.Item label="Biyoloji" value="Biyoloji" />
            </Picker>
          </View>
        </>
      )}

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Kaydet</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#f8fafc',
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 18,
    color: '#0f172a',
  },
  pickerBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 18,
  },
  saveButton: {
    backgroundColor: '#0284c7',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ProfileScreen;
