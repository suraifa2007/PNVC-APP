// components/SystemControls.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Switch, TextInput } from 'react-native';
import { ref, set, get } from 'firebase/database';
import { realtimeDB } from '../firebase';

const SystemControls = () => {
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    allowNewRegistrations: true,
    votingEnabled: true,
    systemMessage: ''
  });

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const saveSettings = async () => {
    try {
      await set(ref(realtimeDB, 'systemSettings'), settings);
      Alert.alert('Success', 'System settings updated successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  const clearAllData = async () => {
    Alert.alert(
      '⚠️ Warning',
      'This will delete ALL voting data and user information. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Everything',
          style: 'destructive',
          onPress: async () => {
            try {
              await set(ref(realtimeDB, '/'), null);
              Alert.alert('Success', 'All data has been cleared. Please restart the app.');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            }
          }
        }
      ]
    );
  };

  const sendSystemNotification = async () => {
    if (!settings.systemMessage.trim()) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    try {
      const notification = {
        message: settings.systemMessage,
        timestamp: Date.now(),
        type: 'system'
      };
      
      await set(ref(realtimeDB, 'systemNotification'), notification);
      Alert.alert('Success', 'System notification sent');
      setSettings(prev => ({ ...prev, systemMessage: '' }));
    } catch (error) {
      console.error('Error sending notification:', error);
      Alert.alert('Error', 'Failed to send notification');
    }
  };

  const SettingToggle = ({ title, value, onToggle, description }) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        {description && <Text style={styles.settingDescription}>{description}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#ccc', true: '#dc3545' }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>System Controls</Text>

      <View style={styles.settingsCard}>
        <SettingToggle
          title="Maintenance Mode"
          value={settings.maintenanceMode}
          onToggle={(value) => handleSettingChange('maintenanceMode', value)}
          description="Disable app access for non-admin users"
        />

        <SettingToggle
          title="Allow New Registrations"
          value={settings.allowNewRegistrations}
          onToggle={(value) => handleSettingChange('allowNewRegistrations', value)}
          description="Enable or disable user registration"
        />

        <SettingToggle
          title="Enable Voting"
          value={settings.votingEnabled}
          onToggle={(value) => handleSettingChange('votingEnabled', value)}
          description="Enable or disable voting functionality"
        />

        <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
          <Text style={styles.saveButtonText}>Save Settings</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.notificationCard}>
        <Text style={styles.cardTitle}>Send System Notification</Text>
        <TextInput
          style={styles.messageInput}
          placeholder="Enter system message..."
          value={settings.systemMessage}
          onChangeText={(text) => handleSettingChange('systemMessage', text)}
          multiline
          numberOfLines={3}
        />
        <TouchableOpacity style={styles.sendButton} onPress={sendSystemNotification}>
          <Text style={styles.sendButtonText}>Send Notification</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dangerCard}>
        <Text style={styles.cardTitle}>Danger Zone</Text>
        <Text style={styles.dangerWarning}>
          These actions are irreversible and may cause data loss.
        </Text>
        <TouchableOpacity style={styles.dangerButton} onPress={clearAllData}>
          <Text style={styles.dangerButtonText}>Clear All Data</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15, color: '#333' },
  settingsCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    elevation: 2
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0'
  },
  settingInfo: { flex: 1 },
  settingTitle: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  settingDescription: { fontSize: 12, color: '#666', marginTop: 2 },
  saveButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10
  },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  notificationCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 15,
    elevation: 2
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  messageInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
    minHeight: 80,
    textAlignVertical: 'top'
  },
  sendButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center'
  },
  sendButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  dangerCard: {
    backgroundColor: '#fff5f5',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffc107'
  },
  dangerWarning: { fontSize: 12, color: '#666', marginBottom: 10 },
  dangerButton: {
    backgroundColor: '#dc3545',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center'
  },
  dangerButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default SystemControls;
