import React, { useCallback, useEffect, useState } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, ScrollView, 
  Dimensions, ActivityIndicator, RefreshControl, Image, Modal, TextInput, Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import api from '../api/axios';

const { width } = Dimensions.get('window');

const TeacherDashboard = ({ user, logout }) => {
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentTab, setCurrentTab] = useState('pool');
  const [solutions, setSolutions] = useState([]);
  const [solutionModalVisible, setSolutionModalVisible] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);
  const [answerModalVisible, setAnswerModalVisible] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answerVideo, setAnswerVideo] = useState(null);
  const [solutionDescription, setSolutionDescription] = useState('');
  const [answerLoading, setAnswerLoading] = useState(false);

  // Basit bir veri çekme simülasyonu / Backend bağlantısı
  const fetchStats = async () => {
    try {
      // Öğretmene atanmış soruları çek
      setLoading(true);
      const response = await api.get('/questions');
      const fetched = response.data.questions || [];
      setQuestions(fetched);
      const pending = fetched.filter((q) => q.status !== 'answered').length;
      setPendingCount(pending);
    } catch (error) {
      console.log('Öğretmen Soruları Çekme Hatası:', error.response?.data || error.message);
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    const fetcher = currentTab === 'solutions' ? fetchMySolutions : fetchStats;
    fetcher().then(() => setRefreshing(false));
  };

  const fetchMySolutions = useCallback(async () => {
    try {
      setLoading(true);
      console.log('=== Cozumlerim Fonksiyonu Basladi ===');
      console.log('Giris Yapan Ogretmen:', user);
      console.log('Ogretmen ID:', user?.id);
      console.log('API Isteği: GET /questions?status=answered');
      
      const response = await api.get('/questions', {
        params: { status: 'answered' },
      });
      
      console.log('Cozumlerim Sunucu Yaniti:', response.data);
      console.log('Alinan Soru Sayisi:', response.data.questions?.length || 0);
      const fetched = response.data.questions || [];
      setSolutions(fetched);
    } catch (error) {
      console.log('Çözümler alınırken hata oluştu:', error.response?.data || error.message);
      if (error.response) {
        console.log('Çözümlerim Hata Kodu:', error.response.status);
        console.log('Çözümlerim Hata Yanıtı:', error.response.data);
      }
      setSolutions([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const openAnswerModal = (question) => {
    setSelectedQuestion(question);
    setAnswerVideo(null);
    setSolutionDescription('');
    setAnswerModalVisible(true);
  };

  const closeAnswerModal = () => {
    setAnswerModalVisible(false);
    setSelectedQuestion(null);
    setAnswerVideo(null);
    setSolutionDescription('');
  };

  const closeSolutionModal = () => {
    setSolutionModalVisible(false);
    setSelectedVideoUrl(null);
  };

  const pickVideo = async (useCamera = false) => {
    try {
      if (useCamera) {
        console.log('>>> KAMERA BUTONUNA BASILDI');
      } else {
        console.log('>>> GALERİ BUTONUNA BASILDI');
      }

      const options = {
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.6,
      };

      let result;
      if (useCamera) {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('İzin Gerekli', 'Kamera izni vermeniz gerekiyor.');
          return;
        }
        result = await ImagePicker.launchCameraAsync(options);
      } else {
        result = await ImagePicker.launchImageLibraryAsync(options);
      }

      if (!result || result.canceled) {
        console.log('Video seçimi iptal edildi veya sonuç boş.');
        return;
      }

      setAnswerVideo(result.assets[0]);
    } catch (error) {
      console.log('Seçim Hatası:', error);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedQuestion) {
      return;
    }

    if (!answerVideo) {
      Alert.alert('Hata', 'Lütfen önce video seçin veya çekin.');
      return;
    }

    // URI Kontrolü ve Loglama
    console.log('=== Video Yükleme Başlangıcı ===');
    console.log('Yüklenen Video URI:', answerVideo.uri);
    console.log('Video Tipi:', answerVideo.type);
    console.log('Video Dosya Adı:', answerVideo.fileName);
    console.log('URI Boş mu?', !answerVideo.uri);
    console.log('URI Tipı:', typeof answerVideo.uri);

    if (!answerVideo.uri || typeof answerVideo.uri !== 'string') {
      Alert.alert('Hata', 'Video dosyası geçersiz. Lütfen yeniden seçin.');
      return;
    }

    setAnswerLoading(true);
    try {
      const data = new FormData();
      data.append('file', {
        uri: answerVideo.uri,
        type: 'video/mp4',
        name: 'answer_video.mp4',
      });
      data.append('upload_preset', 'edusolve_unsigned');
      data.append('resource_type', 'video');

      console.log('FormData hazırlandı, Cloudinary\'ye gönderiliyor...');

      // Fetch yerine XMLHttpRequest kullanarak Android'de "Network request failed" hatasını aşmak için
      const cloudData = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        try {
          xhr.open('POST', 'https://api.cloudinary.com/v1_1/dunvc28bs/video/upload');
        } catch (e) {
          return reject(new Error('XHR açılırken hata: ' + e.message));
        }

        xhr.onload = () => {
          console.log('XHR onload status:', xhr.status);
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const parsed = JSON.parse(xhr.responseText);
              resolve(parsed);
            } catch (parseErr) {
              reject(new Error('Cloudinary yanıtı parse edilemedi: ' + parseErr.message));
            }
          } else {
            reject(new Error(`Cloudinary Hata ${xhr.status}: ${xhr.responseText}`));
          }
        };

        xhr.onerror = (e) => {
          console.log('XHR onerror event:', e);
          reject(new Error('XHR Ağ Hatası: ' + (e?.message || JSON.stringify(e))));
        };

        xhr.ontimeout = () => {
          reject(new Error('XHR zaman aşımı oluştu.'));
        };

        try {
          xhr.send(data);
        } catch (sendErr) {
          reject(new Error('XHR Gönderme Hatası: ' + sendErr.message));
        }
      });

      console.log('Cloudinary Başarılı Yanıt:', cloudData?.secure_url);

      if (!cloudData || !cloudData.secure_url) {
        throw new Error('Cloudinary video URL döndürmedi.');
      }

      // Backend'e video URL'i gönder
      console.log('Backend\'e cevap gönderiliyor...');
      await api.put(`/questions/${selectedQuestion._id}/solve`, {
        solutionDescription,
        solutionVideoUrl: cloudData.secure_url,
      });

      console.log('Backend başarıyla kaydetti. Soru havuzundan kaldırılıyor...');
      setQuestions((prev) => prev.filter((q) => q._id !== selectedQuestion._id));
      Alert.alert('Başarılı', 'Cevabınız öğrenciye iletildi!');
      closeAnswerModal();
    } catch (error) {
      console.log('=== Cevap Gönderme Hatası ===');
      console.log('Hata Mesajı:', error.message);
      console.log('Hata Detayı:', error);
      if (error.response?.data) {
        console.log('Backend Hata Yanıtı:', error.response.data);
      }
      Alert.alert(
        'Hata',
        error.response?.data?.message ||
          error.message ||
          'Video yükleme veya cevap gönderme sırasında bir hata oluştu. Lütfen bağlantınızı kontrol edin ve tekrar deneyin.'
      );
    } finally {
      setAnswerLoading(false);
      console.log('=== Video Yükleme Sona Erdi ===');
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (currentTab === 'solutions' && solutions.length === 0) {
      fetchMySolutions();
    }
  }, [currentTab, solutions.length, fetchMySolutions]);

  const visibleQuestions = currentTab === 'pool'
    ? questions.filter((q) => q.status !== 'answered')
    : solutions;

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Üst Bilgi Kartı - Öğretmen Özel */}
      <View style={styles.headerCard}>
        <View>
          <Text style={styles.greeting}>İyi çalışmalar, Hocam</Text>
          <Text style={styles.userName}>{user?.name || 'Öğretmen'}</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: '#ef4444' }]}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Bekleyen</Text>
          </View>
          <View style={[styles.statItem, { borderLeftWidth: 1, borderColor: '#e2e8f0' }]}>
            <Text style={[styles.statNumber, { color: '#10b981' }]}>24</Text>
            <Text style={styles.statLabel}>Çözülen</Text>
          </View>
        </View>
      </View>

      <View style={styles.profileCard}>
        <View style={styles.profileRow}>
          {user?.profilePicture ? (
            <Image source={{ uri: user.profilePicture }} style={styles.profileImage} />
          ) : (
            <View style={styles.profileImagePlaceholder}>
              <Ionicons name="person" size={28} color="#64748b" />
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'Öğretmen'}</Text>
            <Text style={styles.profileText}>{user?.email || ''}</Text>
            {user?.branch ? <Text style={styles.profileText}>Branş: {user.branch}</Text> : null}
            {user?.age ? <Text style={styles.profileText}>Yaş: {user.age}</Text> : null}
          </View>
        </View>
      </View>

      {/* Öğretmen Aksiyon Menüsü */}
      <View style={styles.actionGrid}>
        <TouchableOpacity
          style={[
            styles.actionCard,
            { backgroundColor: currentTab === 'pool' ? '#0f172a' : '#475569' },
          ]}
          onPress={() => setCurrentTab('pool')}
        >
          <View style={styles.badge}><Text style={styles.badgeText}>{pendingCount}</Text></View>
          <Ionicons name="list" size={32} color="#fff" />
          <Text style={styles.actionText}>Soru Havuzu</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.actionCard,
            { backgroundColor: currentTab === 'solutions' ? '#7c3aed' : '#475569' },
          ]}
          onPress={() => setCurrentTab('solutions')}
        >
          <Text style={styles.actionText}>Çözümlerim</Text>
        </TouchableOpacity>
      </View>

      {/* Hızlı Erişim Sekmeleri */}
      <View style={styles.tabSection}>
        <TouchableOpacity style={[styles.tabButton, styles.activeTab]}>
          <Text style={styles.activeTabText}>Acil Sorular</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.tabButton}>
          <Text style={styles.tabText}>Branşım</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {currentTab === 'pool' ? 'Size Atanan Sorular' : 'Çözümlerim'}
        </Text>
      </View>

      {loading && <ActivityIndicator style={{ marginTop: 20 }} />}

