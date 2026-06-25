"use client";



import { motion } from "framer-motion";

import { useMemo } from "react";



const COLORS = [

  "#58cc02",

  "#9d8df1",

  "#f1d18d",

  "#8df1a8",

  "#f18db5",

  "#8dd6f1",

  "#f1a88d",

  "#ffd700",

];



interface ConfettiProps {

  count?: number;

  active?: boolean;

}



export function Confetti({ count = 36, active = true }: ConfettiProps) {

  const pieces = useMemo(

    () =>

      Array.from({ length: count }).map((_, i) => ({

        id: i,

        x: (Math.random() - 0.5) * 400,

        y: -(Math.random() * 320 + 160),

        rotate: Math.random() * 720 - 360,

        delay: Math.random() * 0.25,

        duration: 1.2 + Math.random() * 1,

        color: COLORS[i % COLORS.length],

        size: 6 + Math.random() * 10,

        shape: i % 3,

      })),

    [count]

  );



  if (!active) return null;



  return (

    <div

      aria-hidden

      className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden"

    >

      {pieces.map((p) => (

        <motion.span

          key={p.id}

          initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}

          animate={{

            opacity: [1, 1, 0],

            x: p.x,

            y: p.y,

            rotate: p.rotate,

            scale: [1, 1.2, 0.6],

          }}

          transition={{

            duration: p.duration,

            delay: p.delay,

            ease: "easeOut",

          }}

          style={{

            position: "absolute",

            width: p.shape === 2 ? p.size * 0.4 : p.size,

            height: p.shape === 2 ? p.size * 1.2 : p.size * 0.5,

            borderRadius: p.shape === 0 ? 2 : p.shape === 1 ? "50%" : 0,

            backgroundColor: p.color,

          }}

        />

      ))}

    </div>

  );

}

