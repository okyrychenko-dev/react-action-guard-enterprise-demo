import { uiBlockingStoreApi } from "@okyrychenko-dev/react-action-guard";
import { useCallback, useState } from "react";
import type {
  GuidedPreset,
  UseGuidedPresetsOptions,
  UseGuidedPresetsReturn,
} from "./useGuidedPresets.types";

export function useGuidedPresets({ presets }: UseGuidedPresetsOptions): UseGuidedPresetsReturn {
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const clearPresets = useCallback(() => {
    const { removeBlocker } = uiBlockingStoreApi.getState();
    presets
      .flatMap((p) => p.blockers)
      .forEach((b) => {
        removeBlocker(b.id);
      });
    setActivePresetId(null);
  }, [presets]);

  const applyPreset = useCallback(
    (preset: GuidedPreset) => {
      const { addBlocker, removeBlocker } = uiBlockingStoreApi.getState();
      presets
        .flatMap((p) => p.blockers)
        .forEach((b) => {
          removeBlocker(b.id);
        });
      preset.blockers.forEach((b) => {
        addBlocker(b.id, b.config);
      });
      setActivePresetId(preset.id);
    },
    [presets]
  );

  return { activePresetId, applyPreset, clearPresets };
}
