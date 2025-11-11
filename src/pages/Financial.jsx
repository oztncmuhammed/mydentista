import { useMemo } from 'react'
import { Search, TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import useFinancialStore from '../store/financialStore'
import { formatCurrency, formatDate } from '../utils/format'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'

const TRANSACTION_TYPES = {
  income: 'Gelir',
  expense: 'Gider',
}

const TRANSACTION_CATEGORIES = {
  treatment: 'Tedavi',
  salary: 'Maaş',
  equipment: 'Ekipman',
  rent: 'Kira',
  utilities: 'Faturalar',
  other: 'Diğer',
}

const PAYMENT_METHODS = {
  cash: 'Nakit',
  card: 'Kart',
  transfer: 'Havale',
  check: 'Çek',
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export const Financial = () => {
  const { getFilteredTransactions, setFilters, filters, getTotalIncome, getTotalExpense, getNetProfit, getTransactionsByCategory } = useFinancialStore()
  const transactions = getFilteredTransactions()

  const today = new Date()
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
  const monthStartStr = monthStart.toISOString().split('T')[0]
  const todayStr = today.toISOString().split('T')[0]

  const monthlyIncome = getTotalIncome(monthStartStr, todayStr)
  const monthlyExpense = getTotalExpense(monthStartStr, todayStr)
  const monthlyProfit = getNetProfit(monthStartStr, todayStr)
  const categories = getTransactionsByCategory(monthStartStr, todayStr)

  const chartData = useMemo(() => {
    const days = []
    const currentDate = new Date()
    for (let i = 0; i < 7; i++) {
      const date = new Date(currentDate)
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      const dayIncome = getTotalIncome(dateStr, dateStr)
      const dayExpense = getTotalExpense(dateStr, dateStr)
      days.unshift({
        date: date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
        Gelir: dayIncome,
        Gider: dayExpense,
      })
    }
    return days
  }, [getTotalIncome, getTotalExpense])

  const categoryData = Object.entries(categories).map(([name, value]) => ({
    name: TRANSACTION_CATEGORIES[name] || name,
    value: Math.abs(value),
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Finansal Yönetim</h1>
          <p className="text-muted-foreground">Gelir, gider ve finansal raporlar</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ay Gelir</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(monthlyIncome)}</div>
            <p className="text-xs text-muted-foreground">Bu ay toplam gelir</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bu Ay Gider</CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(monthlyExpense)}</div>
            <p className="text-xs text-muted-foreground">Bu ay toplam gider</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Kar</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${monthlyProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(monthlyProfit)}
            </div>
            <p className="text-xs text-muted-foreground">Bu ay net kar/zarar</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Toplam İşlem</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions.length}</div>
            <p className="text-xs text-muted-foreground">Filtrelenmiş işlem sayısı</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Son 7 Gün Gelir/Gider Trendi</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="Gelir" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="Gider" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Kategori Dağılımı</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>İşlem Listesi</CardTitle>
            <div className="flex gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="İşlem ara..."
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ searchQuery: e.target.value })}
                  className="pl-10"
                />
              </div>
              <Select
                value={filters.type}
                onChange={(e) => setFilters({ type: e.target.value })}
              >
                <option value="">Tüm İşlemler</option>
                <option value="income">Gelir</option>
                <option value="expense">Gider</option>
              </Select>
              <Select
                value={filters.category}
                onChange={(e) => setFilters({ category: e.target.value })}
              >
                <option value="">Tüm Kategoriler</option>
                {Object.entries(TRANSACTION_CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => setFilters({ dateFrom: e.target.value })}
                placeholder="Başlangıç"
                className="w-40"
              />
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => setFilters({ dateTo: e.target.value })}
                placeholder="Bitiş"
                className="w-40"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="p-2 text-left text-sm font-medium">Tarih</th>
                  <th className="p-2 text-left text-sm font-medium">Tip</th>
                  <th className="p-2 text-left text-sm font-medium">Kategori</th>
                  <th className="p-2 text-left text-sm font-medium">Açıklama</th>
                  <th className="p-2 text-left text-sm font-medium">Ödeme Yöntemi</th>
                  <th className="p-2 text-left text-sm font-medium">Tutar</th>
                  <th className="p-2 text-left text-sm font-medium">Durum</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-4 text-center text-muted-foreground">
                      İşlem bulunamadı
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b hover:bg-muted/50">
                      <td className="p-2 text-sm">{formatDate(transaction.date)}</td>
                      <td className="p-2 text-sm">
                        <Badge variant={transaction.type === 'income' ? 'default' : 'destructive'}>
                          {TRANSACTION_TYPES[transaction.type]}
                        </Badge>
                      </td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {TRANSACTION_CATEGORIES[transaction.category] || transaction.category}
                      </td>
                      <td className="p-2 text-sm">{transaction.description}</td>
                      <td className="p-2 text-sm text-muted-foreground">
                        {PAYMENT_METHODS[transaction.paymentMethod] || transaction.paymentMethod}
                      </td>
                      <td className={`p-2 text-sm font-medium ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </td>
                      <td className="p-2 text-sm">
                        <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                          {transaction.status === 'completed' ? 'Tamamlandı' : 'Beklemede'}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

