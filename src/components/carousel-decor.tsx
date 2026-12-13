import { StyleSheet, useWindowDimensions, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";

import { useTheme } from "@/lib/theme";

/** The scalloped, light-bulbed edge of a carousel canopy, for under the header. */
export function CanopyEdge() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const scallop = 28;
  const count = Math.ceil(width / scallop) + 1;
  const height = 30;

  return (
    <View pointerEvents="none" style={styles.canopy}>
      <Svg width={width} height={height}>
        <Rect x={0} y={0} width={width} height={8} fill={t.gold} />
        {Array.from({ length: count }, (_, i) => {
          const x = i * scallop;
          const r = scallop / 2;
          return (
            <Path
              key={`s${i}`}
              d={`M${x} 8 A${r} ${r} 0 0 0 ${x + scallop} 8 Z`}
              fill={i % 2 === 0 ? t.accent : t.lavender}
            />
          );
        })}
        {Array.from({ length: count }, (_, i) => (
          <Circle
            key={`b${i}`}
            cx={i * scallop + scallop / 2}
            cy={4}
            r={2.5}
            fill="#FFF3B0"
          />
        ))}
      </Svg>
    </View>
  );
}

function Star({ size, color }: { size: number; color: string }) {
  const s = size / 2;
  const k = s * 0.32;
  const d = `M${s} 0 Q${s + k} ${s - k} ${size} ${s} Q${s + k} ${s + k} ${s} ${size} Q${s - k} ${s + k} 0 ${s} Q${s - k} ${s - k} ${s} 0 Z`;
  return (
    <Svg width={size} height={size}>
      <Path d={d} fill={color} />
    </Svg>
  );
}

const SPARKLES = [
  { top: "14%", left: "8%", size: 18 },
  { top: "22%", left: "86%", size: 14 },
  { top: "62%", left: "6%", size: 12 },
  { top: "70%", left: "90%", size: 20 },
  { top: "86%", left: "22%", size: 10 },
  { top: "90%", left: "74%", size: 14 },
] as const;

/** A few soft sparkles scattered behind the content. */
export function Sparkles() {
  const t = useTheme();
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {SPARKLES.map((s, i) => (
        <View
          key={i}
          style={{ position: "absolute", top: s.top, left: s.left, opacity: 0.7 }}
        >
          <Star size={s.size} color={i % 3 === 1 ? t.gold : t.sparkle} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  canopy: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1,
  },
});
