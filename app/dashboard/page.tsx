'use client';

import { memo, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { getDashboardStats } from '@/lib/services/statsService';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale/tr';
import Link from 'next/link';
import {
  Calendar,
  Users,
  DollarSign,
  TrendingUp,
  Clock,
  ArrowRight,
  Activity,
  UserPlus,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

// Memoized chart components to prevent unnecessary re-renders
const WeeklyChart = memo(({ data }: { data: Array<{ name: string; appointments: number }> }) => (
  <ResponsiveContainer width="100%" height={300}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
      <XAxis dataKey="name" stroke="#6b7280" />
      <YAxis stroke="#6b7280" />
      <Tooltip
        contentStyle={{
          backgroundColor: 'white',
          border: '1px solid #e5e7eb',
          borderRadius: '8px',
        }}
      />
      <Line
        type="monotone"
        dataKey="appointments"
        stroke="#3b82f6"
        strokeWidth={2}
        dot={{ fill: '#3b82f6', r: 4 }}
      />
    </LineChart>
  </ResponsiveContainer>
));
WeeklyChart.displayName = 'WeeklyChart';

const StatusPieChart = memo(
  ({ data }: { data: Array<{ name: string; value: number; color: string }> }) => (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          outerRadius={100}
          fill="#8884d8"
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  )
);
StatusPieChart.displayName = 'StatusPieChart';

export default function DashboardPage() {
  const { userData } = useAuthStore();

  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: getDashboardStats,
    staleTime: 2 * 60 * 1000, // 2 minutes - dashboard data can be slightly stale
    gcTime: 5 * 60 * 1000, // 5 minutes - keep in cache for 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes instead of 30 seconds
  });

  // Memoize chart data to prevent unnecessary re-renders
  const weeklyData = useMemo(
    () => [
      { name: 'Pzt', appointments: 12, revenue: 2400 },
      { name: 'Sal', appointments: 19, revenue: 3800 },
      { name: 'Çar', appointments: 15, revenue: 3000 },
      { name: 'Per', appointments: 22, revenue: 4400 },
      { name: 'Cum', appointments: 18, revenue: 3600 },
      { name: 'Cmt', appointments: 8, revenue: 1600 },
      { name: 'Paz', appointments: 5, revenue: 1000 },
    ],
    []
  );

  const statusData = useMemo(
    () => [
      { name: 'Onaylandı', value: 45, color: COLORS[1] },
      { name: 'Bekliyor', value: 12, color: COLORS[2] },
      { name: 'Tamamlandı', value: 38, color: COLORS[0] },
      { name: 'İptal', value: 5, color: COLORS[3] },
    ],
    []
  );

  const userName = useMemo(
    () => userData?.fullName?.split(' ')[0] || 'Kullanıcı',
    [userData?.fullName]
  );

  const todayDate = useMemo(
    () => format(new Date(), 'd MMMM yyyy', { locale: tr }),
    []
  );

  const StatCard = ({
    title,
    value,
    icon: Icon,
    trend,
    trendLabel,
    color,
  }: {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    trend?: number;
    trendLabel?: string;
    color: string;
  }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {trend !== undefined && trendLabel && (
            <div className="flex items-center mt-2">
              <TrendingUp
                className={`w-4 h-4 mr-1 ${
                  trend >= 0 ? 'text-green-500' : 'text-red-500'
                }`}
              />
              <span
                className={`text-sm font-medium ${
                  trend >= 0 ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {trend >= 0 ? '+' : ''}
                {trend}% {trendLabel}
              </span>
            </div>
          )}
        </div>
        <div
          className={`w-14 h-14 rounded-xl flex items-center justify-center ${color}`}
        >
          <Icon className="w-7 h-7 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Hoş geldiniz, {userName}</h1>
            <p className="text-gray-600 mt-1">Bugün {todayDate}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              href="/appointments/new"
              prefetch={true}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2 shadow-sm"
            >
              <Calendar className="w-4 h-4" />
              <span>Yeni Randevu</span>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Bugünkü Randevular"
            value={isLoading ? '...' : stats?.todayAppointments || 0}
            icon={Calendar}
            trend={12}
            trendLabel="bu hafta"
            color="bg-blue-500"
          />
          <StatCard
            title="Toplam Hasta"
            value={isLoading ? '...' : stats?.totalPatients || 0}
            icon={Users}
            trend={8}
            trendLabel="bu ay"
            color="bg-green-500"
          />
          <StatCard
            title="Aylık Gelir"
            value={
              isLoading
                ? '...'
                : `${(stats?.monthlyRevenue || 0).toLocaleString('tr-TR')} ₺`
            }
            icon={DollarSign}
            trend={15}
            trendLabel="geçen aya göre"
            color="bg-amber-500"
          />
          <StatCard
            title="Ortalama Bekleme"
            value="12 dk"
            icon={Clock}
            color="bg-purple-500"
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Appointments Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Haftalık Randevular
              </h2>
              <Activity className="w-5 h-5 text-gray-400" />
            </div>
            <WeeklyChart data={weeklyData} />
          </div>

          {/* Status Distribution */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Randevu Durumları
              </h2>
              <Activity className="w-5 h-5 text-gray-400" />
            </div>
            <StatusPieChart data={statusData} />
          </div>
        </div>

        {/* Upcoming Appointments & Recent Patients */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Appointments */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Yaklaşan Randevular
              </h2>
              <Link
                href="/appointments"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
              >
                <span>Tümünü Gör</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="p-6">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
              ) : stats?.upcomingAppointments && stats.upcomingAppointments.length > 0 ? (
                <div className="space-y-4">
                  {stats.upcomingAppointments.map((appointment) => (
                    <Link
                      key={appointment.id}
                      href={`/appointments/${appointment.id}`}
                      className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 transition-colors duration-200"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              <Calendar className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {format(new Date(appointment.startAt), 'HH:mm', {
                                  locale: tr,
                                })}
                                {' - '}
                                {format(new Date(appointment.endAt), 'HH:mm', {
                                  locale: tr,
                                })}
                              </p>
                              <p className="text-sm text-gray-600">
                                {format(new Date(appointment.startAt), 'd MMMM', {
                                  locale: tr,
                                })}
                              </p>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs font-medium rounded-full ${
                            appointment.status === 'confirmed'
                              ? 'bg-green-100 text-green-800'
                              : appointment.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {appointment.status === 'confirmed'
                            ? 'Onaylandı'
                            : appointment.status === 'pending'
                            ? 'Bekliyor'
                            : appointment.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Yaklaşan randevu bulunmuyor</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Patients */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Son Eklenen Hastalar
              </h2>
              <Link
                href="/patients"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
              >
                <span>Tümünü Gör</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="p-6">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
              ) : stats?.recentPatients && stats.recentPatients.length > 0 ? (
                <div className="space-y-4">
                  {stats.recentPatients.map((patient) => (
                    <Link
                      key={patient.id}
                      href={`/patients/${patient.id}`}
                      className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 transition-colors duration-200"
                    >
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <UserPlus className="w-5 h-5 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {patient.firstName} {patient.lastName}
                        </p>
                        <p className="text-sm text-gray-600 truncate">
                          {patient.phone || patient.email || 'İletişim bilgisi yok'}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">Henüz hasta kaydı bulunmuyor</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
