"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ElementType, ReactNode } from "react";
import clsx from "clsx";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  BrainCircuit,
  Boxes,
  Building2,
  CheckCircle2,
  CircleDollarSign,
  Database,
  Download,
  FileCheck2,
  FileUp,
  Gauge,
  Globe2,
  Layers3,
  LineChart as LineChartIcon,
  PackageCheck,
  Play,
  Radio,
  RefreshCcw,
  Search,
  Send,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  UploadCloud,
  Volume2,
  VolumeX,
  Warehouse,
  Zap,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { ImmersiveRetailScene } from "@/components/ImmersiveRetailScene";
import { askInsight, getIntegrationStatus, getPlatformData, uploadSalesCsv } from "@/lib/api";
import { compactCurrency, formatValue, shortDate } from "@/lib/format";
import type {
  Anomaly,
  DataSource,
  ForecastPoint,
  InsightResponse,
  IntegrationStatus,
  InventoryAlert,
  KpiCard,
  PlatformData,
  ProductMetric,
  RegionMetric,
  UploadResult,
} from "@/types/platform";

type View = "executive" | "forecast" | "inventory" | "data" | "insights";

const palette = ["#18c6b8", "#6da7ff", "#f2b84b", "#51d087", "#ff5d7a", "#c08bff"];

const views: { id: View; label: string; icon: ElementType }[] = [
  { id: "executive", label: "Command", icon: BarChart3 },
  { id: "forecast", label: "Forecast", icon: LineChartIcon },
  { id: "inventory", label: "Inventory", icon: Warehouse },
  { id: "data", label: "Data Ops", icon: Database },
  { id: "insights", label: "AI Desk", icon: Bot },
];

const storyChapters = [
  {
    title: "Orders land as operational signals",
    body: "Transactions, returns, payments, and regional activity flow into a validation boundary before they touch the analytics layer.",
    icon: Radio,
  },
  {
    title: "The warehouse turns movement into KPIs",
    body: "Sales facts connect to product, location, customer, and time dimensions so executives can compare demand across regions and categories.",
    icon: Layers3,
  },
  {
    title: "Forecasts shape tomorrow's inventory",
    body: "Recent demand, weekly seasonality, promotions, and volatility become confidence bands for purchasing and replenishment decisions.",
    icon: TrendingUp,
  },
  {
    title: "AI converts patterns into actions",
    body: "The insights layer explains anomalies, highlights restock risk, and gives leadership a concise operating brief.",
    icon: BrainCircuit,
  },
];

const sampleCsv = `order_id,order_date,product_id,region,units_sold,unit_price
O-90001,2026-05-09,P-1001,Mumbai,18,4999
O-90002,2026-05-09,P-2001,Bengaluru,42,640
O-90003,2026-05-09,P-5001,Kolkata,13,799
`;

