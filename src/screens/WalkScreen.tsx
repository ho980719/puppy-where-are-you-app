import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaWrapper } from '../components/common/SafeAreaWrapper';
import { Header } from '../components/common/Header';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useLocation } from '../hooks/useLocation';
import { useWalk } from '../hooks/useWalk';
import { theme } from '../utils/theme';
import { WalkMap } from '../map/WalkMap';

export const WalkScreen: React.FC = () => {
  const { location, errorMsg, isTracking, startTracking, stopTracking } = useLocation();
  const { 
    currentSession, 
    walkStats, 
    isLoading, 
    error, 
    isWalking,
    startWalk, 
    endWalk, 
    formatDistance, 
    formatDuration, 
    formatSpeed 
  } = useWalk();

  const [elapsedTime, setElapsedTime] = useState(0);
  const [showMap, setShowMap] = useState(true);

  // 실시간 시간 업데이트
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isWalking && currentSession) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - currentSession.startTime) / 1000));
      }, 1000);
    } else {
      setElapsedTime(0);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isWalking, currentSession]);

  const handleStartWalk = async () => {
    try {
      // 위치 추적 시작
      await startTracking();
      // 산책 세션 시작
      await startWalk();
    } catch (error) {
      Alert.alert('오류', '산책을 시작할 수 없습니다. 위치 권한을 확인해주세요.');
    }
  };

  const handleStopWalk = async () => {
    try {
      // 위치 추적 중지
      await stopTracking();
      // 산책 세션 종료
      const session = await endWalk();
      
      if (session) {
        Alert.alert(
          '산책 완료!',
          `거리: ${formatDistance(session.distance)}\n시간: ${formatDuration(session.duration)}\n칼로리: ${session.calories}kcal\n평균 속도: ${formatSpeed(session.averageSpeed)}`,
          [{ text: '확인' }]
        );
      }
    } catch (error) {
      Alert.alert('오류', '산책을 종료할 수 없습니다.');
    }
  };

  // 현재 위치 좌표
  const currentLocation = location ? {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  } : undefined;

  // 산책 경로
  const walkPath = currentSession?.points || [];

  return (
    <SafeAreaWrapper>
      <Header title="산책" />
      <View style={styles.container}>
        {/* 지도 영역 */}
        {showMap && (
          <View style={styles.mapContainer}>
            <WalkMap
              currentLocation={currentLocation}
              walkPath={walkPath}
              showPath={isWalking}
              showMarkers={true}
              style={styles.map}
            />
          </View>
        )}

        {/* GPS 상태 */}
        <Card style={styles.statusCard}>
          <Text style={styles.statusTitle}>GPS 상태</Text>
          <Text style={[styles.statusText, { color: isTracking ? theme.colors.primary : theme.colors.mutedForeground }]}>
            {isTracking ? '📍 추적 중' : '📍 대기 중'}
          </Text>
          {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
          {error && <Text style={styles.errorText}>{error}</Text>}
        </Card>

        {/* 현재 위치 */}
        {location && (
          <Card style={styles.locationCard}>
            <Text style={styles.locationTitle}>현재 위치</Text>
            <Text style={styles.locationText}>
              위도: {location.coords.latitude.toFixed(6)}
            </Text>
            <Text style={styles.locationText}>
              경도: {location.coords.longitude.toFixed(6)}
            </Text>
            <Text style={styles.locationText}>
              정확도: ±{Math.round(location.coords.accuracy)}m
            </Text>
          </Card>
        )}

        {/* 산책 통계 */}
        <Card style={styles.statsCard}>
          <Text style={styles.statsTitle}>산책 통계</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {currentSession ? formatDistance(currentSession.distance) : '0m'}
              </Text>
              <Text style={styles.statLabel}>거리</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {isWalking ? formatDuration(elapsedTime) : '0:00'}
              </Text>
              <Text style={styles.statLabel}>시간</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {currentSession ? currentSession.calories : 0}
              </Text>
              <Text style={styles.statLabel}>칼로리</Text>
            </View>
          </View>
          
          {/* 추가 통계 */}
          {currentSession && currentSession.points.length > 1 && (
            <View style={styles.additionalStats}>
              <View style={styles.additionalStatItem}>
                <Text style={styles.additionalStatLabel}>평균 속도</Text>
                <Text style={styles.additionalStatValue}>
                  {formatSpeed(currentSession.averageSpeed)}
                </Text>
              </View>
              <View style={styles.additionalStatItem}>
                <Text style={styles.additionalStatLabel}>최고 속도</Text>
                <Text style={styles.additionalStatValue}>
                  {formatSpeed(currentSession.maxSpeed)}
                </Text>
              </View>
              <View style={styles.additionalStatItem}>
                <Text style={styles.additionalStatLabel}>포인트 수</Text>
                <Text style={styles.additionalStatValue}>
                  {currentSession.points.length}
                </Text>
              </View>
            </View>
          )}
        </Card>

        {/* 전체 통계 */}
        {walkStats && (
          <Card style={styles.overallStatsCard}>
            <Text style={styles.statsTitle}>전체 통계</Text>
            <View style={styles.overallStatsGrid}>
              <View style={styles.overallStatItem}>
                <Text style={styles.overallStatValue}>{walkStats.totalWalks}</Text>
                <Text style={styles.overallStatLabel}>총 산책</Text>
              </View>
              <View style={styles.overallStatItem}>
                <Text style={styles.overallStatValue}>{formatDistance(walkStats.totalDistance)}</Text>
                <Text style={styles.overallStatLabel}>총 거리</Text>
              </View>
              <View style={styles.overallStatItem}>
                <Text style={styles.overallStatValue}>{walkStats.totalCalories}</Text>
                <Text style={styles.overallStatLabel}>총 칼로리</Text>
              </View>
            </View>
          </Card>
        )}

        {/* 컨트롤 버튼 */}
        <View style={styles.controls}>
          {!isWalking ? (
            <Button 
              onPress={handleStartWalk}
              style={styles.startButton}
              disabled={isLoading}
            >
              {isLoading ? '시작 중...' : '🚶 산책 시작'}
            </Button>
          ) : (
            <Button 
              onPress={handleStopWalk}
              variant="destructive"
              style={styles.stopButton}
              disabled={isLoading}
            >
              {isLoading ? '종료 중...' : '⏹️ 산책 종료'}
            </Button>
          )}
        </View>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  mapContainer: {
    height: 300,
    margin: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  statusCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.foreground,
    marginBottom: theme.spacing.sm,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.destructive,
    marginTop: theme.spacing.xs,
  },
  locationCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.foreground,
    marginBottom: theme.spacing.sm,
  },
  locationText: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
    marginBottom: theme.spacing.xs,
  },
  statsCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.foreground,
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  additionalStats: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.md,
  },
  additionalStatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  additionalStatLabel: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
  },
  additionalStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  overallStatsCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    padding: theme.spacing.md,
  },
  overallStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overallStatItem: {
    alignItems: 'center',
  },
  overallStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.secondaryForeground,
    marginBottom: theme.spacing.xs,
  },
  overallStatLabel: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  controls: {
    marginHorizontal: theme.spacing.md,
    marginTop: 'auto',
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  startButton: {
    backgroundColor: theme.colors.primary,
  },
  stopButton: {
    backgroundColor: theme.colors.destructive,
  },
});

