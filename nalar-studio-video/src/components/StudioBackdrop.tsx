import React from "react";
import { AbsoluteFill } from "remotion";
import { NALAR_COLORS } from "../theme";

interface StudioBackdropProps {
  variant?: "light" | "lavender" | "darkCrt" | "darkOutro";
}

export const StudioBackdrop: React.FC<StudioBackdropProps> = ({ variant = "light" }) => {
  if (variant === "darkCrt") {
    return (
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 45%, #161925 0%, #090B11 58%, #040507 100%)",
        }}
      />
    );
  }

  if (variant === "darkOutro") {
    return (
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 50% 50%, #151722 0%, #0B0C10 55%, #060709 100%)",
        }}
      />
    );
  }

  if (variant === "lavender") {
    return (
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 22% 20%, rgba(139,123,247,0.22), transparent 46%),
            radial-gradient(circle at 82% 76%, rgba(187,233,95,0.14), transparent 44%),
            linear-gradient(180deg, #F0EDFF 0%, #F7F7FC 68%, ${NALAR_COLORS.mist} 100%)`,
        }}
      />
    );
  }

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, #FFFFFF 0%, #F6F7FB 58%, #ECEEF7 100%)`,
      }}
    />
  );
};