export default function DashboardPage() {
  const [data, setData] = useState<PlatformData | null>(null);
  const [dataSource, setDataSource] = useState<DataSource>("mock-fallback");
  const [integrationStatus, setIntegrationStatus] = useState<IntegrationStatus | null>(null);
  const [activeView, setActiveView] = useState<View>("executive");
  const [question, setQuestion] = useState("Why did sales decrease in Kolkata?");
  const [insight, setInsight] = useState<InsightResponse | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string>("--");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const playSound = useActionSound(soundEnabled);

  async function loadData() {
    const [result, integration] = await Promise.all([
      getPlatformData(),
      getIntegrationStatus(),
    ]);
    setData(result.data);
    setDataSource(result.source);
    setIntegrationStatus(integration);
    setLastRefreshed(
      new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date()),
    );
  }

  useEffect(() => {
    void loadData();
  }, []);

  function setView(view: View) {
    setActiveView(view);
    playSound(view === "inventory" ? "alert" : "navigate");
  }

  async function handleAsk(nextQuestion = question) {
    const cleanQuestion = nextQuestion.trim();
    if (!cleanQuestion) {
      return;
    }
    setQuestion(cleanQuestion);
    setActiveView("insights");
    setIsAsking(true);
    playSound("ask");
    const response = await askInsight(cleanQuestion);
    setInsight(response);
    setIsAsking(false);
    playSound("success");
  }

  async function handleUpload(file: File | null = selectedFile) {
    if (!file) {
      setUploadError("Choose a CSV file or run the sample validation.");
      playSound("alert");
      return;
    }
    setActiveView("data");
    setIsUploading(true);
    setUploadError(null);
    setUploadResult(null);
    playSound("upload");
    try {
      const result = await uploadSalesCsv(file);
      setUploadResult(result);
      playSound(result.schema_status === "invalid" ? "alert" : "success");
    } catch {
      setUploadError("Upload failed. Confirm the backend is running on port 8000.");
      playSound("alert");
    } finally {
      setIsUploading(false);
    }
  }

  function validateSampleCsv() {
    const file = new File([sampleCsv], "sample_sales.csv", { type: "text/csv" });
    setSelectedFile(file);
    void handleUpload(file);
  }

  function downloadSampleCsv() {
    const blob = new Blob([sampleCsv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sample_sales.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    playSound("success");
  }

  function refresh() {
    playSound("refresh");
    void loadData();
  }

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#071013] text-[#f8fbf7]">
      <ImmersiveRetailScene data={data} activeView={activeView} />
      <div className="pointer-events-none fixed inset-0 z-[1] bg-[linear-gradient(180deg,rgba(7,16,19,0.18),rgba(7,16,19,0.92)_72%,rgba(7,16,19,1))]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[2] h-28 border-b border-white/10 bg-[#071013]/55 backdrop-blur-2xl" />

      <aside className="fixed bottom-0 left-0 top-0 z-20 hidden w-[76px] border-r border-white/10 bg-[#071013]/55 backdrop-blur-2xl xl:block">
        <div className="flex h-full flex-col items-center gap-4 py-5">
          <motion.div
            animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.04, 1] }}
            transition={{ duration: 5, repeat: Infinity }}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#f8fbf7] shadow-[0_0_32px_rgba(24,198,184,0.26)]"
          >
            <Zap className="h-5 w-5" aria-hidden />
          </motion.div>
          <nav className="flex flex-1 flex-col gap-2 pt-4" aria-label="Primary">
            {views.map((view) => {
              const Icon = view.icon;
              return (
                <button
                  key={view.id}
                  type="button"
                  title={view.label}
                  onClick={() => setView(view.id)}
                  className={clsx(
                    "flex h-11 w-11 items-center justify-center rounded-lg border transition",
                    activeView === view.id
                      ? "border-[#18c6b8]/50 bg-[#18c6b8]/15 text-[#18c6b8] shadow-[0_0_28px_rgba(24,198,184,0.24)]"
                      : "border-transparent text-white/55 hover:border-white/20 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </button>
              );
            })}
          </nav>
          <ShieldCheck className="h-5 w-5 text-[#51d087]" aria-label="Secure" />
        </div>
      </aside>

      <section className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-col gap-6 px-4 py-4 sm:px-6 lg:px-8 xl:pl-[108px]">
        <TopBar
          activeView={activeView}
          dataSource={dataSource}
          setActiveView={setView}
          onRefresh={refresh}
          lastRefreshed={lastRefreshed}
          soundEnabled={soundEnabled}
          setSoundEnabled={(next) => {
            setSoundEnabled(next);
            if (next) {
              playSound("success");
            }
          }}
        />

        {!data ? (
          <LoadingState />
        ) : (
          <>
            <CommandHero
              data={data}
              dataSource={dataSource}
              activeView={activeView}
              onAsk={() => void handleAsk()}
              onUploadSample={validateSampleCsv}
              onOpenView={setView}
            />

            <motion.div
              key={activeView}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
            >
              {activeView === "executive" && <ExecutiveView data={data} />}
              {activeView === "forecast" && <ForecastView data={data} />}
              {activeView === "inventory" && <InventoryView data={data} />}
              {activeView === "data" && (
                <DataOpsView
                  selectedFile={selectedFile}
                  setSelectedFile={setSelectedFile}
                  uploadResult={uploadResult}
                  uploadError={uploadError}
                  isUploading={isUploading}
                  onUpload={() => void handleUpload()}
                  onSample={validateSampleCsv}
                  onDownload={downloadSampleCsv}
                  dataSource={dataSource}
                  integrationStatus={integrationStatus}
                />
              )}
              {activeView === "insights" && (
                <InsightsView
                  question={question}
                  setQuestion={setQuestion}
                  insight={insight}
                  data={data}
                  isAsking={isAsking}
                  onAsk={(nextQuestion) => void handleAsk(nextQuestion)}
                />
              )}
            </motion.div>

            <Storytelling data={data} />
          </>
        )}
      </section>
    </main>
  );
}

