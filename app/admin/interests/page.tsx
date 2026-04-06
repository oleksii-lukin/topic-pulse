'use client';

import { useState } from 'react';
import { InterestDashboard } from '@/components/admin/InterestDashboard';
import { InterestManagement } from '@/components/admin/InterestManagement';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function InterestsPage() {
  return (
    <div className="space-y-6">
      <Tabs defaultValue="management" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="management">Taxonomy Management</TabsTrigger>
          <TabsTrigger value="insights">Involvement Insights</TabsTrigger>
        </TabsList>
        <TabsContent value="management">
          <InterestManagement />
        </TabsContent>
        <TabsContent value="insights">
          <InterestDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}
