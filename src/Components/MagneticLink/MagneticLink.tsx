import { HTMLMotionProps, motion } from "motion/react";
import { useMagnetic } from "../../utils/hooks/usePointerEffects";

type MagneticLinkProps = HTMLMotionProps<"a"> & { strength?: number };

const MagneticLink: React.FC<MagneticLinkProps> = ({
  strength = 0.25,
  style,
  ...props
}) => {
  const magnet = useMagnetic(strength);

  return (
    <motion.a
      {...props}
      style={{ ...magnet.style, ...style }}
      onPointerMove={magnet.onPointerMove}
      onPointerLeave={magnet.onPointerLeave}
    />
  );
};

export default MagneticLink;
