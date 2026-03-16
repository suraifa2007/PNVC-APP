import React, { useEffect, useState, useRef } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  Platform,
  StatusBar,
  FlatList,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useUserAuth } from '../context/UserAuthContext';
import { getDatabase, ref, onValue } from 'firebase/database';
import app from '../firebase';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = width; 

const CAROUSEL_TOTAL_HEIGHT = 320; 
const IMAGE_HEIGHT = 300; 

export default function HomeScreen({ navigation }) {
  const [totalVotes, setTotalVotes] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);
  const { logOut, user, userData, isAdmin, loading } = useUserAuth();

  const adminImageUri = 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png';
  const defaultImageUri = 'https://png.pngtree.com/thumb_back/fh260/background/20230610/pngtree-black-and-white-photo-on-an-anime-girl-with-her-hood-image_2941732.jpg';
  
  const profileImageUri = userData?.role === 'admin' ? adminImageUri : defaultImageUri;
  const isUserAdmin = userData?.role === 'admin';

  const cardImages = [
 { id: '1', uri: 'https://pnvc.ac.th/wp-content/uploads/2025/12/592746629_1426705259250855_5968776154349011979_n-1024x401.png' },
 { id: '2', uri: 'https://pnvc.ac.th/wp-content/uploads/2024/08/%E0%B9%80%E0%B8%A7%E0%B9%87%E0%B8%9A_30.jpg' },
 { id: '3', uri: 'https://ptnicec.ac.th/webnew67/wp-content/uploads/2025/10/banner-ita.png' },
];

useEffect(() => {
  const timer = setInterval(() => {
    setCurrentIndex((prev) => {
      const next = (prev + 1) % cardImages.length;
      flatListRef.current?.scrollToIndex({
        index: next,
        animated: true,
      });
      return next;
    });
  }, 3000);

  return () => clearInterval(timer);
}, []);

  // --- Real-time Database Logic (โครงสร้างใหม่ที่คุณต้องการเพิ่ม) ---
  useEffect(() => {
    const db = getDatabase(app);
    const votesRef = ref(db, 'votes');
    
    const unsub = onValue(votesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        let total = 0;
        // วนลูปตามโครงสร้างที่มี count1 และ count2
        Object.values(data).forEach((vote) => {
          total += (vote.count1 || 0) + (vote.count2 || 0);
        });
        setTotalVotes(total);
      } else {
        setTotalVotes(0);
      }
    });

    return () => unsub(); // ล้าง listener เมื่อ component unmount
  }, []);

  const iconMap = {
    'โหวต': 'how-to-vote',
    'Rewards': 'stars',
    'สถานที่': 'place',
    'ข่าวประชาสัมพันธ์': 'campaign',
    'แผนกวิชา': 'business',
    'ปฏิทินกิจกรรม': 'event',
    'ห้องสมุด': 'local-library',
    'ติดต่อเรา': 'phone-in-talk',
  };

  const menuItems = ['โหวต', 'Rewards', 'สถานที่', 'ข่าวประชาสัมพันธ์', 'แผนกวิชา', 'ปฏิทินกิจกรรม', 'ห้องสมุด', 'ติดต่อเรา'];

  const renderItem = ({ item }) => (
    <View style={{ width: width }}>
      <Image source={{ uri: item.uri }} style={styles.cardImage} />
    </View>
  );

  try {
    console.log("HomeScreen rendering...");
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
      
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image source={{ uri: profileImageUri }} style={styles.profileAvatar} /> 
          <Text style={styles.brandName}>PNVC</Text>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialIcons name="search" size={26} color="#333" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIcon}>
            <MaterialIcons name="notifications-none" size={26} color="#333" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={[styles.carouselSection, { height: CAROUSEL_TOTAL_HEIGHT }]}>
          <FlatList
            ref={flatListRef}
            data={cardImages}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / ITEM_WIDTH);
              setCurrentIndex(index);
            }}
          />
          <View style={styles.dotContainer}>
            {cardImages.map((_, i) => (
              <View key={i} style={[styles.dot, currentIndex === i && styles.activeDot]} />
            ))}
          </View>
        </View>

        <View style={styles.innerContent}>
          <Text style={styles.sectionTitle}>เมนู</Text>
          
          <View style={styles.servicesGrid}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={styles.serviceItem}
                onPress={() => {
                  if (item === 'โหวต') {
                    navigation.navigate('VoteList');
                  }
                  else if (item === 'Rewards') navigation.navigate('Rewards');
                }}
              >
                <View style={styles.serviceIcon}>
                  <MaterialIcons name={iconMap[item]} size={28} color="#0766f7" />
                </View>
                <Text style={styles.serviceText} numberOfLines={1}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.statBox}>
            <MaterialIcons name="assessment" size={100} color="rgba(255,255,255,0.15)" style={styles.statBgIcon} />
            <View style={styles.statContent}>
              <View style={styles.statTextContainer}>
                <View style={styles.statLabelWrapper}>
                  <MaterialIcons name="trending-up" size={18} color="#fff" style={{ marginRight: 6 }} />
                  <Text style={styles.statLabel}>จำนวนโหวตทั้งหมดในขณะนี้</Text>
                </View>
                <Text style={styles.statValue}>
                  {totalVotes.toLocaleString()} 
                  <Text style={styles.statUnit}> โหวต</Text>
                </Text>
              </View>
              <View style={styles.statBadge}>
                <MaterialIcons name="stars" size={24} color="#FFD700" />
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
  } catch (error) {
    console.error("Critical error in HomeScreen:", error);
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
        <Text style={{ fontSize: 18, color: "#333" }}>Home Screen Error</Text>
        <Text style={{ fontSize: 14, color: "#666", marginTop: 8 }}>Please restart the app</Text>
      </SafeAreaView>
    );
  }
}