function TopBar({
  activeView,
  dataSource,
  setActiveView,
  onRefresh,
  lastRefreshed,
  soundEnabled,
  setSoundEnabled,
}: {
  activeView: View;
  dataSource: DataSource;
  setActiveView: (view: View) => void;
  onRefresh: () => void;
  lastRefreshed: string;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}) {
  return (
    <header className="sticky top-4 z-30 flex flex-col gap-4 rounded-lg border border-white/15 bg-white/10 px-4 py-3 shadow-[0_18px_60px_rgba(0,0,0,0.24)] backdrop-blur-2xl lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
          <span>Retail command fabric</span>
          <span className="h-1 w-1 rounded-full bg-white/35" />
          <span>{dataSource === "live-api" ? "Live API connected" : "Fallback demo data"}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          <h1 className="text-2xl font-semibold leading-tight text-white sm:text-3xl">
            AI Retail Intelligence
          </h1>
          <span className="mb-1 rounded-md border border-[#51d087]/30 bg-[#51d087]/10 px-2 py-1 text-xs font-medium text-[#9ff0bc]">
            Business Executive
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="grid grid-cols-5 rounded-lg border border-white/15 bg-black/20 p-1 shadow-sm">
          {views.map((view) => {
            const Icon = view.icon;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => setActiveView(view.id)}
                className={clsx(
                  "flex min-h-10 min-w-0 items-center justify-center gap-2 rounded-md px-2 text-sm font-medium transition sm:px-3",
                  activeView === view.id
                    ? "bg-white text-[#071013] shadow-[0_0_24px_rgba(255,255,255,0.18)]"
                    : "text-white/60 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                <span className="hidden sm:inline">{view.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <IconButton
            label={soundEnabled ? "Sound on" : "Sound off"}
            icon={soundEnabled ? Volume2 : VolumeX}
            onClick={() => setSoundEnabled(!soundEnabled)}
            active={soundEnabled}
          />
          <button
            type="button"
            onClick={onRefresh}
            className="flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 text-sm font-medium text-white shadow-sm transition hover:border-[#18c6b8]/50 hover:text-[#9af4ec]"
          >
            <RefreshCcw className="h-4 w-4" aria-hidden />
            <span>{lastRefreshed}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function CommandHero({
  data,
  dataSource,
  activeView,
  onAsk,
  onUploadSample,
  onOpenView,
}: {
  data: PlatformData;
  dataSource: DataSource;
  activeView: View;
  onAsk: () => void;
  onUploadSample: () => void;
  onOpenView: (view: View) => void;
}) {
  const revenue = data.dashboard.kpis.find((kpi) => kpi.label === "Revenue") ?? data.dashboard.kpis[0];
  const critical = data.inventory.filter((alert) => alert.severity === "critical").length;
  const high = data.anomalies.filter((anomaly) => anomaly.severity === "high").length;
  const bestRegion = data.dashboard.regional_performance[0];

  return (
    <section className="grid min-h-[500px] items-center gap-5 pt-2 lg:grid-cols-[1.18fr_0.82fr]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="rounded-lg border border-white/15 bg-white/10 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.28)] backdrop-blur-2xl sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <StatusPill
            icon={dataSource === "live-api" ? CheckCircle2 : AlertTriangle}
            label={dataSource === "live-api" ? "API live" : "Demo fallback"}
            tone={dataSource === "live-api" ? "green" : "amber"}
          />
          <StatusPill icon={Activity} label={`${data.dashboard.revenue_trend.at(-1)?.orders.toLocaleString("en-IN") ?? 0} orders today`} tone="teal" />
          <StatusPill icon={Gauge} label={`${Math.round(data.forecast.confidence * 100)}% confidence`} tone="blue" />
        </div>

        <div className="grid gap-5 xl:grid-cols-[0.95fr_1.05fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9af4ec]">
              Live operating layer
            </p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold leading-[1.08] text-white sm:text-4xl xl:text-5xl">
              Intelligent retail cockpit.
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-7 text-white/70">
              Revenue movement, region performance, replenishment risk, and AI explanations are connected to the same backend contracts.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onAsk}
                className="flex min-h-11 items-center gap-2 rounded-lg bg-[#18c6b8] px-4 text-sm font-semibold text-[#041113] shadow-[0_0_36px_rgba(24,198,184,0.32)] transition hover:bg-[#9af4ec]"
              >
                <Sparkles className="h-4 w-4" aria-hidden />
                Ask AI
              </button>
              <button
                type="button"
                onClick={onUploadSample}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition hover:border-[#f2b84b]/60 hover:text-[#ffd88a]"
              >
                <Play className="h-4 w-4" aria-hidden />
                Validate Sample CSV
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <HeroMetric kpi={revenue} icon={CircleDollarSign} />
            <HeroMetric
              kpi={{
                label: "Top Region",
                value: bestRegion?.revenue ?? 0,
                unit: "currency",
                delta: bestRegion?.growth ?? 0,
                direction: (bestRegion?.growth ?? 0) >= 0 ? "up" : "down",
              }}
              icon={Globe2}
              detail={bestRegion?.region}
            />
            <MiniSignal icon={AlertTriangle} label="Risk Queue" value={`${critical} stock alerts, ${high} anomalies`} tone="rose" />
            <MiniSignal icon={PackageCheck} label="Active Workspace" value={views.find((view) => view.id === activeView)?.label ?? "Command"} tone="teal" />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 28 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.72, ease: "easeOut", delay: 0.12 }}
        className="grid gap-4"
      >
        <Panel title="Operations Pulse" icon={Radio}>
          <div className="grid gap-3">
            <PulseRow
              icon={Building2}
              label="Regional leader"
              value={bestRegion?.region ?? "Live"}
              detail={`${bestRegion?.growth ?? 0}% revenue growth`}
              onClick={() => onOpenView("executive")}
            />
            <PulseRow
              icon={TrendingUp}
              label="Demand model"
              value={data.forecast.model}
              detail={`${data.forecast.horizon_days} day planning horizon`}
              onClick={() => onOpenView("forecast")}
            />
            <PulseRow
              icon={Warehouse}
              label="Replenishment"
              value={`${critical} critical`}
              detail="Sorted by lead-time coverage"
              onClick={() => onOpenView("inventory")}
            />
          </div>
        </Panel>
      </motion.div>
    </section>
  );
}

function ExecutiveView({ data }: { data: PlatformData }) {
  return (
    <div className="grid gap-5">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {data.dashboard.kpis.map((kpi, index) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: index * 0.04 }}
          >
            <KpiTile kpi={kpi} />
          </motion.div>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.45fr_0.95fr]">
        <Panel title="Revenue and Profit" icon={CircleDollarSign}>
          <div className="h-[340px]">
            <RevenueChart data={data.dashboard.revenue_trend} />
          </div>
        </Panel>
        <Panel title="Regional Performance" icon={Building2}>
          <div className="h-[340px]">
            <RegionBar data={data.dashboard.regional_performance} />
          </div>
        </Panel>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1fr_0.72fr]">
        <Panel title="Product Leaderboard" icon={ShoppingCart}>
          <ProductTable products={data.dashboard.top_products} />
        </Panel>
        <Panel title="Category Mix" icon={Database}>
          <div className="h-[320px]">
            <CategoryDonut data={data.dashboard.category_mix} />
          </div>
        </Panel>
      </section>
    </div>
  );
}

