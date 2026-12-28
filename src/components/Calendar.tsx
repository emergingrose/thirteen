import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

type Props = { value: Date; min: Date; onChange: (date: Date) => void };

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Calendar({ value, min, onChange }: Props) {
  const [month, setMonth] = useState(() => new Date(value.getFullYear(), value.getMonth(), 1));
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const dayCount = new Date(year, monthIndex + 1, 0).getDate();

  return (
    <View>
      <View className="flex-row items-center justify-between">
        <MonthButton
          label="Previous month"
          glyph="‹"
          disabled={month <= min}
          onPress={() => setMonth(new Date(year, monthIndex - 1, 1))}
        />
        <Text className="font-display text-2xl text-night">
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
        <MonthButton
          label="Next month"
          glyph="›"
          onPress={() => setMonth(new Date(year, monthIndex + 1, 1))}
        />
      </View>
      <View className="flex-row flex-wrap">
        {WEEKDAYS.map((weekday) => (
          <Text key={weekday} className="w-[14.28%] py-1 text-center font-sans text-sm text-night/80">
            {weekday}
          </Text>
        ))}
        {Array.from({ length: month.getDay() }, (_, i) => (
          <View key={`blank-${i}`} className="w-[14.28%]" />
        ))}
        {Array.from({ length: dayCount }, (_, i) => {
          const date = new Date(year, monthIndex, i + 1);
          const disabled = date < min;
          const selected = date.toDateString() === value.toDateString();
          return (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={date.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              accessibilityState={{ disabled, selected }}
              disabled={disabled}
              onPress={() => onChange(date)}
              className={`h-11 w-[14.28%] items-center justify-center rounded ${selected ? 'bg-night' : ''}`}
            >
              <Text
                className={`text-lg ${selected ? 'font-bold text-paper' : 'font-sans text-night'} ${disabled ? 'opacity-40' : ''}`}
              >
                {i + 1}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type MonthButtonProps = { label: string; glyph: string; disabled?: boolean; onPress: () => void };

function MonthButton({ label, glyph, disabled, onPress }: MonthButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`h-11 w-11 items-center justify-center ${disabled ? 'opacity-30' : ''}`}
    >
      <Text className="font-sans text-3xl text-night">{glyph}</Text>
    </Pressable>
  );
}
