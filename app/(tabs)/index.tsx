import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Local type (most stable for all Expo versions)
type CameraFacing = 'front' | 'back';

export default function CameraScreen() {
  const cameraRef = useRef<CameraView>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraFacing>('back');
  const [zoom, setZoom] = useState(0);
  const [scanEnabled, setScanEnabled] = useState(false);

  // ---------- Permission ----------
  if (!permission) return null;

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Camera permission required</Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={styles.btn}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---------- Take Picture ----------
  const takePicture = async () => {
    if (!cameraRef.current) return;

    const photo = await cameraRef.current.takePictureAsync();
    await saveImage(photo.uri);

    Alert.alert('Photo Saved', photo.uri);
  };

  // ---------- Save Image ----------
  const saveImage = async (uri: string) => {
    const stored = await AsyncStorage.getItem('images');
    const images: string[] = stored ? JSON.parse(stored) : [];
    images.push(uri);
    await AsyncStorage.setItem('images', JSON.stringify(images));
  };

  // ---------- QR Scanner ----------
  const onBarcodeScanned = ({ data }: { data: string }) => {
    if (!scanEnabled) return; // gate scanning here

    console.log('QR SCANNED:', data);

    setScanEnabled(false); // stop further scans
    Alert.alert('QR Code Scanned', data);
  };

  // ---------- UI ----------
  return (
    <View style={{ flex: 1 }}>
      <CameraView
        ref={cameraRef}
        style={{ flex: 1 }}
        facing={facing}
        zoom={zoom}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={onBarcodeScanned} // ALWAYS attached
      />

      <View style={styles.controls}>
        <TouchableOpacity
          onPress={() =>
            setFacing((c) => (c === 'back' ? 'front' : 'back'))
          }
        >
          <Text style={styles.text}>Flip</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={takePicture}>
          <Text style={styles.text}>Snap</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setScanEnabled(true)}>
          <Text style={styles.text}>
            {scanEnabled ? 'Scanning...' : 'Scan QR'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setZoom(Math.min(zoom + 0.1, 1))}>
          <Text style={styles.text}>Zoom +</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setZoom(Math.max(zoom - 0.1, 0))}>
          <Text style={styles.text}>Zoom -</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ---------- Styles ----------
const styles = StyleSheet.create({
  controls: {
    position: 'absolute',
    bottom: 30,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  text: {
    color: 'white',
    fontSize: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btn: {
    color: 'blue',
    marginTop: 10,
    fontSize: 16,
  },
});
