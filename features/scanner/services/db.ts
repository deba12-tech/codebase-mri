import { createClient } from "@/lib/supabase/server";
import { ScanResult } from "../types";

export async function getLatestScan(repositoryId: string): Promise<ScanResult | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("repository_scans")
    .select("*")
    .eq("repository_id", repositoryId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to retrieve latest scan: ${error.message}`);
  }

  return data as ScanResult | null;
}

export async function createScanRecord(
  repositoryId: string,
  status: ScanResult["scan_status"]
): Promise<string> {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from("repository_scans")
    .insert([
      {
        repository_id: repositoryId,
        scan_status: status,
        total_files: 0,
        total_directories: 0,
        languages: {},
        frameworks: [],
        dependencies: {},
        file_tree: [],
        statistics: {
          totalFiles: 0,
          totalDirectories: 0,
          maxDepth: 0,
          linesOfCode: 0,
          extensions: {},
          largestFiles: [],
        },
      },
    ])
    .select("id")
    .single();

  if (error) {
    throw new Error(`Failed to initialize scan record: ${error.message}`);
  }

  return data.id;
}

export async function updateScanRecord(
  id: string,
  data: Partial<Omit<ScanResult, "id" | "repository_id" | "created_at" | "updated_at">>
): Promise<void> {
  const supabase = await createClient();
  
  const { error } = await supabase
    .from("repository_scans")
    .update(data)
    .eq("id", id);

  if (error) {
    throw new Error(`Failed to save scan record: ${error.message}`);
  }
}
