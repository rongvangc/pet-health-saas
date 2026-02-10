import React from "react";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

interface FacebookIconProps {
  size?: number;
}

export const FacebookIcon: React.FC<FacebookIconProps> = ({ size = 20 }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient
          id="facebookGradient"
          x1="9.993"
          y1="9.993"
          x2="40.615"
          y2="40.615"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0%" stopColor="#2AA4F4" />
          <Stop offset="100%" stopColor="#007AD9" />
        </LinearGradient>
      </Defs>
      {/* Facebook Blue Circle with gradient */}
      <Path
        fill="url(#facebookGradient)"
        d="M24,4C12.954,4,4,12.954,4,24s8.954,20,20,20s20-8.954,20-20S35.046,4,24,4z"
      />
      {/* White f */}
      <Path
        fill="#FFFFFF"
        d="M26.707,29.301h5.176l0.813-5.258h-5.989v-2.874c0-2.184,0.714-4.121,2.757-4.121h3.283V12.46 c-0.577-0.078-1.797-0.248-4.102-0.248c-4.814,0-7.636,2.542-7.636,8.334v3.498H16.06v5.258h4.948v14.452 C21.988,43.9,22.981,44,24,44c0.921,0,1.82-0.084,2.707-0.204V29.301z"
      />
    </Svg>
  );
};
