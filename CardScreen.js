import React from 'react';
import { View, Text, StyleSheet, Image, Dimensions, SafeAreaView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function StudentCard() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cardWrapper}>
        {/* ตัวบัตรหลัก */}
        <View style={styles.idCard}>
          
          {/* ลวดลายกราฟิกพื้นหลัง (Overlay Design) */}
          <View style={[styles.abstractCircle, { top: -60, left: -40, backgroundColor: '#2563EB' }]} />
          <View style={[styles.abstractCircle, { bottom: -80, right: -20, backgroundColor: '#3B82F6', opacity: 0.3 }]} />
          <View style={styles.glassOverlay} />

          {/* Header Section */}
          <View style={styles.cardHeader}>
            <View style={styles.universityBrand}>
              <View style={styles.logoBox}>
                <Ionicons name="infinite" size={24} color="#FFF" />
              </View>
              <View>
                <Text style={styles.brandTitle}>METAVERSE UNIVERSITY</Text>
                <Text style={styles.brandTagline}>Institute of Advanced Tech</Text>
              </View>
            </View>
            <Ionicons name="ellipsis-vertical" size={20} color="rgba(255,255,255,0.5)" />
          </View>

          {/* Body Section */}
          <View style={styles.cardBody}>
            <View style={styles.photoSection}>
              <View style={styles.photoBorder}>
                <Image 
                  source={{ uri: 'https://napictures.com/wp-content/uploads/2025/03/%E0%B8%9C%E0%B8%B9%E0%B9%89%E0%B8%8A%E0%B8%B2%E0%B8%A2%E0%B8%AD%E0%B8%99%E0%B8%B4%E0%B9%80%E0%B8%A1%E0%B8%B0.jpg' }} 
                  style={styles.studentPhoto} 
                />
              </View>
              <View style={styles.idBadge}>
                <Text style={styles.idBadgeText}>CLASS OF 2026</Text>
              </View>
            </View>

            <View style={styles.detailsSection}>
              <View style={styles.field}>
                <Text style={styles.label}>STUDENT NAME</Text>
                <Text style={styles.value}>Somchai Saicoding</Text>
              </View>
              
              <View style={styles.field}>
                <Text style={styles.label}>FACULTY</Text>
                <Text style={styles.value}>Software Engineering</Text>
              </View>

              <View style={styles.row}>
                <View style={styles.field}>
                  <Text style={styles.label}>ID NUMBER</Text>
                  <Text style={styles.idText}>66-0123-4567</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Footer Section */}
          <View style={styles.cardFooter}>
            <View style={styles.footerInfo}>
              <Text style={styles.expiryLabel}>VALID THRU</Text>
              <Text style={styles.expiryValue}>08 / 2028</Text>
            </View>
            <View style={styles.qrContainer}>
              <Ionicons name="qr-code" size={32} color="#1E293B" />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.statusIndicator}>
        <View style={styles.pulseDot} />
        <Text style={styles.statusText}>Identity Verified • Active</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardWrapper: {
    // ปรับเงาให้ดู Soft เหมือนลอยอยู่บนอากาศ
    ...Platform.select({
      ios: {
        shadowColor: '#1e3c72',
        shadowOffset: { width: 0, height: 20 },
        shadowOpacity: 0.2,
        shadowRadius: 25,
      },
      android: {
        elevation: 20,
      },
    }),
  },
  idCard: {
    width: width * 0.92,
    height: 250,
    backgroundColor: '#0F172A', // สีกรมท่าเกือบดำ (Midnight Blue)
    borderRadius: 28,
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  glassOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  abstractCircle: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  universityBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandTitle: {
    color: '#F8FAFC',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  brandTagline: {
    color: '#94A3B8',
    fontSize: 9,
    fontWeight: '500',
  },
  cardBody: {
    flexDirection: 'row',
    gap: 20,
  },
  photoSection: {
    alignItems: 'center',
  },
  photoBorder: {
    padding: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  studentPhoto: {
    width: 85,
    height: 105,
    borderRadius: 16,
  },
  idBadge: {
    marginTop: -12,
    backgroundColor: '#3B82F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  idBadgeText: {
    color: '#FFF',
    fontSize: 8,
    fontWeight: 'bold',
  },
  detailsSection: {
    flex: 1,
    justifyContent: 'center',
  },
  field: {
    marginBottom: 10,
  },
  label: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 2,
  },
  value: {
    color: '#F1F5F9',
    fontSize: 15,
    fontWeight: '600',
  },
  idText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  cardFooter: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerInfo: {
    flexDirection: 'column',
  },
  expiryLabel: {
    color: '#64748B',
    fontSize: 8,
    fontWeight: 'bold',
  },
  expiryValue: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '600',
  },
  qrContainer: {
    backgroundColor: '#F8FAFC',
    padding: 6,
    borderRadius: 10,
  },
  statusIndicator: {
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  statusText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  }
});