"use client";



import { useEffect, useRef, useState } from "react";

import { motion, useSpring, useTransform } from "framer-motion";



interface AnimatedCounterProps {

  value: number;

  className?: string;

  format?: (n: number) => string;

  pulseOnChange?: boolean;

}



export function AnimatedCounter({

  value,

  className,

  format = (n) => String(Math.round(n)),

  pulseOnChange = false,

}: AnimatedCounterProps) {

  const spring = useSpring(value, { stiffness: 120, damping: 20 });

  const display = useTransform(spring, (v) => format(v));

  const prev = useRef(value);

  const [pulsing, setPulsing] = useState(false);



  useEffect(() => {

    if (pulseOnChange && value > prev.current) {

      setPulsing(true);

      const t = setTimeout(() => setPulsing(false), 450);

      prev.current = value;

      spring.set(value);

      return () => clearTimeout(t);

    }

    spring.set(value);

    prev.current = value;

  }, [value, spring, pulseOnChange]);



  return (

    <motion.span

      animate={pulsing ? { scale: [1, 1.3, 1] } : { scale: 1 }}

      transition={{ duration: 0.45, ease: "easeOut" }}

      className={className}

    >

      {display}

    </motion.span>

  );

}

