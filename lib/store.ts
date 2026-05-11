"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  AnimateConfig,
  Locale,
  SceneConfig,
  ScriptConfig,
  Story,
  StoryStatus,
  User,
} from "./types";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `id_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;

interface ScenaraState {
  hydrated: boolean;
  user: User | null;
  stories: Story[];
  locale: Locale;

  setHydrated: () => void;
  login: (email: string, name?: string) => void;
  logout: () => void;
  setLocale: (locale: Locale) => void;

  createStory: (input: {
    title: string;
    description: string;
    scene: SceneConfig;
    script: ScriptConfig;
    animate: AnimateConfig;
  }) => Story;
  updateStory: (id: string, patch: Partial<Story>) => void;
  deleteStory: (id: string) => void;
  setStatus: (id: string, status: StoryStatus) => void;
  duplicateStory: (id: string) => void;
}

const defaultScene: SceneConfig = {
  characterId: null,
  backgroundId: null,
};

const defaultScript: ScriptConfig = {
  topic: "",
  learningGoal: "",
  openingLine: "",
  voiceId: null,
};

const defaultAnimate: AnimateConfig = {
  gesture: "ingen",
  expression: "noytral",
  speed: "normal",
};

export const useScenara = create<ScenaraState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      user: null,
      stories: [],
      locale: "nb",

      setHydrated: () => set({ hydrated: true }),

      login: (email, name) =>
        set({
          user: {
            id: uid(),
            email,
            name: name || email.split("@")[0],
          },
        }),

      logout: () => set({ user: null }),

      setLocale: (locale) => set({ locale }),

      createStory: ({ title, description, scene, script, animate }) => {
        const now = new Date().toISOString();
        const story: Story = {
          id: uid(),
          title,
          description,
          status: "kladd",
          locale: get().locale,
          createdAt: now,
          updatedAt: now,
          scene,
          script,
          animate,
        };
        set((s) => ({ stories: [story, ...s.stories] }));
        return story;
      },

      updateStory: (id, patch) =>
        set((s) => ({
          stories: s.stories.map((story) =>
            story.id === id
              ? { ...story, ...patch, updatedAt: new Date().toISOString() }
              : story,
          ),
        })),

      deleteStory: (id) =>
        set((s) => ({ stories: s.stories.filter((story) => story.id !== id) })),

      setStatus: (id, status) =>
        set((s) => ({
          stories: s.stories.map((story) =>
            story.id === id
              ? { ...story, status, updatedAt: new Date().toISOString() }
              : story,
          ),
        })),

      duplicateStory: (id) =>
        set((s) => {
          const original = s.stories.find((story) => story.id === id);
          if (!original) return s;
          const now = new Date().toISOString();
          const copy: Story = {
            ...original,
            id: uid(),
            title: `${original.title} (kopi)`,
            status: "kladd",
            createdAt: now,
            updatedAt: now,
          };
          return { stories: [copy, ...s.stories] };
        }),
    }),
    {
      name: "scenara::v1",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
      partialize: (state) => ({
        user: state.user,
        stories: state.stories,
        locale: state.locale,
      }),
    },
  ),
);

export const emptyScene = defaultScene;
export const emptyScript = defaultScript;
export const emptyAnimate = defaultAnimate;
