import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CalendarCheck,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import StatusBadge from "../components/StatusBadge";
import {
  useAppointments,
  useConsultations,
  useDashboardStats,
} from "../hooks/useQueries";
import { isToday, nsToDateStr } from "../types";
import type { Page } from "../types";

const MONTHLY_DATA = [
  { month: "Oct", patients: 48 },
  { month: "Nov", patients: 62 },
  { month: "Dec", patients: 55 },
  { month: "Jan", patients: 70 },
  { month: "Feb", patients: 83 },
  { month: "Mar", patients: 91 },
  { month: "Apr", patients: 78 },
];

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: appointments = [] } = useAppointments();
  const { data: consultations = [] } = useConsultations();

  const todaysAppointments = appointments.filter((a) => isToday(a.date));
  const recentConsultations = [...consultations]
    .sort((a, b) => Number(b.date) - Number(a.date))
    .slice(0, 5);

  const kpiCards = [
    {
      title: "Total Patients",
      value: statsLoading ? null : Number(stats?.totalPatients ?? 0),
      icon: Users,
      color: "bg-pink-100 text-pink-600",
      delta: "+12% this month",
    },
    {
      title: "Today's Appointments",
      value: statsLoading ? null : Number(stats?.todaysAppointments ?? 0),
      icon: CalendarCheck,
      color: "bg-blue-100 text-blue-600",
      delta: `${todaysAppointments.length} scheduled`,
    },
    {
      title: "Pending Appointments",
      value: statsLoading ? null : Number(stats?.pendingAppointments ?? 0),
      icon: Clock,
      color: "bg-amber-100 text-amber-600",
      delta: "Awaiting confirmation",
    },
    {
      title: "Total Revenue",
      value: statsLoading
        ? null
        : `Rs. ${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: DollarSign,
      color: "bg-green-100 text-green-600",
      delta: "All time revenue",
    },
  ];

  return (
    <section data-ocid="dashboard.section">
      {/* Welcome heading */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-foreground">
          Welcome to Barote Hospital Dashboard
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="shadow-card border-0">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center ${card.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                {card.value === null ? (
                  <Skeleton className="h-8 w-20 mb-1" />
                ) : (
                  <p className="text-2xl font-bold text-foreground">
                    {card.value}
                  </p>
                )}
                <p className="text-xs font-medium text-foreground mt-0.5">
                  {card.title}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {card.delta}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Today's schedule */}
        <Card className="shadow-card border-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center justify-between">
              Today's Schedule
              <button
                type="button"
                className="text-xs font-normal text-pink-500 hover:underline"
                onClick={() => onNavigate("appointments")}
              >
                View all
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {todaysAppointments.length === 0 ? (
              <div
                data-ocid="dashboard.appointments.empty_state"
                className="px-4 pb-4 text-center text-sm text-muted-foreground py-6"
              >
                No appointments scheduled for today.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                        Patient
                      </th>
                      <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                        Time
                      </th>
                      <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {todaysAppointments.slice(0, 5).map((apt, idx) => (
                      <tr
                        key={String(apt.id)}
                        className="border-b border-border/50 last:border-0"
                        data-ocid={`dashboard.appointments.item.${idx + 1}`}
                      >
                        <td className="px-4 py-2.5 font-medium text-foreground">
                          {apt.patientName}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          {apt.time}
                        </td>
                        <td className="px-4 py-2.5">
                          <StatusBadge status={apt.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Patient trend chart */}
        <Card className="shadow-card border-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-500" />
              Patient Statistics (Monthly)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart
                data={MONTHLY_DATA}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    fontSize: 11,
                    borderRadius: 8,
                    border: "1px solid #eee",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="patients"
                  stroke="#4A78A8"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#4A78A8" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent consultations */}
      <Card className="shadow-card border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            Recent Consultations
            <button
              type="button"
              className="text-xs font-normal text-pink-500 hover:underline"
              onClick={() => onNavigate("consultations")}
            >
              View all
            </button>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recentConsultations.length === 0 ? (
            <div
              data-ocid="dashboard.consultations.empty_state"
              className="px-4 pb-4 text-center text-sm text-muted-foreground py-6"
            >
              No consultations yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                      Patient
                    </th>
                    <th className="text-left px-4 py-2 text-muted-foreground font-medium hidden sm:table-cell">
                      Doctor
                    </th>
                    <th className="text-left px-4 py-2 text-muted-foreground font-medium hidden md:table-cell">
                      Diagnosis
                    </th>
                    <th className="text-left px-4 py-2 text-muted-foreground font-medium">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {recentConsultations.map((c, idx) => (
                    <tr
                      key={String(c.id)}
                      className="border-b border-border/50 last:border-0"
                      data-ocid={`dashboard.consultations.item.${idx + 1}`}
                    >
                      <td className="px-4 py-2.5 font-medium text-foreground">
                        {c.patientName}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden sm:table-cell">
                        {c.doctorName}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground hidden md:table-cell max-w-[200px] truncate">
                        {c.diagnosis}
                      </td>
                      <td className="px-4 py-2.5 text-muted-foreground">
                        {nsToDateStr(c.date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
