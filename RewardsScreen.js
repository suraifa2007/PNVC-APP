import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  SafeAreaView, 
  ScrollView,
  Image,
  Alert,
  Modal
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';

const REWARDS_DATA = [
  // --- หมวดคูปอง ---
  { id: '1', name: 'ส่วนลด Grab', detail: '50 บาท', points: 500, category: 'คูปอง', image: 'https://www.lemon8-app.com/seo/image?item_id=7595072021583774209&index=0&sign=883a234202538335630ab81336b4741d' },
  { id: '2', name: 'Grab Food', detail: '100 บาท', points: 900, category: 'คูปอง', image: 'https://i0.wp.com/marketeeronline.co/wp-content/uploads/2023/09/grab.png?fit=866%2C866&ssl=1' },
  // --- หมวดไอที ---
  { id: '5', name: 'เมาส์ไร้สาย', detail: 'Logitech Silent', points: 4500, category: 'ไอที', image: 'https://resource.logitech.com/w_600,c_limit,q_auto,f_auto,dpr_auto/d_transparent.gif/content/dam/logitech/en/products/mice/m220/gallery/m220-charcoal-gallery-1.png?v=1' },
  { id: '6', name: 'หูฟังบลูทูธ', detail: 'Stereo Sound', points: 8900, category: 'ไอที', image: 'https://img.wongnai.com/p/1920x0/2024/01/07/de78627bdbc94e879fd98a92192f9a5f.jpg' },
  // --- หมวดบริจาค ---
  { id: '8', name: 'มูลนิธิกระจกเงา', detail: 'บริจาค 50 บาท', points: 500, category: 'บริจาค', image: 'https://cheewid.com/_next/image?url=https%3A%2F%2Fcheewid-public-upload-production.s3-ap-southeast-1.amazonaws.com%2Forganizations%2Ftemp-1686557590221.jpg&w=256&q=75' },
  { id: '9', name: 'ช่วยสุนัขจรจัด', detail: 'ค่าอาหาร 1 มื้อ', points: 200, category: 'บริจาค', image: 'https://cdn.pixabay.com/photo/2016/01/05/17/51/dog-1123016_1280.jpg' },
  // --- หมวดบันเทิง ---
  { id: '3', name: 'Netflix', detail: '1 เดือน', points: 3500, category: 'บันเทิง', image: 'https://static0.xdaimages.com/wordpress/wp-content/uploads/2022/05/netflix.jpg' },
  { id: '10', name: 'Disney+ Hotstar', detail: 'สมาชิก 1 เดือน', points: 3200, category: 'บันเทิง', image: 'https://www.flashfly.net/wp/wp-content/uploads/2021/06/Screen-Shot-2564-06-30-at-12.36.35-300x287.png' },
  { id: '11', name: 'Major Cineplex', detail: 'ตั๋วหนัง 1 ที่นั่ง', points: 2500, category: 'บันเทิง', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR42y9Hd1NZz3GMjkyIBZy3K3IsSabo87NzZA&s' },
];

const CATEGORIES = ['ทั้งหมด', 'คูปอง', 'ไอที', 'บันเทิง', 'บริจาค'];

function RewardsScreen() {
  const navigation = useNavigation();
  const [userPoints, setUserPoints] = useState(2500);
  const [selectedCat, setSelectedCat] = useState('ทั้งหมด');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const filteredData = selectedCat === 'ทั้งหมด' 
    ? REWARDS_DATA 
    : REWARDS_DATA.filter(item => item.category === selectedCat);

  const handleRedeem = (item) => {
    Alert.alert(
      "ยืนยันการแลกรางวัล",
      `คุณต้องการใช้ ${item.points} แต้ม เพื่อแลก ${item.name} ใช่หรือไม่?`,
      [
        { text: "ยกเลิก", style: "cancel" },
        { 
          text: "ยืนยัน", 
          onPress: () => {
            setUserPoints(prev => prev - item.points);
            const newHistoryItem = {
              ...item,
              redeemDate: new Date().toLocaleString(),
              historyId: Math.random().toString()
            };
            setHistory([newHistoryItem, ...history]);
            Alert.alert("สำเร็จ!", `คุณได้แลก ${item.name} เรียบร้อยแล้ว`);
          }
        }
      ]
    );
  };

  const renderRewardItem = ({ item }) => {
    const canAfford = userPoints >= item.points;
    return (
      <View style={styles.card}>
        <View style={styles.imageContainer}>
           <Image source={{ uri: item.image }} style={styles.rewardImage} resizeMode="contain" />
        </View>
        <Text style={styles.rewardName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.rewardDetail}>{item.detail}</Text>
        <TouchableOpacity 
          style={[styles.redeemButton, !canAfford && styles.disabledButton]}
          disabled={!canAfford}
          onPress={() => handleRedeem(item)}
        >
          <Text style={[styles.redeemButtonText, !canAfford && styles.disabledButtonText]}>
            {item.points.toLocaleString()} Pts
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <MaterialIcons name="chevron-left" size={30} color="#0766f7" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>แลกของรางวัล</Text>
        <TouchableOpacity onPress={() => setShowHistory(true)} style={styles.historyButton}>
          <Text style={styles.historyText}>ประวัติ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.pointsCard}>
        <Text style={styles.pointsLabel}>⭐ แต้มสะสมของคุณ</Text>
        <View style={styles.pointsRow}>
          <Text style={styles.pointsValue}>{userPoints.toLocaleString()}</Text>
          <Text style={styles.pointsUnit}>Pts</Text>
        </View>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catList}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity 
              key={cat} 
              onPress={() => setSelectedCat(cat)}
              style={[styles.catPill, selectedCat === cat && styles.catPillActive]}
            >
              <Text style={[styles.catText, selectedCat === cat && styles.catTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredData}
        renderItem={renderRewardItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridRow}
      />

      <Modal visible={showHistory} animationType="slide" transparent={false}>
        <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setShowHistory(false)} style={styles.backButton}>
              <MaterialIcons name="close" size={26} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>ประวัติการแลกรางวัล</Text>
            <View style={{ width: 40 }} />
          </View>
          
          <FlatList
            data={history}
            keyExtractor={item => item.historyId}
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', marginTop: 100 }}>
                <MaterialIcons name="history" size={80} color="#eee" />
                <Text style={{ color: '#999', marginTop: 10 }}>ยังไม่มีประวัติการแลกรางวัล</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.historyItem}>
                <Image source={{ uri: item.image }} style={styles.historyThumb} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontWeight: 'bold' }}>{item.name}</Text>
                  <Text style={{ fontSize: 12, color: '#888' }}>{item.redeemDate}</Text>
                </View>
                <Text style={{ color: '#f44336', fontWeight: 'bold' }}>-{item.points} Pts</Text>
              </View>
            )}
          />
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', flex: 1, textAlign: 'center' },
  backButton: { minWidth: 40 },
  historyButton: { minWidth: 70, alignItems: 'flex-end' },
  historyText: { color: '#0766f7', fontSize: 14, fontWeight: '600' },
  pointsCard: { backgroundColor: '#0766f7', margin: 16, padding: 24, borderRadius: 20, elevation: 5 },
  pointsLabel: { color: '#fff', opacity: 0.8, marginBottom: 4 },
  pointsRow: { flexDirection: 'row', alignItems: 'baseline' },
  pointsValue: { color: '#fff', fontSize: 36, fontWeight: 'bold' },
  pointsUnit: { color: '#fff', marginLeft: 8, fontSize: 16, opacity: 0.8 },
  catList: { paddingHorizontal: 12, marginBottom: 16 },
  catPill: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', marginHorizontal: 4 },
  catPillActive: { backgroundColor: '#0766f7', borderColor: '#0766f7' },
  catText: { color: '#666' },
  catTextActive: { color: '#fff', fontWeight: 'bold' },
  gridContent: { paddingHorizontal: 12, paddingBottom: 20 },
  gridRow: { justifyContent: 'space-between' },
  card: { backgroundColor: '#fff', width: '48%', borderRadius: 16, padding: 12, marginBottom: 16, alignItems: 'center', borderWidth: 1, borderColor: '#f0f0f0', elevation: 2 },
  imageContainer: { width: '80%', aspectRatio: 1.2, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  rewardImage: { width: '80%', height: '80%' },
  rewardName: { fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginBottom: 2 },
  rewardDetail: { fontSize: 12, color: '#888', marginBottom: 12 },
  redeemButton: { backgroundColor: '#eef4ff', width: '100%', paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  redeemButtonText: { color: '#0766f7', fontWeight: 'bold', fontSize: 13 },
  disabledButton: { backgroundColor: '#f5f5f5' },
  disabledButtonText: { color: '#ccc' },
  historyItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  historyThumb: { width: 40, height: 40, borderRadius: 8 },
});

export default RewardsScreen;