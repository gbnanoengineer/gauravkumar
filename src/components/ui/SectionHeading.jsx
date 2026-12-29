'use client'

import { motion } from 'framer-motion'

/**
 * Consistent portfolio section heading.
 */
export default function SectionHeading({
  icon: Icon,
  eyebrow,
  title,
  description,
  className = '',
}) {
  const formattedEyebrow = eyebrow?.replaceAll("_", " ")

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={`pf-heading text-left mb-9 ${className}`}
    >
      {eyebrow && (
        <div className="inline-flex items-center gap-2 mb-4">
          {Icon && <Icon className="w-4 h-4 text-primary" />}
          <span className="text-primary font-mono text-[10px] uppercase tracking-[0.2em]">{formattedEyebrow}</span>
        </div>
      )}
      <h2 className="text-4xl md:text-5xl font-display font-black uppercase tracking-tighter mb-4 text-base-content">
        {title}
      </h2>
      {description && (
        <p className="text-sm font-mono text-base-content/60 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  )
}
