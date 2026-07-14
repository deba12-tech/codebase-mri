"use client";

import { useState, useEffect, useCallback } from "react";
import { ArchitectureMap } from "../types";
import { getArchitectureMapAction, generateArchitectureMapAction } from "../actions";

export function useArchitecture(repositoryId: string) {
  const [map, setMap] = useState<ArchitectureMap | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMap = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await getArchitectureMapAction(repositoryId);
      if (res.success && res.map) {
        setMap(res.map);
      } else {
        setMap(null);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load architecture map.");
    } finally {
      setIsLoading(false);
    }
  }, [repositoryId]);

  const generateMap = useCallback(async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await generateArchitectureMapAction(repositoryId);
      if (res.success && res.map) {
        setMap(res.map);
        return { success: true };
      } else {
        setError(res.error ?? "Failed to generate architecture map.");
        return { success: false, error: res.error };
      }
    } catch (err: any) {
      const msg = err.message || "Unexpected failure during generation.";
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setIsGenerating(false);
    }
  }, [repositoryId]);

  useEffect(() => {
    loadMap();
  }, [loadMap]);

  return {
    map,
    isLoading,
    isGenerating,
    error,
    reload: loadMap,
    generateMap,
  };
}
