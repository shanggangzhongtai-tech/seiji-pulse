import { useCallback, useEffect, useRef, useState } from "react";
import type { DailyDigest } from "../types";

export interface SpeechSegment {
  id: string;
  label: string;
  text: string;
}

export function useSpeechBriefing(digest: DailyDigest | undefined) {
  const [supported] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rate, setRate] = useState<number>(1.25);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const segmentsRef = useRef<SpeechSegment[]>([]);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const buildSegments = useCallback((target: DailyDigest): SpeechSegment[] => {
    const items: SpeechSegment[] = [
      {
        id: "intro",
        label: "イントロ",
        text: `${target.date} の1分ダイジェストです。${target.headline}`,
      },
      ...target.topics.map((t, i) => ({
        id: t.id,
        label: `トピック ${i + 1}：${t.title.slice(0, 18)}…`,
        text: `トピック${i + 1}。${t.title}。${t.summary}。背景のポイントです。${t.structurePoint}。私たちの生活への影響です。${t.lifeImpact}`,
      })),
      {
        id: "word",
        label: `今日の1語：${target.wordOfTheDay.term}`,
        text: `最後に今日の1語です。${target.wordOfTheDay.term}。${target.wordOfTheDay.shortDef}。${target.wordOfTheDay.detail}`,
      },
    ];
    return items;
  }, []);

  const stop = useCallback(() => {
    if (supported) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setActiveIndex(-1);
  }, [supported]);

  const speakAt = useCallback(
    (index: number) => {
      if (!supported) return;
      const segs = segmentsRef.current;
      if (index < 0 || index >= segs.length) {
        setIsPlaying(false);
        setActiveIndex(-1);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(segs[index].text);
      utterance.lang = "ja-JP";
      utterance.rate = rateRef.current;
      const voices = window.speechSynthesis.getVoices();
      const jaVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ja"));
      if (jaVoice) utterance.voice = jaVoice;

      utterance.onend = () => {
        if (index + 1 < segmentsRef.current.length) {
          setActiveIndex(index + 1);
          speakAt(index + 1);
        } else {
          setIsPlaying(false);
          setActiveIndex(-1);
        }
      };
      utterance.onerror = () => {
        setIsPlaying(false);
        setActiveIndex(-1);
      };

      setActiveIndex(index);
      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    },
    [supported]
  );

  const play = useCallback(() => {
    if (!supported || !digest) return;
    segmentsRef.current = buildSegments(digest);
    speakAt(0);
  }, [supported, digest, buildSegments, speakAt]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      play();
    }
  }, [isPlaying, play, stop]);

  const changeRate = useCallback(
    (nextRate: number) => {
      setRate(nextRate);
      rateRef.current = nextRate;
      if (isPlaying && activeIndex >= 0) {
        speakAt(activeIndex);
      }
    },
    [isPlaying, activeIndex, speakAt]
  );

  useEffect(() => {
    stop();
  }, [digest?.date, stop]);

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  const totalSegments = digest ? digest.topics.length + 2 : 0;
  const activeSegment = activeIndex >= 0 ? segmentsRef.current[activeIndex] : undefined;
  const progressPercent =
    isPlaying && totalSegments > 0 ? Math.round(((activeIndex + 1) / totalSegments) * 100) : 0;

  return {
    supported,
    isPlaying,
    rate,
    activeSegmentId: activeSegment?.id ?? null,
    activeLabel: activeSegment?.label ?? "",
    progressPercent,
    togglePlay,
    stop,
    changeRate,
  };
}
