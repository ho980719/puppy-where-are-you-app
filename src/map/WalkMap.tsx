import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { WalkPoint } from '../services/walkService';
import { theme } from '../utils/theme';

interface WalkMapProps {
  currentLocation?: {
    latitude: number;
    longitude: number;
  };
  walkPath: WalkPoint[];
  showPath?: boolean;
  showMarkers?: boolean;
  style?: any;
}

const { width, height } = Dimensions.get('window');

export const WalkMap: React.FC<WalkMapProps> = ({
  currentLocation,
  walkPath,
  showPath = true,
  showMarkers = true,
  style,
}) => {
  const mapRef = useRef<MapView>(null);

  // 경로 좌표 변환
  const pathCoordinates = walkPath.map(point => ({
    latitude: point.latitude,
    longitude: point.longitude,
  }));

  // 시작점과 끝점
  const startPoint = walkPath[0];
  const endPoint = walkPath[walkPath.length - 1];

  // 지도 영역 계산
  useEffect(() => {
    if (mapRef.current && pathCoordinates.length > 0) {
      const coordinates = [...pathCoordinates];
      
      if (currentLocation) {
        coordinates.push(currentLocation);
      }

      mapRef.current.fitToCoordinates(coordinates, {
        edgePadding: {
          top: 50,
          right: 50,
          bottom: 50,
          left: 50,
        },
        animated: true,
      });
    }
  }, [pathCoordinates, currentLocation]);

  return (
    <View style={[styles.container, style]}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: currentLocation?.latitude || 37.5665,
          longitude: currentLocation?.longitude || 126.9780,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsMyLocationButton={true}
        showsCompass={true}
        showsScale={true}
        mapType="standard"
      >
        {/* 현재 위치 마커 */}
        {currentLocation && (
          <Marker
            coordinate={currentLocation}
            title="현재 위치"
            description="여기에 있습니다"
            pinColor={theme.colors.primary}
          />
        )}

        {/* 시작점 마커 */}
        {showMarkers && startPoint && (
          <Marker
            coordinate={{
              latitude: startPoint.latitude,
              longitude: startPoint.longitude,
            }}
            title="시작점"
            description="산책 시작 위치"
            pinColor={theme.colors.primary}
          />
        )}

        {/* 끝점 마커 */}
        {showMarkers && endPoint && walkPath.length > 1 && (
          <Marker
            coordinate={{
              latitude: endPoint.latitude,
              longitude: endPoint.longitude,
            }}
            title="현재 위치"
            description="산책 중인 위치"
            pinColor={theme.colors.destructive}
          />
        )}

        {/* 산책 경로 */}
        {showPath && pathCoordinates.length > 1 && (
          <Polyline
            coordinates={pathCoordinates}
            strokeColor={theme.colors.primary}
            strokeWidth={4}
            lineDashPattern={[1]}
          />
        )}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
  },
});
