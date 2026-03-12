import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/admin-page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ClickChart } from "./click-chart";
import { ProductPerformanceChart } from "./product-performance-chart";
import { StackStatsChart } from "./stack-stats-chart";
import { Package, MousePointerClick, Layers, Users, TrendingUp, Eye } from "lucide-react";

async function getReportData() {
  const [
    totalProducts,
    totalStacks,
    totalUsers,
    totalClicks,
    recentClicks,
    topProducts,
    stacksByType,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.stack.count(),
    prisma.user.count(),
    prisma.clickEvent.count(),
    prisma.clickEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      select: {
        createdAt: true,
        product: { select: { name: true } },
      }
    }),
    prisma.product.findMany({
      include: {
        _count: { select: { clicks: true } }
      },
      orderBy: {
        clicks: { _count: 'desc' }
      },
      take: 10,
    }),
    prisma.stack.groupBy({
      by: ['type'],
      _count: true,
    }),
  ]);

  // Group clicks by date (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const clicksByDate = await prisma.clickEvent.groupBy({
    by: ['createdAt'],
    where: {
      createdAt: { gte: thirtyDaysAgo }
    },
    _count: true,
    orderBy: { createdAt: 'asc' }
  });

  // Aggregate clicks by day
  const clicksByDay: Record<string, number> = {};
  clicksByDate.forEach(click => {
    const date = click.createdAt.toISOString().split('T')[0];
    clicksByDay[date] = (clicksByDay[date] || 0) + click._count;
  });

  const clickChartData = Object.entries(clicksByDay).map(([date, count]) => ({
    date,
    clicks: count,
  }));

  const productPerformanceData = topProducts.map(product => ({
    name: product.name.length > 20 ? product.name.substring(0, 20) + '...' : product.name,
    clicks: product._count.clicks,
  }));

  const stackTypeData = stacksByType.map(item => ({
    name: item.type,
    count: item._count,
  }));

  return {
    stats: {
      totalProducts,
      totalStacks,
      totalUsers,
      totalClicks,
    },
    clickChartData,
    productPerformanceData,
    stackTypeData,
  };
}

export default async function ReportsPage() {
  const { stats, clickChartData, productPerformanceData, stackTypeData } = await getReportData();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Reports"
        description="Overview of your affiliate program performance"
      />

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalProducts}</div>
            <p className="text-xs text-muted-foreground">Products in catalog</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Stacks</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalStacks}</div>
            <p className="text-xs text-muted-foreground">Curated collections</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">Registered users</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClicks}</div>
            <p className="text-xs text-muted-foreground">Affiliate link clicks</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Click Trends (Last 30 Days)
            </CardTitle>
            <CardDescription>Daily affiliate link click activity</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ClickChart data={clickChartData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Top Products
            </CardTitle>
            <CardDescription>Products by click count</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ProductPerformanceChart data={productPerformanceData} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-5 w-5" />
              Stacks by Type
            </CardTitle>
            <CardDescription>Distribution of stack types</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <StackStatsChart data={stackTypeData} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
