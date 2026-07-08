"use client";
import React from "react";
import { motion } from "motion/react";

interface TimelineContentProps {
  children?: React.ReactNode;
  animationNum?: number;
  timelineRef?: React.RefObject<HTMLDivElement | null>;
  customVariants?: any;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}

export function TimelineContent({
  children,
  animationNum = 0,
  timelineRef,
  customVariants,
  className,
  as = "div",
}: TimelineContentProps) {
  const MotionComponent = motion[as as keyof typeof motion] || motion.div;

  return (
    <MotionComponent
      variants={customVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-100px" }}
      className={className}
    >
      {children}
    </MotionComponent>
  );
}
