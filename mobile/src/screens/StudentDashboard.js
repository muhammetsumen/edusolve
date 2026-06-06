import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, 
  Modal, Image, ScrollView, Alert, ActivityIndicator, FlatList 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import { Picker } from '@react-native-picker/picker';
import api from '../api/axios';

const StudentDashboard = ({ user, logout }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [teachers, setTeachers] = useState([]);
  
  // Form State'leri
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [subject, setSubject] = useState('');

  // Soruları getirme fonksiyonu
  const fetchQuestions = async () => {
    try {
      const res = await api.get('/questions/my-questions');
      // Web frontend'de response.data.questions içinde dönüyor
      setQuestions(res.data.questions || []);
    } catch (err) {
      console.log('Sorular çekilemedi:', err);
    }
  };

  // Öğretmenleri getirme fonksiyonu
  const getTeachers = async (branch) => {
    try {
      const url = branch ? `/users/teachers?branch=${encodeURIComponent(branch)}` : '/users/teachers';
      const res = await api.get(url);
      setTeachers(res.data.teachers || []);
    } catch (err) {
      console.log('Öğretmenler çekilemedi:', err);
      setTeachers([]);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (subject) {
      setSelectedTeacherId('');
      getTeachers(subject);
    } else {
      setTeachers([]);
      setSelectedTeacherId('');
    }
  }, [subject]);

  const pickImage = async (useCamera = false) => {
    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    };

    let result;
    if (useCamera) {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Hata", "Kamera izni vermeniz gerekiyor.");
        return;
      }
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setModalVisible(true);
    }
  };

  const handleSubmit = async () => {
    if (!subject || !description || !image || !selectedTeacherId) {
      Alert.alert('Hata', 'Lütfen ders seçin, açıklama yazın, fotoğraf çekin ve öğretmen seçin.');
      return;
    }

    setLoading(true);
    try {
      // 1. Cloudinary Yükleme
      const data = new FormData();
      data.append('file', {
        uri: image,
        type: 'image/jpeg',
        name: 'question.jpg',
      });
      data.append('upload_preset', 'edusolve_unsigned'); // Senin oluşturduğun preset

      const cloudRes = await fetch('https://api.cloudinary.com/v1_1/dunvc28bs/image/upload', {
        method: 'POST',
        body: data,
      });
      
      const cloudData = await cloudRes.json();
      
      if (!cloudData.secure_url) {
        throw new Error("Cloudinary yükleme hatası");
      }

      const payload = {
        subject: subject || '',
        description,
        teacherId: selectedTeacherId,
        imageUrl: cloudData.secure_url,
      };
      console.log('Gönderilen soru payloadu:', payload);

      // 2. Backend Kaydetme
      await api.post('/questions', payload);

      Alert.alert("Başarılı", "Sorun gönderildi!");
      setModalVisible(false);
      setImage(null);
      setDescription('');
      setSelectedTeacherId('');
      fetchQuestions(); // Listeyi güncelle
    } catch (error) {
      if (error.response) {
        console.log("Backend Hata Kodu:", error.response.status);
        console.log("Backend Hata Mesajı:", error.response.data);
        Alert.alert("Hata", error.response.data.message || "Veri doğrulama hatası!");
      } else {
        console.log("Hata detayı:", error.message);
        Alert.alert('Hata', error.message || 'Sunucuya bağlanırken bir hata oluştu.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Üst Header Bilgisi */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcome}>Merhaba,</Text>
          <Text style={styles.userName}>{user?.name || 'Öğrenci'}</Text>
        </View>
        <TouchableOpacity onPress={logout}>
          <Ionicons name="log-out-outline" size={28} color="#ef4444" />
        </TouchableOpacity>
      </View>

      {/* Soru Listesi */}
      <FlatList
        data={questions}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 20 }}
        renderItem={({ item }) => {
          const videoUrl = item.solutionVideoUrl || item.answerVideoUrl || item.videoUrl || null;
          return (
            <View style={styles.questionCard}>
              <Text style={styles.qSubject}>{item.subject || item.subjects || 'Ders belirtilmedi'}</Text>
              <Text style={styles.qContent}>{item.description || item.content}</Text>
              <Text style={styles.qTeacher}>{item.teacherId?.name || 'Atanmamış'}</Text>
              <Text style={styles.qStatus}>{item.status === 'answered' ? '✅ Cevaplandı' : '⏳ Beklemede'}</Text>
              {videoUrl ? (
                <Video
                  source={{ uri: videoUrl }}
                  useNativeControls
                  resizeMode="contain"
                  style={styles.videoPlayer}
                />
              ) : null}
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={{ width: '100%', height: 200, marginTop: 10, borderRadius: 12 }} />
              ) : null}
            </View>
          );
        }}
        
        ListEmptyComponent={<Text style={styles.emptyText}>Henüz sorun yok.</Text>}
      />

      {/* Soru Sor Butonu (FAB) */}
      <TouchableOpacity 
        style={styles.fab} 
        onPress={() => Alert.alert(
          "Soru Sor", 
          "Fotoğraf kaynağını seçin:",
          [
            { text: "Kamera", onPress: () => pickImage(true) },
            { text: "Galeri", onPress: () => pickImage(false) },
            { text: "İptal", style: "cancel" }
          ]
        )}
      >
        <Ionicons name="camera" size={30} color="#fff" />
      </TouchableOpacity>

      {/* Detay Modalı */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>Soru Detayları</Text>
              
              {image && <Image source={{ uri: image }} style={styles.previewImage} />}

              <Text style={styles.label}>Ders:</Text>
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={subject}
                  onValueChange={(val) => setSubject(val)}
                >
                  <Picker.Item label="Bir ders seçin" value="" />
                  <Picker.Item label="Matematik" value="Matematik" />
                  <Picker.Item label="Fizik" value="Fizik" />
                  <Picker.Item label="Kimya" value="Kimya" />
                  <Picker.Item label="Biyoloji" value="Biyoloji" />
                </Picker>
              </View>

              <Text style={styles.label}>Öğretmen Seçin:</Text>
              <View style={styles.pickerBox}>
                <Picker
                  selectedValue={selectedTeacherId}
                  onValueChange={(val) => setSelectedTeacherId(val)}
                >
                  <Picker.Item label={subject ? 'Bir öğretmen seçin' : 'Önce ders seçin'} value="" />
                  {teachers.map((teacher) => (
                    <Picker.Item
                      key={teacher._id}
                      label={`${teacher.name}${teacher.branch ? ` - ${teacher.branch}` : ''}`}
                      value={teacher._id}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={styles.label}>Sorunuz:</Text>
              <TextInput
                style={styles.input}
                placeholder="Takıldığınız yeri yazın..."
                multiline
                value={description}
                onChangeText={setDescription}
              />

              <TouchableOpacity 
                style={styles.btnSend} 
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Gönder</Text>}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ marginTop: 15 }}>
                <Text style={{ textAlign: 'center', color: 'red' }}>Vazgeç</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 25, paddingTop: 60, backgroundColor: '#fff' },
  welcome: { fontSize: 14, color: '#64748b' },
  userName: { fontSize: 22, fontWeight: 'bold' },
  fab: { position: 'absolute', bottom: 30, right: 30, backgroundColor: '#0284c7', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, minHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  previewImage: { width: '100%', height: 250, borderRadius: 15, marginBottom: 20 },
  label: { fontWeight: 'bold', marginBottom: 5, color: '#475569' },
  pickerBox: { backgroundColor: '#f1f5f9', borderRadius: 12, marginBottom: 15 },
  input: { backgroundColor: '#f1f5f9', padding: 15, borderRadius: 12, height: 100, textAlignVertical: 'top', marginBottom: 20 },
  btnSend: { backgroundColor: '#0284c7', padding: 18, borderRadius: 15, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  questionCard: { backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 15, elevation: 2 },
  qSubject: { fontWeight: 'bold', color: '#0284c7' },
  qTeacher: { fontSize: 12, color: '#475569', marginBottom: 6 },
  qContent: { marginVertical: 5, color: '#475569' },
  qStatus: { fontSize: 12, fontStyle: 'italic' },
  videoPlayer: { width: '100%', height: 250, borderRadius: 10, marginTop: 15, backgroundColor: '#000' },
  questionImage: { width: '100%', height: 200, borderRadius: 12, marginTop: 10 },
  emptyText: { textAlign: 'center', marginTop: 50, color: '#94a3b8' }
});

export default StudentDashboard;