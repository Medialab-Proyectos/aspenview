"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./Snackbar.module.css";
import { T } from "@/components/i18n/T";
import { useT } from "@/components/i18n/LangProvider";

/* UI Kit "Snackbar" (2636:49463): Default (success) and Error variants. Shown after the contact form is sent. */
export type SnackState = { kind: "success" | "error"; title: string; text: string[] } | null;

export default function Snackbar({ state, onClose }: { state: SnackState; onClose: () => void }) {
  const tr = useT();
  useEffect(() => {
    if (!state) return;
    /* long enough to read the two-paragraph confirmation */
    const t = window.setTimeout(onClose, 15000);
    return () => window.clearTimeout(t);
  }, [state, onClose]);

  return (
    <div className={styles.host} aria-live="polite">
      <AnimatePresence>
        {state && (
          <motion.div
            key={state.kind + state.title}
            role={state.kind === "error" ? "alert" : "status"}
            className={`${styles.snack} ${state.kind === "error" ? styles.error : styles.success}`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0, 0, 0.58, 1] }}
          >
            <div className={styles.body}>
              <img alt="" src={`/assets/contact/snack-${state.kind}.svg`} width={38} height={38} />
              <div className={styles.copy}>
                <p className={styles.title}><T>{state.title}</T></p>
                {state.text.map((p) => (
                  <p key={p} className={styles.text}><T>{p}</T></p>
                ))}
              </div>
            </div>
            <button type="button" className={styles.close} onClick={onClose} aria-label={tr("Close")}>
              <img alt="" src="/assets/contact/snack-close.svg" width={24} height={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