function ForecastView({ data }: { data: PlatformData }) {
  const combined = useMemo(() => {
    const history = data.forecast.history.map((point) => ({ ...point, type: "history" }));
    const forecast = data.forecast.forecast.map((point) => ({ ...point, type: "forecast" }));
    return [...history, ...forecast];
  }, [data.forecast]);

  return (
    <div className="grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
      <Panel title="Demand Forecast" icon={TrendingUp}>
        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <MetricPill label="Scope" value={data.forecast.product_id ?? "All products"} />
          <MetricPill label="Model" value={data.forecast.model} />
          <MetricPill label="Horizon" value={`${data.forecast.horizon_days} days`} />
        </div>
        <div className="h-[480px]">
          <ForecastChart data={combined} />
        </div>
      </Panel>
      <Panel title="Planning Console" icon={Boxes}>
        <div className="grid gap-3">
          <PlanningNote
            title="Confidence band"
            body="Procurement uses the upper bound for volatile SKUs and the predicted line for stable grocery demand."
          />
          <PlanningNote
            title="Promotion sensitivity"
            body="Electronics and Fashion forecasts carry stronger weekly swings during discount windows."
          />
          <PlanningNote
            title="Model upgrade path"
            body="Prophet, XGBoost, and MLflow can replace the baseline model behind the same API contract."
          />
        </div>
      </Panel>
    </div>
  );
}

function InventoryView({ data }: { data: PlatformData }) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
      <Panel title="Inventory Control Tower" icon={Warehouse}>
        <InventoryTable alerts={data.inventory} />
      </Panel>
      <Panel title="Anomaly Feed" icon={AlertTriangle}>
        <AnomalyFeed anomalies={data.anomalies} />
      </Panel>
    </div>
  );
}

function DataOpsView({
  selectedFile,
  setSelectedFile,
  uploadResult,
  uploadError,
  isUploading,
  onUpload,
  onSample,
  onDownload,
  dataSource,
  integrationStatus,
}: {
  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  uploadResult: UploadResult | null;
  uploadError: string | null;
  isUploading: boolean;
  onUpload: () => void;
  onSample: () => void;
  onDownload: () => void;
  dataSource: DataSource;
  integrationStatus: IntegrationStatus | null;
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Retail Data Ingestion" icon={FileUp}>
        <div className="grid gap-4">
          <label className="group flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-white/20 bg-white/[0.07] px-4 text-center transition hover:border-[#18c6b8]/50 hover:bg-[#18c6b8]/10">
            <UploadCloud className="mb-3 h-8 w-8 text-[#9af4ec]" aria-hidden />
            <span className="text-base font-semibold text-white">
              {selectedFile ? selectedFile.name : "Drop in a sales CSV"}
            </span>
            <span className="mt-2 max-w-md text-sm leading-6 text-white/60">
              Required columns: order_id, order_date, product_id, region, units_sold, unit_price.
            </span>
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onUpload}
              disabled={isUploading}
              className="flex min-h-11 items-center gap-2 rounded-lg bg-[#18c6b8] px-4 text-sm font-semibold text-[#041113] shadow-[0_0_32px_rgba(24,198,184,0.28)] transition hover:bg-[#9af4ec] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FileCheck2 className="h-4 w-4" aria-hidden />
              {isUploading ? "Validating" : "Validate CSV"}
            </button>
            <button
              type="button"
              onClick={onSample}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition hover:border-[#f2b84b]/60 hover:text-[#ffd88a]"
            >
              <Play className="h-4 w-4" aria-hidden />
              Run Sample
            </button>
            <button
              type="button"
              onClick={onDownload}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition hover:border-[#6da7ff]/60 hover:text-[#b7d4ff]"
            >
              <Download className="h-4 w-4" aria-hidden />
              Sample CSV
            </button>
          </div>
          <UploadOutcome result={uploadResult} error={uploadError} />
        </div>
      </Panel>

      <Panel title="Pipeline Status" icon={Database}>
        <div className="grid gap-3">
          <ContextRow
            label="API mode"
            value={dataSource === "live-api" ? "Connected" : "Fallback"}
            detail={dataSource === "live-api" ? "Protected backend routes are responding." : "Frontend is rendering local mock data."}
          />
          <ContextRow
            label="Company DB"
            value={integrationStatus?.database_configured ? "Configured" : "Not connected"}
            detail={integrationStatus?.database_configured ? "DATABASE_URL is present." : "Set DATABASE_URL with a read-only company database user."}
          />
          <ContextRow
            label="Schema mapping"
            value={integrationStatus?.mapping_configured ? "Ready" : "Mapping needed"}
            detail={integrationStatus?.mapping_configured ? integrationStatus.mapping_path : "Copy config/source_mappings.example.yaml to config/source_mappings.yaml."}
          />
          <ContextRow label="Validation" value="Schema checks" detail="Missing columns and bad numeric rows are rejected." />
          <ContextRow label="Warehouse grain" value="Product-region-day" detail="Sales, inventory, customer, location, and time facts." />
          <ContextRow
            label="Canonical tables"
            value={`${integrationStatus?.canonical_tables.length ?? 6} tables`}
            detail="sales, inventory, customer, product, location, and time."
          />
        </div>
      </Panel>
    </div>
  );
}

function InsightsView({
  question,
  setQuestion,
  insight,
  data,
  isAsking,
  onAsk,
}: {
  question: string;
  setQuestion: (question: string) => void;
  insight: InsightResponse | null;
  data: PlatformData;
  isAsking: boolean;
  onAsk: (question?: string) => void;
}) {
  const prompts = [
    "Why did sales decrease in Kolkata?",
    "Which products need restocking?",
    "Which region generated maximum profit?",
  ];

  return (
    <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <Panel title="Conversational Analytics" icon={Bot}>
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            onAsk(question);
          }}
        >
          <label className="sr-only" htmlFor="business-question">
            Business question
          </label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
            <input
              id="business-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              className="min-h-12 w-full rounded-lg border border-white/15 bg-black/20 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-[#18c6b8] focus:ring-4 focus:ring-[#18c6b8]/10"
              placeholder="Ask about revenue, inventory, churn, returns, or forecasts"
            />
          </div>
          <button
            type="submit"
            disabled={isAsking}
            className="flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#18c6b8] px-5 text-sm font-semibold text-[#041113] transition hover:bg-[#9af4ec] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="h-4 w-4" aria-hidden />
            {isAsking ? "Analyzing" : "Ask"}
          </button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onAsk(prompt)}
              className="rounded-md border border-white/15 bg-white/[0.07] px-3 py-2 text-xs font-semibold text-white/72 transition hover:border-[#c08bff]/60 hover:text-white"
            >
              {prompt}
            </button>
          ))}
        </div>
        <div className="mt-5">
          <InsightResult insight={insight} />
        </div>
      </Panel>

      <Panel title="Decision Context" icon={UploadCloud}>
        <div className="grid gap-3">
          <ContextRow
            label="Latest revenue"
            value={formatValue(data.dashboard.kpis[0].value, "currency")}
            detail={`${data.dashboard.kpis[0].delta}% vs previous period`}
          />
          <ContextRow
            label="Inventory risk"
            value={`${data.inventory.filter((alert) => alert.severity === "critical").length} critical`}
            detail="Lead-time coverage below threshold"
          />
          <ContextRow
            label="Anomalies"
            value={`${data.anomalies.length} active`}
            detail={data.anomalies[0]?.entity ?? "No high-signal anomaly"}
          />
          <ContextRow
            label="Data ingestion"
            value="CSV endpoint ready"
            detail="Schema validation and rejected-row reporting enabled"
          />
        </div>
      </Panel>
    </div>
  );
}

