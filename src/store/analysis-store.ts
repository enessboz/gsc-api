"use client";

import { create } from "zustand";
import type { AnalysisResult } from "@/types/analysis";
import type { ExcelParseResult, ColumnMapping } from "@/types/excel";

interface UploadConfig {
  period1Sheet: string;
  period2Sheet: string;
  period1Mapping: ColumnMapping;
  period2Mapping: ColumnMapping;
  period1Label: string;
  period2Label: string;
}

interface AnalysisStore {
  // Upload durumu
  parseResult: ExcelParseResult | null;
  uploadedFile: File | null;
  isUploading: boolean;
  uploadError: string | null;

  // Yapilandirma
  config: UploadConfig | null;

  // Analiz durumu
  analysisResult: AnalysisResult | null;
  isAnalyzing: boolean;
  analysisError: string | null;

  // Aksiyonlar
  setParseResult: (result: ExcelParseResult, file: File) => void;
  setConfig: (config: UploadConfig) => void;
  setUploadState: (isUploading: boolean, error?: string | null) => void;
  setAnalysisResult: (result: AnalysisResult) => void;
  setAnalysisState: (isAnalyzing: boolean, error?: string | null) => void;
  reset: () => void;
}

export const useAnalysisStore = create<AnalysisStore>((set) => ({
  parseResult: null,
  uploadedFile: null,
  isUploading: false,
  uploadError: null,
  config: null,
  analysisResult: null,
  isAnalyzing: false,
  analysisError: null,

  setParseResult: (result, file) =>
    set({ parseResult: result, uploadedFile: file, uploadError: null }),

  setConfig: (config) => set({ config }),

  setUploadState: (isUploading, error = null) =>
    set({ isUploading, uploadError: error }),

  setAnalysisResult: (result) =>
    set({ analysisResult: result, analysisError: null }),

  setAnalysisState: (isAnalyzing, error = null) =>
    set({ isAnalyzing, analysisError: error }),

  reset: () =>
    set({
      parseResult: null,
      uploadedFile: null,
      isUploading: false,
      uploadError: null,
      config: null,
      analysisResult: null,
      isAnalyzing: false,
      analysisError: null,
    }),
}));
