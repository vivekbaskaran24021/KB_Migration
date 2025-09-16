'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ConfigurationForm } from '@/components/configuration-form';
import { MigrationHistory } from '@/components/migration-history';
import { Settings, History } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('config');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4 pb-2">
            KB Migration Tool
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Seamlessly migrate knowledge base data and media files between environments with advanced validation and
            monitoring
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-white/70 backdrop-blur-sm border border-slate-200/50 h-auto">
            <TabsTrigger
              value="config"
              className="flex items-center gap-2 text-sm md:text-base py-3 px-4 whitespace-nowrap"
            >
              <Settings className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
              <span className="truncate">Configuration</span>
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="flex items-center gap-2 text-sm md:text-base py-3 px-4 whitespace-nowrap"
            >
              <History className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0" />
              <span className="truncate">Migration History</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="config">
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl text-slate-800">Migration Configuration</CardTitle>
                <CardDescription className="text-base text-slate-600">
                  Configure your migration settings, validate connections, and submit your migration job
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ConfigurationForm onConfigSaved={() => setActiveTab('history')} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <MigrationHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
