"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";
import type { Scenario } from "@/types";

interface ScenarioCardProps {
  scenario: Scenario;
  topicId: number;
}

export function ScenarioCard({ scenario, topicId }: ScenarioCardProps) {
  return (
    <Link href={`/browse/scenario?topicId=${topicId}&scenarioId=${scenario.id}`}>
      <Card className="cursor-pointer transition-all hover:shadow-md hover:border-primary/30">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <FileText className="size-4 text-primary" />
            </div>
            <div className="min-w-0">
              <h4 className="font-medium text-sm truncate">{scenario.name}</h4>
              {scenario.description && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {scenario.description}
                </p>
              )}
            </div>
            <Badge variant="secondary" className="text-xs shrink-0 ml-auto">
              {scenario.card_count ?? 0} 卡
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
