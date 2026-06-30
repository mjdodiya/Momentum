import { View } from 'react-native';

import TimelineItem, { TimelineItemProps } from './timeLineItem';

interface TimelineProps {
  events: TimelineItemProps[];
}

export default function Timeline({ events }: TimelineProps) {
  return (
    <View>
      {events.map((item, index) => (
        <TimelineItem
          key={`${item.time}-${index}`}
          {...item}
          isLast={index === events.length - 1}
        />
      ))}
    </View>
  );
}
