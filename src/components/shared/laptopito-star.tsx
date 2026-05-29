import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

// Hand-rolled 5-point star with a warm three-stop honey gradient, ported from
// the web app's LaptopitoStar. The brand's rating glyph — distinct from the
// Rausch CTA voltage.
let gradSeq = 0;

export function LaptopitoStar({ size = 14 }: { size?: number }) {
  // react-native-svg gradient ids must be unique per mounted instance.
  const gradId = `lap-star-${gradSeq++}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Defs>
        <LinearGradient id={gradId} x1="0.25" y1="0" x2="0.75" y2="1">
          <Stop offset="0%" stopColor="#FDE68A" />
          <Stop offset="50%" stopColor="#F59E0B" />
          <Stop offset="100%" stopColor="#B45309" />
        </LinearGradient>
      </Defs>
      <Path
        d="M10 0.8 L12.175 7.007 L18.75 7.157 L13.519 11.143 L15.408 17.443 L10 13.7 L4.592 17.443 L6.481 11.143 L1.25 7.157 L7.825 7.007 Z"
        fill={`url(#${gradId})`}
        stroke="#92400E"
        strokeWidth={0.35}
        strokeLinejoin="miter"
      />
    </Svg>
  );
}