function Storytelling({ data }: { data: PlatformData }) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progressHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const topProduct = data.dashboard.top_products[0];

  return (
    <section ref={ref} className="relative mt-8 grid gap-6 pb-16 pt-8 lg:grid-cols-[0.7fr_1fr]">
      <div className="lg:sticky lg:top-32 lg:h-fit">
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#9af4ec]">
          Operating narrative
        </p>
        <h2 className="mt-3 max-w-xl text-3xl font-semibold leading-tight text-white sm:text-4xl">
          From raw orders to boardroom decisions.
        </h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-white/60">
          {topProduct?.product_name ?? "Top products"} and regional demand patterns move through a single intelligence loop before recommendations reach teams.
        </p>
      </div>
      <div className="relative pl-6">
        <div className="absolute left-0 top-0 h-full w-px bg-white/10" />
        <motion.div className="absolute left-0 top-0 w-px bg-[#18c6b8]" style={{ height: progressHeight }} />
        <div className="grid gap-5">
          {storyChapters.map((chapter, index) => {
            const Icon = chapter.icon;
            return (
              <motion.article
                key={chapter.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                className="rounded-lg border border-white/15 bg-white/10 p-5 shadow-[0_18px_70px_rgba(0,0,0,0.2)] backdrop-blur-2xl"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#9af4ec]">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="text-lg font-semibold text-white">{chapter.title}</h3>
                <p className="mt-2 text-sm leading-7 text-white/65">{chapter.body}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function KpiTile({ kpi }: { kpi: KpiCard }) {
  const positive = kpi.direction === "up";
  const neutral = kpi.direction === "flat";
  return (
    <article className="min-h-[132px] rounded-lg border border-white/15 bg-white/10 p-4 shadow-[0_16px_60px_rgba(0,0,0,0.2)] backdrop-blur-xl">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-white/60">{kpi.label}</p>
        <span
          className={clsx(
            "rounded-md px-2 py-1 text-xs font-semibold",
            neutral
              ? "bg-white/10 text-white/60"
              : positive
                ? "bg-[#51d087]/15 text-[#9ff0bc]"
                : "bg-[#ff5d7a]/15 text-[#ffb3c1]",
          )}
        >
          {kpi.delta > 0 ? "+" : ""}
          {kpi.delta}%
        </span>
      </div>
      <p className="mt-5 break-words text-2xl font-semibold leading-tight text-white">
        {formatValue(kpi.value, kpi.unit)}
      </p>
    </article>
  );
}

function HeroMetric({
  kpi,
  icon: Icon,
  detail,
}: {
  kpi: KpiCard;
  icon: ElementType;
  detail?: string;
}) {
  return (
    <article className="rounded-lg border border-white/15 bg-black/20 p-4 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#9af4ec]">
          <Icon className="h-4 w-4" aria-hidden />
        </div>
        <span className={clsx("rounded-md px-2 py-1 text-xs font-semibold", kpi.direction === "down" ? "bg-[#ff5d7a]/15 text-[#ffb3c1]" : "bg-[#51d087]/15 text-[#9ff0bc]")}>
          {kpi.delta > 0 ? "+" : ""}
          {kpi.delta}%
        </span>
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{kpi.label}</p>
      <p className="mt-2 break-words text-2xl font-semibold text-white">{detail ?? formatValue(kpi.value, kpi.unit)}</p>
      {detail && <p className="mt-1 text-sm text-white/60">{formatValue(kpi.value, kpi.unit)}</p>}
    </article>
  );
}

function Panel({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: ElementType;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-white/15 bg-white/10 p-4 shadow-[0_22px_80px_rgba(0,0,0,0.24)] backdrop-blur-2xl sm:p-5">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10">
          <Icon className="h-4 w-4 text-[#9af4ec]" aria-hidden />
        </div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function StatusPill({
  icon: Icon,
  label,
  tone,
}: {
  icon: ElementType;
  label: string;
  tone: "green" | "amber" | "teal" | "blue";
}) {
  const tones = {
    green: "border-[#51d087]/30 bg-[#51d087]/10 text-[#9ff0bc]",
    amber: "border-[#f2b84b]/35 bg-[#f2b84b]/10 text-[#ffd88a]",
    teal: "border-[#18c6b8]/30 bg-[#18c6b8]/10 text-[#9af4ec]",
    blue: "border-[#6da7ff]/30 bg-[#6da7ff]/10 text-[#b7d4ff]",
  };
  return (
    <span className={clsx("inline-flex min-h-8 items-center gap-2 rounded-lg border px-3 text-xs font-semibold", tones[tone])}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {label}
    </span>
  );
}

function MiniSignal({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: ElementType;
  label: string;
  value: string;
  tone: "teal" | "rose";
}) {
  return (
    <article className="rounded-lg border border-white/15 bg-black/20 p-4 backdrop-blur-xl">
      <div className={clsx("mb-4 flex h-9 w-9 items-center justify-center rounded-lg border", tone === "rose" ? "border-[#ff5d7a]/30 bg-[#ff5d7a]/10 text-[#ffb3c1]" : "border-[#18c6b8]/30 bg-[#18c6b8]/10 text-[#9af4ec]")}>
        <Icon className="h-4 w-4" aria-hidden />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </article>
  );
}

function PulseRow({
  icon: Icon,
  label,
  value,
  detail,
  onClick,
}: {
  icon: ElementType;
  label: string;
  value: string;
  detail: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[92px] items-center gap-3 rounded-lg border border-white/15 bg-black/20 px-4 text-left transition hover:border-[#18c6b8]/40 hover:bg-[#18c6b8]/10"
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-[#9af4ec]">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{label}</span>
        <span className="mt-1 block truncate text-base font-semibold text-white">{value}</span>
        <span className="mt-1 block text-sm text-white/60">{detail}</span>
      </span>
    </button>
  );
}

function IconButton({
  label,
  icon: Icon,
  onClick,
  active,
}: {
  label: string;
  icon: ElementType;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={clsx(
        "flex h-10 w-10 items-center justify-center rounded-lg border transition",
        active
          ? "border-[#18c6b8]/40 bg-[#18c6b8]/10 text-[#9af4ec]"
          : "border-white/15 bg-white/10 text-white/60 hover:text-white",
      )}
    >
      <Icon className="h-4 w-4" aria-hidden />
    </button>
  );
}

function RevenueChart({ data }: { data: PlatformData["dashboard"]["revenue_trend"] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
        <CartesianGrid stroke="rgba(255,255,255,0.10)" vertical={false} />
        <XAxis dataKey="date" tickFormatter={(value) => shortDate(String(value))} tickLine={false} axisLine={false} minTickGap={24} tick={{ fill: "rgba(248,251,247,0.62)", fontSize: 12 }} />
        <YAxis tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} axisLine={false} width={72} tick={{ fill: "rgba(248,251,247,0.62)", fontSize: 12 }} />
        <Tooltip formatter={(value) => compactCurrency(Number(value))} labelFormatter={(value) => shortDate(String(value))} contentStyle={tooltipStyle} />
        <Legend />
        <Area type="monotone" dataKey="revenue" stroke="#18c6b8" fill="#18c6b8" fillOpacity={0.22} strokeWidth={2.4} />
        <Area type="monotone" dataKey="profit" stroke="#51d087" fill="#51d087" fillOpacity={0.16} strokeWidth={2.2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RegionBar({ data }: { data: RegionMetric[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data.slice(0, 8)} layout="vertical" margin={{ top: 8, right: 8, left: 18, bottom: 8 }}>
        <CartesianGrid stroke="rgba(255,255,255,0.10)" horizontal={false} />
        <XAxis type="number" tickFormatter={(value) => compactCurrency(Number(value))} tickLine={false} axisLine={false} tick={{ fill: "rgba(248,251,247,0.62)", fontSize: 12 }} />
        <YAxis type="category" dataKey="region" tickLine={false} axisLine={false} width={82} tick={{ fill: "rgba(248,251,247,0.70)", fontSize: 12 }} />
        <Tooltip formatter={(value) => compactCurrency(Number(value))} contentStyle={tooltipStyle} />
        <Bar dataKey="revenue" radius={[0, 6, 6, 0]} fill="#6da7ff" />
      </BarChart>
    </ResponsiveContainer>
  );
}

function CategoryDonut({ data }: { data: PlatformData["dashboard"]["category_mix"] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="share"
          nameKey="category"
          innerRadius="56%"
          outerRadius="82%"
          paddingAngle={2}
          strokeWidth={0}
        >
          {data.map((entry, index) => (
            <Cell key={entry.category} fill={palette[index % palette.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `${Number(value).toFixed(1)}%`} contentStyle={tooltipStyle} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

function ForecastChart({ data }: { data: (ForecastPoint & { type: string })[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
        <CartesianGrid stroke="rgba(255,255,255,0.10)" vertical={false} />
        <XAxis dataKey="date" tickFormatter={(value) => shortDate(String(value))} tickLine={false} axisLine={false} minTickGap={26} tick={{ fill: "rgba(248,251,247,0.62)", fontSize: 12 }} />
        <YAxis tickLine={false} axisLine={false} width={58} tick={{ fill: "rgba(248,251,247,0.62)", fontSize: 12 }} />
        <Tooltip labelFormatter={(value) => shortDate(String(value))} contentStyle={tooltipStyle} />
        <Legend />
        <Line type="monotone" dataKey="upper_bound" stroke="#6da7ff" strokeWidth={1.5} strokeDasharray="4 5" dot={false} />
        <Line type="monotone" dataKey="lower_bound" stroke="#6da7ff" strokeWidth={1.5} strokeDasharray="4 5" dot={false} />
        <Area type="monotone" dataKey="predicted_units" stroke="#18c6b8" fill="#18c6b8" fillOpacity={0.14} strokeWidth={2.8} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

function ProductTable({ products }: { products: ProductMetric[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-[0.18em] text-white/50">
            <th className="py-3 pr-4 font-semibold">Product</th>
            <th className="py-3 pr-4 font-semibold">Category</th>
            <th className="py-3 pr-4 font-semibold">Revenue</th>
            <th className="py-3 pr-4 font-semibold">Units</th>
            <th className="py-3 pr-4 font-semibold">Margin</th>
            <th className="py-3 font-semibold">Returns</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.product_id} className="border-b border-white/10 last:border-0">
              <td className="py-3 pr-4 font-semibold text-white">{product.product_name}</td>
              <td className="py-3 pr-4 text-white/60">{product.category}</td>
              <td className="py-3 pr-4 text-white/80">{compactCurrency(product.revenue)}</td>
              <td className="py-3 pr-4 text-white/80">{product.units_sold.toLocaleString("en-IN")}</td>
              <td className="py-3 pr-4 text-white/80">{product.gross_margin}%</td>
              <td className="py-3 text-white/80">{product.return_rate}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InventoryTable({ alerts }: { alerts: InventoryAlert[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-[0.18em] text-white/50">
            <th className="py-3 pr-4 font-semibold">SKU</th>
            <th className="py-3 pr-4 font-semibold">Region</th>
            <th className="py-3 pr-4 font-semibold">Stock</th>
            <th className="py-3 pr-4 font-semibold">Demand</th>
            <th className="py-3 pr-4 font-semibold">Cover</th>
            <th className="py-3 pr-4 font-semibold">Reorder</th>
            <th className="py-3 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {alerts.map((alert) => (
            <tr key={`${alert.product_id}-${alert.region}`} className="border-b border-white/10 last:border-0">
              <td className="py-3 pr-4">
                <p className="font-semibold text-white">{alert.product_name}</p>
                <p className="text-xs text-white/50">{alert.product_id}</p>
              </td>
              <td className="py-3 pr-4 text-white/78">{alert.region}</td>
              <td className="py-3 pr-4 text-white/78">{alert.current_stock.toLocaleString("en-IN")}</td>
              <td className="py-3 pr-4 text-white/78">{alert.forecast_daily_demand.toLocaleString("en-IN")}/d</td>
              <td className="py-3 pr-4 text-white/78">{alert.days_of_cover}d</td>
              <td className="py-3 pr-4 text-white/78">{alert.recommended_reorder_quantity.toLocaleString("en-IN")}</td>
              <td className="py-3">
                <SeverityBadge severity={alert.severity} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AnomalyFeed({ anomalies }: { anomalies: Anomaly[] }) {
  return (
    <div className="grid gap-3">
      {anomalies.slice(0, 8).map((anomaly) => (
        <article key={anomaly.id} className="rounded-lg border border-white/15 bg-black/20 p-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">{anomaly.entity}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/50">{anomaly.anomaly_type}</p>
            </div>
            <span
              className={clsx(
                "rounded-md px-2 py-1 text-xs font-semibold capitalize",
                anomaly.severity === "high"
                  ? "bg-[#ff5d7a]/15 text-[#ffb3c1]"
                  : anomaly.severity === "medium"
                    ? "bg-[#f2b84b]/15 text-[#ffd88a]"
                    : "bg-white/10 text-white/60",
              )}
            >
              {anomaly.severity}
            </span>
          </div>
          <p className="mt-3 text-sm leading-6 text-white/70">{anomaly.explanation}</p>
        </article>
      ))}
    </div>
  );
}

function InsightResult({ insight }: { insight: InsightResponse | null }) {
  if (!insight) {
    return (
      <div className="rounded-lg border border-dashed border-white/20 bg-black/20 p-5 text-sm leading-6 text-white/60">
        Ask a business question to generate an executive explanation, supporting metrics, and recommended actions.
      </div>
    );
  }
  return (
    <div className="grid gap-4">
      <div className="rounded-lg border border-[#c08bff]/30 bg-[#c08bff]/10 p-4">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#dbc1ff]">
          <Sparkles className="h-4 w-4" aria-hidden />
          {Math.round(insight.confidence * 100)}% confidence
        </div>
        <p className="text-base leading-7 text-white">{insight.answer}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold text-white">Supporting Metrics</h3>
          <ul className="grid gap-2 text-sm text-white/70">
            {insight.supporting_metrics.map((metric) => (
              <li key={metric} className="rounded-md border border-white/10 bg-white/[0.07] px-3 py-2">
                {metric}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold text-white">Recommended Actions</h3>
          <ul className="grid gap-2 text-sm text-white/70">
            {insight.recommended_actions.map((action) => (
              <li key={action} className="rounded-md border border-white/10 bg-white/[0.07] px-3 py-2">
                {action}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function UploadOutcome({ result, error }: { result: UploadResult | null; error: string | null }) {
  if (error) {
    return (
      <div className="rounded-lg border border-[#ff5d7a]/30 bg-[#ff5d7a]/10 p-4 text-sm text-[#ffb3c1]">
        {error}
      </div>
    );
  }
  if (!result) {
    return (
      <div className="rounded-lg border border-white/10 bg-black/20 p-4 text-sm leading-6 text-white/60">
        Uploaded files are validated before they enter the analytics pipeline.
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-[#51d087]/30 bg-[#51d087]/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{result.filename}</p>
          <p className="mt-1 text-sm text-white/60">Schema status: {result.schema_status}</p>
        </div>
        <span className="rounded-md bg-[#51d087]/15 px-3 py-1 text-sm font-semibold text-[#9ff0bc]">
          {result.accepted_rows} accepted
        </span>
      </div>
      {result.warnings.length > 0 && (
        <ul className="mt-3 grid gap-2 text-sm text-[#ffd88a]">
          {result.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
      {result.rejected_rows > 0 && (
        <p className="mt-3 text-sm text-[#ffb3c1]">{result.rejected_rows} rows rejected.</p>
      )}
    </div>
  );
}

function SeverityBadge({ severity }: { severity: InventoryAlert["severity"] }) {
  return (
    <span
      className={clsx(
        "inline-flex min-w-[78px] justify-center rounded-md px-2 py-1 text-xs font-semibold capitalize",
        severity === "critical"
          ? "bg-[#ff5d7a]/15 text-[#ffb3c1]"
          : severity === "warning"
            ? "bg-[#f2b84b]/15 text-[#ffd88a]"
            : "bg-[#51d087]/15 text-[#9ff0bc]",
      )}
    >
      {severity}
    </span>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/15 bg-black/20 px-3 py-2">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function PlanningNote({ title, body }: { title: string; body: string }) {
  return (
    <article className="rounded-lg border border-white/15 bg-black/20 p-4">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/70">{body}</p>
    </article>
  );
}

function ContextRow({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-lg border border-white/15 bg-black/20 p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
      <p className="mt-1 text-sm text-white/60">{detail}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="grid gap-4 pt-20">
      <div className="h-40 animate-pulse rounded-lg border border-white/15 bg-white/10" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-[420px] animate-pulse rounded-lg border border-white/15 bg-white/10" />
        <div className="h-[420px] animate-pulse rounded-lg border border-white/15 bg-white/10" />
      </div>
    </div>
  );
}

const tooltipStyle = {
  background: "rgba(7, 16, 19, 0.88)",
  border: "1px solid rgba(255, 255, 255, 0.16)",
  borderRadius: "8px",
  color: "#f8fbf7",
  boxShadow: "0 18px 60px rgba(0,0,0,0.28)",
};

function useActionSound(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null);

  return (kind: "navigate" | "refresh" | "ask" | "success" | "alert" | "upload") => {
    if (!enabled || typeof window === "undefined") {
      return;
    }
    const context = contextRef.current ?? new AudioContext();
    contextRef.current = context;
    void context.resume();

    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    const frequencies = {
      navigate: [380, 520],
      refresh: [260, 420],
      ask: [520, 780],
      success: [620, 940],
      alert: [180, 120],
      upload: [320, 680],
    } satisfies Record<typeof kind, [number, number]>;

    oscillator.type = kind === "alert" ? "sawtooth" : "sine";
    oscillator.frequency.setValueAtTime(frequencies[kind][0], now);
    oscillator.frequency.exponentialRampToValueAtTime(frequencies[kind][1], now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "alert" ? 0.045 : 0.028, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
  };
}