// ... styles เหมือนเดิมของคุณ ...
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF', paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, height: 60 },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  profileAvatar: { width: 40, height: 40, borderRadius: 20, marginRight: 10, backgroundColor: '#eee', borderWidth: 1, borderColor: '#ddd' },
  brandName: { fontSize: 22, fontWeight: 'bold', color: '#333', letterSpacing: 1 },
  headerRight: { flexDirection: 'row' },
  headerIcon: { marginLeft: 15 },
  carouselSection: { marginTop: 15 },
  cardImage: { 
    width: width,
    height: IMAGE_HEIGHT,
    resizeMode: 'cover'
  },
  dotContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 10 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ccc', marginHorizontal: 4 },
  activeDot: { backgroundColor: '#0766f7', width: 20 },
  innerContent: { paddingHorizontal: 20, marginTop: 25 },
  sectionTitle: { fontSize: 22, fontWeight: '800', marginBottom: 25, color: '#333', textAlign: 'left' }, 
  servicesGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  serviceItem: { width: '23%', alignItems: 'center', marginBottom: 25 },
  serviceIcon: { 
    width: 60, height: 60, borderRadius: 20, 
    backgroundColor: '#f8f9ff', alignItems: 'center', justifyContent: 'center', 
    elevation: 4, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, shadowRadius: 4 
  },
  serviceText: { marginTop: 8, fontSize: 10, fontWeight: '600', color: '#444', textAlign: 'center' },
  statBox: { 
    backgroundColor: '#0766f7', borderRadius: 25, marginTop: 10, overflow: 'hidden',
    elevation: 8, shadowColor: '#0766f7', shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3, shadowRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)'
  },
  statBgIcon: { position: 'absolute', right: -10, bottom: -15 },
  statContent: { padding: 25, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statTextContainer: { flex: 1 },
  statLabelWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  statLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '600', letterSpacing: 0.5 },
  statValue: { color: '#fff', fontSize: 36, fontWeight: '900' },
  statUnit: { fontSize: 18, fontWeight: '400', color: 'rgba(255,255,255,0.7)' },
  statBadge: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }
});