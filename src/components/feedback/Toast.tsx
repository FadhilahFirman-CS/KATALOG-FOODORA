import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#49352C] px-4 py-2.5 text-xs font-semibold text-[#FFFDF9] shadow-lg sm:text-sm"
        >
          <CheckCircle2 className="h-4 w-4 text-[#A9B79A]" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
