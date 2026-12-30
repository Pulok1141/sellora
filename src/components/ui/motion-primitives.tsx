"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from "framer-motion";
import { cn } from "@/lib/format";

export function ScrollProgressBeam() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-[var(--accent-1)] via-[var(--accent-2)] to-[var(--accent-3)] shadow-jade-glow"
    />
  );
}

export function AuroraBackdrop({ subtle = false }: { subtle?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="aurora-grid absolute inset-0 opacity-70 dark:opacity-100" />
      <div
        className="animate-aurora-drift absolute -top-44 -left-32 h-[540px] w-[540px] rounded-full blur-[135px] transition-colors duration-700"
        style={{ background: "var(--orb-1)", opacity: subtle ? 0.65 : 1 }}
      />
      <div
        className="animate-aurora-drift absolute top-1/4 -right-40 h-[500px] w-[500px] rounded-full blur-[145px] transition-colors duration-700"
        style={{
          background: "var(--orb-2)",
          opacity: subtle ? 0.6 : 1,
          animationDelay: "-5s",
        }}
      />
      <div
        className="animate-aurora-drift absolute -bottom-48 left-1/3 h-[460px] w-[460px] rounded-full blur-[145px] transition-colors duration-700"
        style={{
          background: "var(--orb-3)",
          opacity: subtle ? 0.55 : 1,
          animationDelay: "-10s",
        }}
      />
    </div>
  );
}

interface SpotlightCardProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  glowColor?: string;
  hoverLift?: boolean;
}

export function SpotlightCard({
  children,
  className,
  glowColor = "var(--spotlight-color)",
  hoverLift = true,
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      whileHover={
        hoverLift
          ? { y: -4, transition: { type: "spring", stiffness: 360, damping: 24 } }
          : undefined
      }
      className={cn(
        "glass-panel relative overflow-hidden rounded-2xl transition-colors duration-300",
        "hover:border-jade/35 shadow-glass-panel",
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: pos.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

export function TiltCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [7, -7]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-7, 7]), {
    stiffness: 260,
    damping: 22,
  });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn(
        "glass-panel group relative overflow-hidden rounded-2xl shadow-glass-panel transition-colors hover:border-jade/40",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function MarqueeStrip({ items }: { items: string[] }) {
  const doubled = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-surface/40 py-3.5 backdrop-blur-md">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-canvas to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-canvas to-transparent" />
      <div className="animate-marquee flex w-max items-center gap-6">
        {doubled.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2.5 rounded-full border border-white/10 bg-canvas/70 px-4 py-1.5 font-mono text-xs font-semibold text-ink whitespace-nowrap"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor:
                  idx % 3 === 0
                    ? "var(--accent-1)"
                    : idx % 3 === 1
                    ? "var(--accent-2)"
                    : "var(--accent-3)",
              }}
            />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const spring = useSpring(0, { stiffness: 75, damping: 18, mass: 0.8 });
  const display = useTransform(spring, (latest) => {
    const formatted = latest.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
    return `${prefix}${formatted}${suffix}`;
  });

  useEffect(() => {
    spring.set(value);
  }, [spring, value]);

  return <motion.span className={cn("tabular-nums", className)}>{display}</motion.span>;
}

export function StaggerContainer({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
            delayChildren: delay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 18, scale: 0.98 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { type: "spring", stiffness: 260, damping: 24 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function NeuralOrb({
  size = "md",
  pulsing = true,
  className,
}: {
  size?: "sm" | "md" | "lg";
  pulsing?: boolean;
  className?: string;
}) {
  const dims =
    size === "sm" ? "h-8 w-8" : size === "lg" ? "h-14 w-14" : "h-10 w-10";

  return (
    <div className={cn("relative inline-flex items-center justify-center", dims, className)}>
      {pulsing && (
        <span className="animate-pulse-ring absolute inset-0 rounded-full bg-gradient-to-tr from-[var(--accent-1)] via-[var(--accent-2)] to-[var(--accent-3)] opacity-50" />
      )}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-[var(--accent-1)] via-[var(--accent-2)] to-[var(--accent-3)] p-[2px]"
      >
        <div className="h-full w-full rounded-full bg-canvas" />
      </motion.div>
      <div className="relative h-[62%] w-[62%] rounded-full bg-gradient-to-br from-[var(--accent-1)] via-[var(--accent-2)] to-[var(--accent-3)] shadow-jade-glow" />
    </div>
  );
}

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "aurora" | "coral" | "glass" | "ghost";
  size?: "sm" | "md" | "lg";
}

export function MagneticButton({
  children,
  className,
  variant = "aurora",
  size = "md",
  ...props
}: MagneticButtonProps) {
  const variants = {
    aurora: "btn-aurora shadow-jade-glow",
    coral: "btn-coral shadow-coral-glow",
    glass:
      "glass-panel text-ink hover:border-jade/40 hover:bg-surface-elevated/80",
    ghost: "text-muted hover:text-ink hover:bg-surface/60",
  };
  const sizes = {
    sm: "px-3.5 py-2 text-xs rounded-xl",
    md: "px-5 py-2.5 text-sm rounded-xl",
    lg: "px-7 py-3.5 text-base rounded-2xl",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 450, damping: 24 }}
      className={cn(
        "relative inline-flex items-center justify-center gap-2 overflow-hidden font-semibold cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...(props as HTMLMotionProps<"button">)}
    >
      {children}
    </motion.button>
  );
}
