import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { SafeAreaWrapper } from '../components/common/SafeAreaWrapper';
import { Header } from '../components/common/Header';
import { theme } from '../utils/theme';

export const HomeScreen: React.FC = () => {
  const recentWalks = [
    { id: 1, duration: "45분", distance: "2.3km", date: "오늘", calories: 120 },
    { id: 2, duration: "30분", distance: "1.8km", date: "어제", calories: 95 },
    { id: 3, duration: "60분", distance: "3.1km", date: "2일 전", calories: 150 },
  ];

  const nearbyPlaces = [
    {
      id: 1,
      name: "카페 도그런",
      type: "카페",
      rating: 4.8,
      distance: "0.3km",
      tags: ["반려동물 동반", "야외 테라스", "강아지 메뉴"],
    },
    {
      id: 2,
      name: "펫파크 레스토랑",
      type: "레스토랑",
      rating: 4.6,
      distance: "0.7km",
      tags: ["대형견 환영", "놀이터", "주차 가능"],
    },
    {
      id: 3,
      name: "한강공원 피크닉존",
      type: "공원",
      rating: 4.9,
      distance: "1.2km",
      tags: ["넓은 공간", "물놀이", "산책로"],
    },
  ];

  return (
    <SafeAreaWrapper>
      <Header 
        subtitle="안녕하세요, 김준호님!"
        avatarSrc="/korean-person-with-dog.png"
      />
      
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>빠른 시작</Text>
          <View style={styles.quickActions}>
            <Card style={styles.actionCard}>
              <View style={styles.actionContent}>
                <View style={styles.actionIcon}>
                  <Text style={styles.iconText}>🚶</Text>
                </View>
                <View>
                  <Text style={styles.actionTitle}>산책 시작</Text>
                  <Text style={styles.actionSubtitle}>경로를 기록해보세요</Text>
                </View>
              </View>
            </Card>

            <Card style={styles.actionCard}>
              <View style={styles.actionContent}>
                <View style={styles.actionIcon}>
                  <Text style={styles.iconText}>🔍</Text>
                </View>
                <View>
                  <Text style={styles.actionTitle}>장소 찾기</Text>
                  <Text style={styles.actionSubtitle}>반려동물 동반 가능한 곳</Text>
                </View>
              </View>
            </Card>
          </View>
        </View>

        {/* Recent Walks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>최근 산책</Text>
          {recentWalks.map((walk) => (
            <Card key={walk.id} style={styles.walkCard}>
              <View style={styles.walkInfo}>
                <View>
                  <Text style={styles.walkDate}>{walk.date}</Text>
                  <Text style={styles.walkStats}>
                    {walk.duration} • {walk.distance} • {walk.calories}칼로리
                  </Text>
                </View>
                <Button variant="outline" size="sm">
                  다시 보기
                </Button>
              </View>
            </Card>
          ))}
        </View>

        {/* Nearby Places */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>주변 장소</Text>
          {nearbyPlaces.map((place) => (
            <Card key={place.id} style={styles.placeCard}>
              <View style={styles.placeHeader}>
                <View>
                  <Text style={styles.placeName}>{place.name}</Text>
                  <Text style={styles.placeType}>{place.type}</Text>
                </View>
                <View style={styles.placeRating}>
                  <Text style={styles.ratingText}>⭐ {place.rating}</Text>
                  <Text style={styles.distanceText}>{place.distance}</Text>
                </View>
              </View>
              <View style={styles.tags}>
                {place.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" style={styles.tag}>
                    {tag}
                  </Badge>
                ))}
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  section: {
    padding: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: theme.spacing.md,
    color: theme.colors.foreground,
  },
  quickActions: {
    gap: theme.spacing.md,
  },
  actionCard: {
    padding: theme.spacing.md,
  },
  actionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  actionSubtitle: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
  },
  walkCard: {
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  walkInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walkDate: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  walkStats: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
  },
  placeCard: {
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  placeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  placeName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  placeType: {
    fontSize: 14,
    color: theme.colors.mutedForeground,
  },
  placeRating: {
    alignItems: 'flex-end',
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.foreground,
  },
  distanceText: {
    fontSize: 12,
    color: theme.colors.mutedForeground,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  tag: {
    marginRight: theme.spacing.xs,
  },
});
