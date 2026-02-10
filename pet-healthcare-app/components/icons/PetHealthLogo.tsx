import React from "react";
import Svg, {
  Circle,
  Defs,
  G,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";

interface PetHealthLogoProps {
  size?: number;
}

export const PetHealthLogo: React.FC<PetHealthLogoProps> = ({ size = 80 }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <RadialGradient id="gradPaw" cx="0.3" cy="0.3">
          <Stop offset="0%" stopColor="#FF8C61" />
          <Stop offset="100%" stopColor="#FF6B35" />
        </RadialGradient>
        <RadialGradient id="gradToe" cx="0.3" cy="0.3">
          <Stop offset="0%" stopColor="#FFA07A" />
          <Stop offset="100%" stopColor="#FF7F50" />
        </RadialGradient>
      </Defs>

      {/* Soft shadow */}
      <Circle cx="50" cy="52" r="40" fill="#000000" opacity="0.05" />

      {/* Background glow */}
      <Circle cx="50" cy="50" r="42" fill="#FFE5DC" opacity="0.5" />

      {/* Main paw pad - 3D effect */}
      <G>
        {/* Shadow layer */}
        <Path
          d="M 50 62 C 43 62, 38 58, 38 52 C 38 46, 43 42, 50 42 C 57 42, 62 46, 62 52 C 62 58, 57 62, 50 62 Z"
          fill="#000000"
          opacity="0.1"
          transform="translate(1, 2)"
        />

        {/* Main pad */}
        <Path
          d="M 50 60 C 43 60, 38 56, 38 50 C 38 44, 43 40, 50 40 C 57 40, 62 44, 62 50 C 62 56, 57 60, 50 60 Z"
          fill="url(#gradPaw)"
        />

        {/* Highlight */}
        <Path
          d="M 48 44 Q 52 43, 54 45 Q 52 44, 48 44 Z"
          fill="#FFFFFF"
          opacity="0.4"
        />
      </G>

      {/* Toes with 3D effect */}
      <G>
        {/* Top left toe */}
        <Circle
          cx="36"
          cy="38"
          r="7.5"
          fill="#000000"
          opacity="0.1"
          transform="translate(0.5, 1)"
        />
        <Circle cx="36" cy="38" r="7" fill="url(#gradToe)" />
        <Circle cx="35" cy="36" r="2.5" fill="#FFFFFF" opacity="0.3" />

        {/* Top center toe */}
        <Circle
          cx="50"
          cy="30"
          r="7.5"
          fill="#000000"
          opacity="0.1"
          transform="translate(0.5, 1)"
        />
        <Circle cx="50" cy="30" r="7" fill="url(#gradToe)" />
        <Circle cx="49" cy="28" r="2.5" fill="#FFFFFF" opacity="0.3" />

        {/* Top right toe */}
        <Circle
          cx="64"
          cy="38"
          r="7.5"
          fill="#000000"
          opacity="0.1"
          transform="translate(0.5, 1)"
        />
        <Circle cx="64" cy="38" r="7" fill="url(#gradToe)" />
        <Circle cx="63" cy="36" r="2.5" fill="#FFFFFF" opacity="0.3" />

        {/* Bottom toe */}
        <Circle
          cx="42"
          cy="50"
          r="6"
          fill="#000000"
          opacity="0.1"
          transform="translate(0.5, 1)"
        />
        <Circle cx="42" cy="50" r="5.5" fill="url(#gradToe)" />
      </G>

      {/* Heart overlay - subtle */}
      <Path
        d="M 50 72 L 44 66 Q 42 64, 42 61 Q 42 58, 45 58 Q 47 58, 50 61 Q 53 58, 55 58 Q 58 58, 58 61 Q 58 64, 56 66 Z"
        fill="#FF6B35"
        opacity="0.2"
      />

      {/* Medical cross - top right accent */}
      <G opacity="0.6">
        <Path
          d="M 70 24 L 70 30 L 76 30 L 76 34 L 70 34 L 70 40 L 66 40 L 66 34 L 60 34 L 60 30 L 66 30 L 66 24 Z"
          fill="#FF6B35"
        />
      </G>
    </Svg>
  );
};
