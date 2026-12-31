import { useCallback, useEffect, useMemo, useState } from "react";
import type { DomainKey, GlossaryTerm, UserProgress } from "../types";

const STORAGE_KEY = "seiji-pulse-progress-v1";

function getTodayDateString(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

const DEFAULT_PROGRESS: UserProgress = {
  readTopicIds: [],
  masteredTermIds: [],
  customTerms: [],
  activeDates: [getTodayDateString()],
  notesByTopic: {},
};

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UserProgress>;
        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
          activeDates: Array.from(new Set([...(parsed.activeDates ?? []), getTodayDateString()])),
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota errors
    }
  }, [progress]);

  const toggleReadTopic = useCallback((topicId: string) => {
    setProgress((prev) => {
      const exists = prev.readTopicIds.includes(topicId);
      const readTopicIds = exists
        ? prev.readTopicIds.filter((id) => id !== topicId)
        : [...prev.readTopicIds, topicId];
      return {
        ...prev,
        readTopicIds,
        activeDates: Array.from(new Set([...prev.activeDates, getTodayDateString()])),
      };
    });
  }, []);

  const toggleMasteredTerm = useCallback((termId: string) => {
    setProgress((prev) => {
      const exists = prev.masteredTermIds.includes(termId);
      const masteredTermIds = exists
        ? prev.masteredTermIds.filter((id) => id !== termId)
        : [...prev.masteredTermIds, termId];
      return { ...prev, masteredTermIds };
    });
  }, []);

  const addCustomTerm = useCallback((term: string, shortDef: string, domain: DomainKey) => {
    setProgress((prev) => {
      if (prev.customTerms.some((t) => t.term === term)) return prev;
      const newEntry: GlossaryTerm = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        term,
        domain,
        shortDef,
        detail: `${shortDef}（AI質問チャットから自動追加）`,
        addedDate: getTodayDateString(),
      };
      return { ...prev, customTerms: [newEntry, ...prev.customTerms] };
    });
  }, []);

  const streakDays = useMemo(() => {
    const sorted = Array.from(new Set(progress.activeDates)).sort().reverse();
    if (sorted.length === 0) return 1;
    let streak = 1;
    for (let i = 0; i < sorted.length - 1; i++) {
      const cur = new Date(`${sorted[i]}T00:00:00Z`).getTime();
      const prev = new Date(`${sorted[i + 1]}T00:00:00Z`).getTime();
      if (Math.round((cur - prev) / 86400000) === 1) {
        streak += 1;
      } else {
        break;
      }
    }
    return streak;
  }, [progress.activeDates]);

  return {
    progress,
    streakDays,
    toggleReadTopic,
    toggleMasteredTerm,
    addCustomTerm,
  };
}
