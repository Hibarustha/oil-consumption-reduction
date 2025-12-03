import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, PieChart, LineChart } from "lucide-react";

export default function AnalyticsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Analytics</h2>
        <p className="text-muted-foreground">
          Detailed insights and metrics about oil consumption and user behavior.
        </p>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Consumption by Region</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-md">
              <PieChart className="h-12 w-12 text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">
                Regional consumption chart
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] flex items-center justify-center bg-gray-50 rounded-md">
              <LineChart className="h-12 w-12 text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">
                Monthly trends chart
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Engagement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[400px] flex items-center justify-center bg-gray-50 rounded-md">
            <BarChart className="h-12 w-12 text-muted-foreground" />
            <span className="ml-2 text-muted-foreground">
              User engagement metrics will be displayed here
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
