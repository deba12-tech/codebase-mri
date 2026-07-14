"use client";

import React from "react";
import { PageHeader } from "@/components/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SettingsPage() {
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Settings saved. Configuration state will be persistent in the next development phase.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure your workspace configuration, scanner guidelines, and credentials."
      />

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="bg-neutral-900/60 p-1 rounded-lg border border-neutral-800/80 mb-6 flex w-fit gap-1">
          <TabsTrigger
            value="general"
            className="text-zinc-400 data-[state=active]:bg-neutral-800 data-[state=active]:text-white transition-all rounded-md text-xs py-1.5 px-4"
          >
            General
          </TabsTrigger>
          <TabsTrigger
            value="scanner"
            className="text-zinc-400 data-[state=active]:bg-neutral-800 data-[state=active]:text-white transition-all rounded-md text-xs py-1.5 px-4"
          >
            Scanner Rules
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="text-zinc-400 data-[state=active]:bg-neutral-800 data-[state=active]:text-white transition-all rounded-md text-xs py-1.5 px-4"
          >
            Authentication
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card className="glass-panel border-white/5 bg-neutral-950/80 max-w-2xl">
            <CardHeader>
              <CardTitle className="text-white text-base">Workspace Settings</CardTitle>
              <CardDescription className="text-zinc-400 text-xs">
                Manage your software intelligence environment properties.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="workspace-name" className="text-zinc-300 text-xs font-medium">
                    Workspace Name
                  </Label>
                  <Input
                    id="workspace-name"
                    type="text"
                    defaultValue="Default MRI Lab"
                    className="glass-input h-9 px-3 text-sm text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="workspace-owner" className="text-zinc-300 text-xs font-medium">
                    Organization Email
                  </Label>
                  <Input
                    id="workspace-owner"
                    type="email"
                    placeholder="name@org.com"
                    className="glass-input h-9 px-3 text-sm text-white"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 px-4 rounded-lg shadow-md transition-all active:scale-[0.98]"
                  >
                    Save Changes
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="scanner">
          <Card className="glass-panel border-white/5 bg-neutral-950/80 max-w-2xl">
            <CardHeader>
              <CardTitle className="text-white text-base">Structural Rules</CardTitle>
              <CardDescription className="text-zinc-400 text-xs">
                Configure guidelines for structural debt calculations.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="max-complexity" className="text-zinc-300 text-xs font-medium">
                    Maximum Cyclomatic Complexity
                  </Label>
                  <Input
                    id="max-complexity"
                    type="number"
                    defaultValue="15"
                    className="glass-input h-9 px-3 text-sm text-white"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="file-limit" className="text-zinc-300 text-xs font-medium">
                    Maximum File Line Length Limit
                  </Label>
                  <Input
                    id="file-limit"
                    type="number"
                    defaultValue="500"
                    className="glass-input h-9 px-3 text-sm text-white"
                  />
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-medium h-9 px-4 rounded-lg shadow-md transition-all active:scale-[0.98]"
                  >
                    Save Rules
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card className="glass-panel border-white/5 bg-neutral-950/80 max-w-2xl">
            <CardHeader>
              <CardTitle className="text-white text-base">API Tokens & Providers</CardTitle>
              <CardDescription className="text-zinc-400 text-xs">
                Connect external providers and customize authorization keys.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-900/60 border border-neutral-800">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-white">Supabase Connection</p>
                    <p className="text-[10px] text-zinc-500">Currently synced via SSR client token.</p>
                  </div>
                  <span className="bg-emerald-950 border border-emerald-900 text-emerald-400 text-[10px] font-medium px-2 py-0.5 rounded-full select-none">
                    Active
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-900/60 border border-neutral-800">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-white">GitHub Integration</p>
                    <p className="text-[10px] text-zinc-500">Link authorization scopes for repositories.</p>
                  </div>
                  <Button
                    variant="outline"
                    className="border-neutral-800 hover:border-neutral-700 bg-neutral-900/40 text-white text-[10px] font-medium h-8 rounded-lg transition-all"
                    onClick={() => alert("GitHub integration will be resolved in the next phase.")}
                  >
                    Configure
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
