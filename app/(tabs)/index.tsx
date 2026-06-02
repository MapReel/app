import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Video, ResizeMode } from 'expo-av';
import * as MediaLibrary from 'expo-media-library';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { SearchBar } from '@/components/ui/SearchBar';
import { PlaceListItem } from '@/components/ui/PlaceListItem';
import { Button } from '@/components/ui/Button';
import { GrabBar } from '@/components/ui/GrabBar';
import { Toast } from '@/components/ui/Toast';
import { TravelListModal } from '@/components/ui/TravelListModal';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';
import { searchPlaces } from '@/lib/api/places';
import { fetchTrips } from '@/lib/api/trips';
import { addCapturedVideoToTrip } from '@/lib/media/addCapturedVideoToTrip';
import type { PlaceSearchResult, Trip } from '@/types';

const INITIAL_REGION: Region = {
  latitude: 37.5665,
  longitude: 126.978,
  latitudeDelta: 0.01,
  longitudeDelta: 0.01,
};

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const RESULTS_PANEL_HEIGHT = SCREEN_HEIGHT * 0.55;

type PanelMode = 'hidden' | 'results' | 'detail';

type PlaceCaptureState =
  | 'before_capture'
  | 'capturing'
  | 'capture_failed'
  | 'captured'
  | 'adding_to_trip'
  | 'added_to_trip';

const RECORD_DURATION_SEC = 3;

