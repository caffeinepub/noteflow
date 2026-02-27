import { motion } from "motion/react";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="flex flex-col items-center justify-center h-full p-8 text-center"
    >
      <div className="relative mb-6">
        {/* Gradient glow blob */}
        <div
          className="absolute inset-0 blur-3xl opacity-30 rounded-full"
          style={{
            background: "linear-gradient(135deg, #667eea, #f093fb)",
            transform: "scale(1.5)",
          }}
        />
        <motion.div
          animate={{
            y: [0, -6, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative w-20 h-20 flex items-center justify-center rounded-2xl"
          style={{
            background: "linear-gradient(135deg, rgba(102,126,234,0.2), rgba(240,147,251,0.2))",
            border: "1px solid rgba(102,126,234,0.3)",
          }}
        >
          <div className="text-4xl">{icon}</div>
        </motion.div>
      </div>

      <h3 className="font-display font-semibold text-lg text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground max-w-xs mb-6">{description}</p>
      {action && <div>{action}</div>}
    </motion.div>
  );
}
