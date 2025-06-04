import { JournalEntryWithTags } from 'db/api';
import { View, Text } from 'react-native';
import RoseFilled from 'assets/rose-filled.svg';
import BudFilled from 'assets/bud-filled.svg';
import ThornFilled from 'assets/thorn-filled.svg';
import RoseOutline from 'assets/rose-outline.svg';
import BudOutline from 'assets/bud-outline.svg';
import ThornOutline from 'assets/thorn-outline.svg';

type Props = {
  entry: JournalEntryWithTags;
};

export default function CalendarJournalEntryCard({ entry }: Props) {
  console.log(entry.entry.rose);
  return (
    <View className="rounded-lg border-2 border-outline bg-white p-4 font-fredoka">
      <View className="flex-row">
        <View>
          {/* Header: title, date */}
          <View className="mb-4 w-full flex-row  items-start justify-between gap-2 border-b border-outline pb-4">
            <Text
              className="flex-1 font-fredoka font-medium text-textDark"
              numberOfLines={1}
              ellipsizeMode="tail">
              {entry.entry.title}
            </Text>
            <Text className="font-fredoka text-textDark">
              {new Date(entry.entry.date).toLocaleDateString('en-US')}
            </Text>
          </View>

          {/* Body */}
          <View className="flex-row gap-4">
            {/* LHS: Tags, spans all 3 rows */}
            <View className="items-start justify-start" style={{ flex: 3, height: '100%' }}>
              <View className="flex-row flex-wrap gap-2">
                {entry.tags.map((tag) => (
                  <View
                    key={tag.name}
                    className="mb-2 rounded-full px-2 py-1"
                    style={{ backgroundColor: tag.bgcolor ?? '#ccc' }}>
                    <Text className="p-2 font-fredoka text-textLight">{tag.name}</Text>
                  </View>
                ))}
              </View>
              <View>
                <Text className="font-fredoka text-textDark" numberOfLines={4}>
                  {[entry.entry.rose, entry.entry.bud, entry.entry.thorn]
                    .filter(Boolean)
                    .join('\n')}
                </Text>
              </View>
            </View>
            {/* RHS: 3 stacked items */}
            <View className="flex-col items-center justify-between gap-1">
              <RoundedIcon icon="rose" filled={entry.entry.rose !== null} />
              <RoundedIcon icon="bud" filled={entry.entry.bud !== null} />
              <RoundedIcon icon="thorn" filled={entry.entry.thorn !== null} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const RoundedIcon = ({ icon, filled }: { icon: string; filled: boolean }) => {
  const bg = filled ? 'bg-primary' : 'bg-background';
  return (
    <View className={`rounded-full border-2 border-outline ${bg}`}>
      {icon === 'rose' &&
        (filled ? <RoseFilled width={32} height={32} /> : <RoseOutline width={32} height={32} />)}
      {icon === 'bud' &&
        (filled ? <BudFilled width={32} height={32} /> : <BudOutline width={32} height={32} />)}
      {icon === 'thorn' &&
        (filled ? <ThornFilled width={32} height={32} /> : <ThornOutline width={32} height={32} />)}
    </View>
  );
};
