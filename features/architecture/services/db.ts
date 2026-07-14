import { createClient } from "@/lib/supabase/server";
import { ArchitectureMap } from "../types";

export async function getArchitectureMap(repositoryId: string): Promise<ArchitectureMap | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("architecture_maps")
    .select("*")
    .eq("repository_id", repositoryId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to retrieve architecture map: ${error.message}`);
  }

  return data as ArchitectureMap | null;
}

export async function saveArchitectureMap(
  repositoryId: string,
  nodes: ArchitectureMap["nodes"],
  edges: ArchitectureMap["edges"],
  layers: ArchitectureMap["layers"]
): Promise<ArchitectureMap> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("architecture_maps")
    .upsert(
      {
        repository_id: repositoryId,
        nodes,
        edges,
        layers,
      },
      { onConflict: "repository_id" }
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to save architecture map: ${error.message}`);
  }

  return data as ArchitectureMap;
}