{!loading && visibleQuestions.length === 0 && (
        <View style={[styles.questionCard, { alignItems: 'center' }]}> 
          <Text style={{ color: '#64748b' }}>
            {currentTab === 'pool'
              ? 'Şu anda size atanmış soru yok.'
              : 'Henüz çözüm gönderilmemiş soru yok.'}
          </Text>
        </View>
      )}

      {!loading && visibleQuestions.map((q) => (
        <View key={q._id} style={styles.questionCard}>
          <View style={styles.qHeader}>
            <View style={styles.studentInfo}>
              <Ionicons name="person-circle" size={24} color="#64748b" />
              <Text style={styles.studentName}>{q.studentId?.name || 'Öğrenci'}</Text>
            </View>
            <Text style={styles.qTime}>{new Date(q.createdAt).toLocaleString()}</Text>
          </View>

          <Text style={styles.qSubject}>{q.subject || q.subjects || 'Konu yok'}</Text>
          <Text style={styles.qBody}>{q.description}</Text>

          {q.imageUrl ? (
            <Image source={{ uri: q.imageUrl }} style={{ width: '100%', height: 180, borderRadius: 12, marginTop: 10 }} />
          ) : null}

          {currentTab === 'pool' ? (
            <TouchableOpacity style={styles.solveButton} onPress={() => openAnswerModal(q)}>
              <Ionicons name="play-circle" size={20} color="#fff" style={{marginRight: 8}} />
              <Text style={styles.solveButtonText}>{q.status === 'answered' ? 'Çözümü Gör' : 'Videolu Cevapla'}</Text>
            </TouchableOpacity>
          ) : (
            <View>
              <Text style={styles.solutionDate}>Çözüm Tarihi: {new Date(q.updatedAt || q.createdAt).toLocaleString()}</Text>
              {q.solutionVideoUrl || q.answerVideoUrl || q.videoUrl ? (
                <TouchableOpacity style={styles.solveButton} onPress={() => {
                  const videoUrl = q.solutionVideoUrl || q.answerVideoUrl || q.videoUrl;
                  console.log('Tıklanan Soru Kartı Verisi:', q);
                  console.log('Çözüm video URL:', videoUrl);
                  setSelectedVideoUrl(videoUrl);
                  setSolutionModalVisible(true);
                }}>
                  <Ionicons name="play-circle" size={20} color="#fff" style={{marginRight: 8}} />
                  <Text style={styles.solveButtonText}>Çözümü İzle</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.noVideoText}>Video bulunamadı.</Text>
              )}
            </View>
          )}
        </View>
      ))}

      <Modal visible={answerModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Video Cevapla</Text>
            <Text style={styles.modalSubtitle}>Soruyu video ile yanıtlayın veya galeriden seçin.</Text>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity style={styles.modalButton} onPress={() => pickVideo(true)}>
                <Text style={styles.modalButtonText}>Video Çek</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalButton} onPress={() => pickVideo(false)}>
                <Text style={styles.modalButtonText}>Galeriden Seç</Text>
              </TouchableOpacity>
            </View>

            {answerVideo ? (
              <Text style={styles.selectedFileText}>Seçilen video: {answerVideo.fileName || 'video.mp4'}</Text>
            ) : (
              <Text style={styles.selectedFileText}>Henüz video seçilmedi.</Text>
            )}

            <TextInput
              style={styles.textArea}
              placeholder="İsterseniz kısa bir açıklama ekleyin..."
              value={solutionDescription}
              onChangeText={setSolutionDescription}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalActionButton, styles.cancelButton]} onPress={closeAnswerModal} disabled={answerLoading}>
                <Text style={styles.cancelButtonText}>Vazgeç</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalActionButton, styles.submitButton]} onPress={handleSubmitAnswer} disabled={answerLoading}>
                {answerLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Gönder</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={solutionModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Çözümü İzle</Text>
            {selectedVideoUrl ? (
              <Video
                source={{ uri: selectedVideoUrl }}
                useNativeControls
                resizeMode="contain"
                style={styles.solutionVideoPlayer}
              />
            ) : (
              <Text style={{ color: '#64748b', marginTop: 15 }}>Bu soru için çözüm videosu mevcut değil.</Text>
            )}
            <TouchableOpacity
              style={[styles.modalActionButton, styles.cancelButton, { marginTop: 20 }]}
              onPress={closeSolutionModal}
            >
              <Text style={styles.cancelButtonText}>Kapat</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  headerCard: { 
    backgroundColor: '#fff', 
    margin: 20, 
    padding: 25, 
    borderRadius: 30, 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, elevation: 5
  },
  profileCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 3,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileImage: {
    width: 64,
    height: 64,
    borderRadius: 18,
    marginRight: 16,
  },
  profileImagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 18,
    marginRight: 16,
    backgroundColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  profileText: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 2,
  },
  userName: { fontSize: 20, fontWeight: 'bold', color: '#0f172a' },
  greeting: { fontSize: 13, color: '#64748b', marginBottom: 2 },
  statsRow: { flexDirection: 'row' },
  statItem: { paddingHorizontal: 12, alignItems: 'center' },
  statNumber: { fontSize: 20, fontWeight: 'bold' },
  statLabel: { fontSize: 11, color: '#94a3b8', fontWeight: '600' },
  actionGrid: { flexDirection: 'row', paddingHorizontal: 20, justifyContent: 'space-between' },
  actionCard: { 
    width: width * 0.43, 
    height: 130, 
    borderRadius: 28, 
    justifyContent: 'center', 
    alignItems: 'center',
    position: 'relative'
  },
  actionText: { color: '#fff', fontWeight: 'bold', marginTop: 12, fontSize: 15 },
  badge: { 
    position: 'absolute', top: 15, right: 15, 
    backgroundColor: '#ef4444', borderRadius: 10, 
    width: 22, height: 22, justifyContent: 'center', alignItems: 'center' 
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  tabSection: { flexDirection: 'row', paddingHorizontal: 20, marginVertical: 20 },
  tabButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, marginRight: 10 },
  activeTab: { backgroundColor: '#0f172a' },
  activeTabText: { color: '#fff', fontWeight: 'bold' },
  tabText: { color: '#64748b', fontWeight: '600' },
  sectionHeader: { paddingHorizontal: 25, marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#475569' },
  questionCard: { backgroundColor: '#fff', marginHorizontal: 20, padding: 20, borderRadius: 25, marginBottom: 30 },
  qHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  studentInfo: { flexDirection: 'row', alignItems: 'center' },
  studentName: { marginLeft: 8, fontWeight: '600', color: '#1e293b' },
  qTime: { fontSize: 12, color: '#94a3b8' },
  qSubject: { fontWeight: 'bold', color: '#7c3aed', marginBottom: 5 },
  qBody: { color: '#475569', fontSize: 14, lineHeight: 20, marginBottom: 20 },
  solveButton: { 
    backgroundColor: '#10b981', 
    flexDirection: 'row', 
    padding: 15, 
    borderRadius: 18, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  solveButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 16,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalButton: {
    flex: 1,
    backgroundColor: '#0284c7',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  selectedFileText: {
    fontSize: 13,
    color: '#475569',
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: '#f1f5f9',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    height: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
    color: '#0f172a',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalActionButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#f1f5f9',
  },
  submitButton: {
    backgroundColor: '#0f172a',
  },
  cancelButtonText: {
    color: '#334155',
    fontWeight: '700',
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: '700',
  },
  solutionVideoPlayer: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    backgroundColor: '#000',
    marginTop: 16,
  }
});

export default TeacherDashboard;