import { Text, View } from "react-native";
import { Page } from "../components/Page";
import { StartOver } from "../components/StartOver";

export function KeeperScreen({
  intention,
  onStartOver,
}: {
  intention: string;
  onStartOver: () => void;
}) {
  return (
    <Page>
      <View className="grow justify-center gap-8">
        <Text
          accessibilityRole="header"
          className="font-display text-4xl text-night"
        >
          This is the one you keep
        </Text>
        <View
          className="bg-paper px-7 py-12"
          style={{ boxShadow: "0 10px 30px rgba(60, 40, 90, 0.25)" }}
        >
          <View className="absolute inset-x-0 top-1/2 h-px bg-crease" />
          <Text selectable className="font-display text-4xl text-night">
            {intention}
          </Text>
        </View>
        <Text className="font-sans text-xl leading-7 text-night">
          Carry this for the year ahead.
        </Text>
      </View>
      <StartOver
        dark
        label="Begin a new ritual"
        warning="This erases the intention you kept. Copy it somewhere first if you want to hold on to it."
        confirmLabel="Erase and begin"
        onConfirm={onStartOver}
      />
    </Page>
  );
}
