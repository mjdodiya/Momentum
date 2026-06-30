import { StyleSheet, Text, View } from 'react-native';

export interface TimelineItemProps {
  time: string;
  title?: string;
  priority?: 'LOW PRIORITY' | 'HIGH PRIORITY' | 'CRITICAL';
  isHighlighted?: boolean;
  isLast?: boolean;
}

export default function TimelineItem({
  time,
  title,
  priority,
  isHighlighted = false,
  isLast = false,
}: TimelineItemProps) {
  const isHigh = priority === 'HIGH PRIORITY';
  const isCritical = priority === 'CRITICAL';
  const hasEvent = !!title;

  return (
    <View style={[styles.timelineRow, !hasEvent && styles.emptyRow]}>
      {/* Left Column: Timestamp */}
      <View style={styles.timeContainer}>
        <Text
          style={[
            styles.timeText,
            isHigh && styles.timeTextHigh,
            isCritical && styles.timeTextCritical,
            !hasEvent && styles.timeTextEmpty,
          ]}>
          {time}
        </Text>
      </View>

      {/* Middle Column: Continuous Line Track & Node Dot */}
      <View style={styles.trackContainer}>
        {!isLast && (
          <View
            style={[styles.verticalLine, !hasEvent && styles.verticalLineEmpty]}
          />
        )}
        <View
          style={[
            styles.dot,
            isHigh && styles.dotHigh,
            isCritical && styles.dotCritical,
            !hasEvent && styles.dotEmpty,
          ]}
        />
      </View>

      {/* Right Column: Information Card or Empty Slot */}
      {hasEvent ? (
        <View
          style={[
            styles.card,
            isHighlighted && styles.cardHighlighted,
            isCritical && styles.cardCriticalBg,
          ]}>
          <Text
            style={[styles.cardTitle, isCritical && styles.cardTitleCritical]}>
            {title}
          </Text>

          <View
            style={[
              styles.badge,
              isHigh && styles.badgeHigh,
              isCritical && styles.badgeCritical,
            ]}>
            <Text
              style={[
                styles.badgeText,
                isHigh && styles.badgeTextHigh,
                isCritical && styles.badgeTextCritical,
              ]}>
              {priority}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.emptySlotContainer}>
          <View style={styles.emptySlotLine} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  timelineRow: {
    flexDirection: 'row',
    minHeight: 95,
  },
  emptyRow: {
    minHeight: 60, // Shorter height for empty hours to optimize scrolling
  },
  timeContainer: {
    width: 75,
    paddingTop: 4,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A0AEC0',
  },
  timeTextHigh: {
    color: '#EF4444',
    fontWeight: '700',
  },
  timeTextCritical: {
    color: '#DC2626',
    fontWeight: '800',
  },
  timeTextEmpty: {
    color: '#CBD5E0',
    fontSize: 12,
  },
  trackContainer: {
    width: 24,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  verticalLine: {
    position: 'absolute',
    top: 12,
    bottom: -14,
    width: 2,
    backgroundColor: '#EDF2F7',
  },
  verticalLineEmpty: {
    backgroundColor: '#F2F4F8',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#CBD5E0',
    marginTop: 8,
    zIndex: 1,
  },
  dotHigh: {
    backgroundColor: '#EF4444',
    transform: [{ scale: 1.2 }],
  },
  dotCritical: {
    backgroundColor: '#DC2626',
    transform: [{ scale: 1.3 }],
  },
  dotEmpty: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    marginTop: 10,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHighlighted: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FEE2E2',
  },
  cardCriticalBg: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FCA5A5',
    borderWidth: 1.5,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 8,
    lineHeight: 20,
  },
  cardTitleCritical: {
    color: '#991B1B',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EDF2F7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeHigh: {
    backgroundColor: '#FEE2E2',
  },
  badgeCritical: {
    backgroundColor: '#DC2626',
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#718096',
    letterSpacing: 0.3,
  },
  badgeTextHigh: {
    color: '#EF4444',
  },
  badgeTextCritical: {
    color: '#FFFFFF',
  },
  emptySlotContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingRight: 10,
  },
  emptySlotLine: {
    height: 1,
    backgroundColor: '#F1F5F9',
    width: '100%',
  },
});