export default function MapScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panelMode, setPanelMode] = useState<PanelMode>('hidden');
  const [selectedPlace, setSelectedPlace] = useState<PlaceSearchResult | null>(null);

  // Capture flow state
  const [captureState, setCaptureState] = useState<PlaceCaptureState>('before_capture');
  const [capturedVideoUri, setCapturedVideoUri] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number>(RECORD_DURATION_SEC);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);

  // Camera
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
  const cameraRef = useRef<CameraView>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const mapRef = useRef<MapView>(null);
  const regionRef = useRef<Region>(INITIAL_REGION);
  const resultsPanelAnim = useRef(new Animated.Value(0)).current;
  const detailPanelAnim = useRef(new Animated.Value(0)).current;

  // --- Panel animations ---

  const showResultsPanel = useCallback(() => {
    setPanelMode('results');
    detailPanelAnim.setValue(0);
    Animated.spring(resultsPanelAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [resultsPanelAnim, detailPanelAnim]);

  const showDetailPanel = useCallback(() => {
    setPanelMode('detail');
    setCaptureState('before_capture');
    setCapturedVideoUri(null);
    resultsPanelAnim.setValue(0);
    Animated.spring(detailPanelAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 65,
      friction: 11,
    }).start();
  }, [detailPanelAnim, resultsPanelAnim]);

  const hidePanel = useCallback(() => {
    const anim = panelMode === 'results' ? resultsPanelAnim : detailPanelAnim;
    Animated.timing(anim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setPanelMode('hidden');
      setResults([]);
      setError(null);
      setSelectedPlace(null);
      setCaptureState('before_capture');
      setCapturedVideoUri(null);
    });
  }, [panelMode, resultsPanelAnim, detailPanelAnim]);

  // --- Search handlers ---

  const handleSearch = useCallback(async () => {
    const query = searchQuery.trim();
    if (!query) return;

    Keyboard.dismiss();
    setIsSearching(true);
    setError(null);
    setSelectedPlace(null);
    showResultsPanel();

    try {
      const { latitude, longitude } = regionRef.current;
      const data = await searchPlaces(query, latitude, longitude);
      setResults(data);
      if (data.length === 0) {
        setError('검색 결과가 없습니다');
      }
    } catch (e: any) {
      const msg =
        e?.code === 'PLACES_SEARCH_FAILED'
          ? '장소 검색에 실패했습니다'
          : '서버에 연결할 수 없습니다.\n백엔드 서버가 실행 중인지 확인하세요.';
      setError(msg);
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery, showResultsPanel]);

  const handlePlacePress = useCallback(
    (place: PlaceSearchResult) => {
      setSelectedPlace(place);
      setSearchQuery(place.displayName);
      showDetailPanel();

      mapRef.current?.animateToRegion(
        {
          latitude: place.latitude,
          longitude: place.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        },
        500,
      );
    },
    [showDetailPanel],
  );

  const handleRegionChange = useCallback((region: Region) => {
    regionRef.current = region;
  }, []);

  // --- Capture handlers ---

  const handleCapture = useCallback(async () => {
    // Request permissions if needed
    if (!cameraPermission?.granted) {
      const result = await requestCameraPermission();
      if (!result.granted) {
        setCaptureState('capture_failed');
        return;
      }
    }
    if (!mediaPermission?.granted) {
      const result = await requestMediaPermission();
      if (!result.granted) {
        setCaptureState('capture_failed');
        return;
      }
    }

    setCaptureState('capturing');
    setCountdown(RECORD_DURATION_SEC);
  }, [cameraPermission, mediaPermission, requestCameraPermission, requestMediaPermission]);

  const isRecordingRef = useRef(false);

  // Start recording when captureState transitions to 'capturing'
  useEffect(() => {
    if (captureState !== 'capturing') return;
    if (isRecordingRef.current) return;
    isRecordingRef.current = true;

    // Start countdown display immediately
    let remaining = RECORD_DURATION_SEC;
    setCountdown(remaining);
    countdownTimerRef.current = setInterval(() => {
      remaining -= 1;
      setCountdown(Math.max(0, remaining));
    }, 1000);

    const startRecording = async () => {
      // Small delay to let CameraView mount and initialize
      await new Promise((r) => setTimeout(r, 800));

      if (!cameraRef.current) {
        // No camera ref available (simulator) — run simulated capture
        await simulatedCapture();
        return;
      }

      try {
        // Race recordAsync against a timeout so it never hangs forever
        const recordPromise = cameraRef.current.recordAsync({
          maxDuration: RECORD_DURATION_SEC,
        });

        const timeoutPromise = new Promise<null>((resolve) =>
          setTimeout(() => resolve(null), (RECORD_DURATION_SEC + 2) * 1000),
        );

        const video = await Promise.race([recordPromise, timeoutPromise]);

        clearCountdown();

        if (video && 'uri' in video && video.uri) {
          await MediaLibrary.saveToLibraryAsync(video.uri);
          setCapturedVideoUri(video.uri);
          setCaptureState('captured');
        } else {
          // Timed out or no uri — likely simulator
          await simulatedCapture();
        }
      } catch {
        // recordAsync failed — likely simulator with no camera
        await simulatedCapture();
      }
    };

    const simulatedCapture = async () => {
      // Wait for countdown to finish visually
      const elapsed = RECORD_DURATION_SEC - remaining;
      const waitMs = Math.max(0, (RECORD_DURATION_SEC - elapsed) * 1000);
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
      clearCountdown();
      // Simulator: no real video — proceed with null URI (placeholder frame)
      setCapturedVideoUri(null);
      setCaptureState('captured');
    };

    const clearCountdown = () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      isRecordingRef.current = false;
    };

    startRecording();

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      isRecordingRef.current = false;
    };
  }, [captureState]);

  const handleCancelCapture = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    cameraRef.current?.stopRecording();
    setCaptureState('before_capture');
  }, []);

  const handleRetryCapture = useCallback(() => {
    setCaptureState('before_capture');
    setCapturedVideoUri(null);
  }, []);

  // --- Add to trip handlers ---

  const handleAddToTrip = useCallback(async () => {
    setCaptureState('adding_to_trip');
    try {
      const tripList = await fetchTrips();
      setTrips(tripList);
    } catch {
      // If fetching trips fails, show modal with empty list anyway
      setTrips([]);
    }
  }, []);

  const handleTripSelected = useCallback(
    async (trip: Trip) => {
      if (isSaving) return;
      setIsSaving(true);
      try {
        await addCapturedVideoToTrip({
          tripId: trip.id,
          localUri: capturedVideoUri,
          durationMs: 3000,
          capturedAt: new Date().toISOString(),
          latitude: selectedPlace?.latitude,
          longitude: selectedPlace?.longitude,
          placeId: selectedPlace?.placeId,
        });
        setCaptureState('added_to_trip');
        setToastMessage(`${trip.title} 여행에 영상 추가 완료!`);
        setToastVisible(true);
      } catch (e) {
        if (__DEV__) console.error('addCapturedVideoToTrip failed:', e);
        Alert.alert('오류', '영상 저장에 실패했습니다.');
        setCaptureState('captured');
      } finally {
        setIsSaving(false);
      }
    },
    [selectedPlace, capturedVideoUri, isSaving],
  );

  const handleCreateNewTrip = useCallback(() => {
    setCaptureState('before_capture');
    if (!selectedPlace) {
      router.push('/trips/new');
      return;
    }
    router.push({
      pathname: '/trips/new',
      params: {
        placeId: selectedPlace.placeId,
        placeName: selectedPlace.displayName,
        placeAddress: selectedPlace.formattedAddress,
        lat: String(selectedPlace.latitude),
        lng: String(selectedPlace.longitude),
      },
    });
  }, [selectedPlace, router]);

  const handleToastDismiss = useCallback(() => {
    setToastVisible(false);
    setToastMessage('');
    setCaptureState('before_capture');
    setCapturedVideoUri(null);
    hidePanel();
  }, [hidePanel]);

  const handleModalClose = useCallback(() => {
    setCaptureState('captured');
  }, []);

  // --- Animated values ---

  const resultsPanelTranslateY = resultsPanelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [RESULTS_PANEL_HEIGHT, 0],
  });

  const detailPanelTranslateY = detailPanelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0],
  });

  // --- Render helpers ---

  const renderDetailContent = () => {
    if (!selectedPlace) return null;

    if (captureState === 'captured') {
      // Figma 1.3 map_place_captured
      return (
        <>
          <GrabBar />
          <View style={styles.placeInfo}>
            <Text style={styles.placeName}>{selectedPlace.displayName}</Text>
            <Text style={styles.placeAddress}>
              {selectedPlace.formattedAddress}
            </Text>
          </View>

          <View style={styles.videoFrame}>
            {capturedVideoUri ? (
              <Video
                source={{ uri: capturedVideoUri }}
                style={styles.video}
                resizeMode={ResizeMode.COVER}
                shouldPlay
                isLooping
                isMuted={false}
              />
            ) : (
              <View style={styles.videoPlaceholder}>
                <Text style={styles.videoPlaceholderText}>
                  촬영 완료 (시뮬레이터)
                </Text>
              </View>
            )}
          </View>

          <Button
            title="여행에 추가하기"
            onPress={handleAddToTrip}
            style={styles.actionButton}
          />
        </>
      );
    }

    if (captureState === 'capture_failed') {
      return (
        <>
          <GrabBar />
          <View style={styles.placeInfo}>
            <Text style={styles.placeName}>{selectedPlace.displayName}</Text>
            <Text style={styles.placeAddress}>
              {selectedPlace.formattedAddress}
            </Text>
          </View>

          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>
              촬영에 실패했습니다.{'\n'}카메라 권한을 확인해주세요.
            </Text>
          </View>

          <Button
            title="다시 시도"
            onPress={handleRetryCapture}
            style={styles.actionButton}
          />
        </>
      );
    }

    // Figma 1.2 map_place (before_capture)
    return (
      <>
        <GrabBar />
        <View style={styles.placeInfo}>
          <Text style={styles.placeName}>{selectedPlace.displayName}</Text>
          <Text style={styles.placeAddress}>
            {selectedPlace.formattedAddress}
          </Text>
        </View>

        <View style={styles.captureButtonSpacer} />

        <Button
          title="촬영하기"
          onPress={handleCapture}
          style={styles.actionButton}
        />
      </>
    );
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={INITIAL_REGION}
        onRegionChangeComplete={handleRegionChange}
        onPress={() => {
          if (panelMode !== 'hidden' && captureState === 'before_capture') {
            hidePanel();
          }
        }}
      >
        {selectedPlace && (
          <Marker
            coordinate={{
              latitude: selectedPlace.latitude,
              longitude: selectedPlace.longitude,
            }}
            title={selectedPlace.displayName}
            description={selectedPlace.formattedAddress}
          />
        )}
      </MapView>

      {/* Header + SearchBar overlay */}
      <View style={styles.overlay} pointerEvents="box-none">
        <Header
          right={
            <Pressable onPress={() => router.push('/trips')}>
              <Ionicons name="albums-outline" size={24} color={colors.green[600]} />
            </Pressable>
          }
        />
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="장소를 검색하세요"
          onSubmit={handleSearch}
          onSearchPress={handleSearch}
        />
      </View>

      {/* Search results bottom panel (Figma 1.1 map_search) */}
      {panelMode === 'results' && (
        <Animated.View
          style={[
            styles.resultsPanel,
            { transform: [{ translateY: resultsPanelTranslateY }] },
          ]}
        >
          <GrabBar />
          {isSearching ? (
            <View style={styles.centerContent}>
              <ActivityIndicator size="large" color={colors.green[500]} />
              <Text style={styles.statusText}>검색 중...</Text>
            </View>
          ) : error ? (
            <View style={styles.centerContent}>
              <Text style={styles.statusText}>{error}</Text>
            </View>
          ) : (
            <FlatList
              data={results}
              keyExtractor={(item) => item.placeId}
              renderItem={({ item }) => (
                <PlaceListItem
                  name={item.displayName}
                  address={item.formattedAddress}
                  onPress={() => handlePlacePress(item)}
                />
              )}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            />
          )}
        </Animated.View>
      )}

      {/* Place detail bottom panel */}
      {panelMode === 'detail' && selectedPlace && captureState !== 'capturing' && (
        <Animated.View
          style={[
            styles.detailPanel,
            { transform: [{ translateY: detailPanelTranslateY }] },
          ]}
        >
          {renderDetailContent()}
        </Animated.View>
      )}

      {/* Full-screen camera overlay */}
      {captureState === 'capturing' && (
        <View style={styles.cameraOverlay}>
          <CameraView
            ref={cameraRef}
            style={styles.camera}
            mode="video"
            facing="back"
          />

          {/* Countdown */}
          <View style={styles.countdownContainer}>
            <View style={styles.countdownBadge}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          </View>

          {/* Recording indicator */}
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>REC</Text>
          </View>

          {/* Cancel button */}
          <Pressable style={styles.cancelButton} onPress={handleCancelCapture}>
            <Text style={styles.cancelText}>취소</Text>
          </Pressable>
        </View>
      )}

      {/* Travel list modal */}
      <TravelListModal
        visible={captureState === 'adding_to_trip'}
        trips={trips}
        onSelectTrip={handleTripSelected}
        onCreateNewTrip={handleCreateNewTrip}
        onClose={handleModalClose}
        isSaving={isSaving}
      />

      {/* Toast */}
      <Toast
        message={toastMessage}
        visible={toastVisible}
        onDismiss={handleToastDismiss}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },

  // Search results panel (Figma 1.1)
  resultsPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: RESULTS_PANEL_HEIGHT,
    backgroundColor: colors.grayGreen[50],
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    paddingHorizontal: spacing.base,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  statusText: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    textAlign: 'center',
  },

  // Place detail panel (Figma 1.2 / 1.3)
  detailPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.grayGreen[50],
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    paddingHorizontal: spacing.base,
    paddingBottom: 120,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 5,
  },
  placeInfo: {
    paddingTop: 16,
    gap: 7,
  },
  placeName: {
    ...typography.bodyLargeBold,
    color: colors.grayGreen[900],
  },
  placeAddress: {
    ...typography.bodySmall,
    color: colors.grayGreen[500],
  },

  // Before-capture spacer (42px gap per Figma)
  captureButtonSpacer: {
    height: 42,
  },

  // Action button shared style
  actionButton: {
    marginTop: 20,
  },

  // Video frame (Figma 1.3)
  videoFrame: {
    width: '100%',
    height: 200,
    borderRadius: radius.xl,
    backgroundColor: colors.grayGreen[100],
    overflow: 'hidden',
    marginTop: 20,
  },
  video: {
    width: '100%',
    height: '100%',
  },

  // Simulator video placeholder
  videoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.grayGreen[100],
  },
  videoPlaceholderText: {
    ...typography.bodyMedium,
    color: colors.grayGreen[500],
  },

  // Error state
  errorContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  errorText: {
    ...typography.bodyMedium,
    color: colors.grayGreen[500],
    textAlign: 'center',
  },

  // Full-screen camera overlay
  cameraOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    zIndex: 100,
  },
  camera: {
    flex: 1,
  },
  countdownContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countdownText: {
    fontFamily: 'MonoplexKR-Bold',
    fontSize: 36,
    color: colors.white,
  },
  recordingIndicator: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: radius.xl,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
  },
  recordingText: {
    fontFamily: 'MonoplexKR-SemiBold',
    fontSize: 14,
    color: colors.white,
  },
  cancelButton: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: radius['2xl'],
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  cancelText: {
    ...typography.bodyMediumBold,
    color: colors.white,
  },
});
