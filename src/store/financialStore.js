import { create } from 'zustand'

// Mock financial data
const mockTransactions = [
  {
    id: '1',
    type: 'income',
    category: 'treatment',
    amount: 500,
    description: 'Dolgu işlemi - Ali Veli',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash',
    patientId: '1',
    patientName: 'Ali Veli',
    appointmentId: '1',
    status: 'completed',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    type: 'income',
    category: 'treatment',
    amount: 1500,
    description: 'Kanal tedavisi - Mustafa Öz',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'card',
    patientId: '3',
    patientName: 'Mustafa Öz',
    appointmentId: '3',
    status: 'completed',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    type: 'expense',
    category: 'salary',
    amount: 25000,
    description: 'Maaş ödemesi - Dr. Ahmet Yılmaz',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'transfer',
    staffId: '1',
    staffName: 'Dr. Ahmet Yılmaz',
    status: 'completed',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    type: 'expense',
    category: 'equipment',
    amount: 5000,
    description: 'Dental ekipman alımı',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'card',
    status: 'completed',
    createdAt: new Date().toISOString(),
  },
]

const useFinancialStore = create((set, get) => ({
  transactions: mockTransactions,
  selectedTransaction: null,
  filters: {
    type: '',
    category: '',
    dateFrom: '',
    dateTo: '',
    searchQuery: '',
  },
  
  setSelectedTransaction: (transaction) => set({ selectedTransaction: transaction }),
  
  setFilters: (filters) => set((state) => ({
    filters: { ...state.filters, ...filters },
  })),
  
  resetFilters: () => set({
    filters: {
      type: '',
      category: '',
      dateFrom: '',
      dateTo: '',
      searchQuery: '',
    },
  }),
  
  getFilteredTransactions: () => {
    const { transactions, filters } = get()
    return transactions.filter((transaction) => {
      if (filters.type && transaction.type !== filters.type) return false
      if (filters.category && transaction.category !== filters.category) return false
      if (filters.dateFrom && transaction.date < filters.dateFrom) return false
      if (filters.dateTo && transaction.date > filters.dateTo) return false
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        return (
          transaction.description.toLowerCase().includes(query) ||
          transaction.patientName?.toLowerCase().includes(query) ||
          transaction.staffName?.toLowerCase().includes(query)
        )
      }
      return true
    })
  },
  
  getTransactionById: (id) => {
    const { transactions } = get()
    return transactions.find((t) => t.id === id)
  },
  
  addTransaction: (transaction) => set((state) => ({
    transactions: [...state.transactions, {
      ...transaction,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      status: transaction.status || 'completed',
    }],
  })),
  
  updateTransaction: (id, updates) => set((state) => ({
    transactions: state.transactions.map((t) =>
      t.id === id ? { ...t, ...updates } : t
    ),
  })),
  
  deleteTransaction: (id) => set((state) => ({
    transactions: state.transactions.filter((t) => t.id !== id),
  })),
  
  getTotalIncome: (dateFrom, dateTo) => {
    const { transactions } = get()
    let filtered = transactions.filter((t) => t.type === 'income' && t.status === 'completed')
    
    if (dateFrom) {
      filtered = filtered.filter((t) => t.date >= dateFrom)
    }
    if (dateTo) {
      filtered = filtered.filter((t) => t.date <= dateTo)
    }
    
    return filtered.reduce((sum, t) => sum + t.amount, 0)
  },
  
  getTotalExpense: (dateFrom, dateTo) => {
    const { transactions } = get()
    let filtered = transactions.filter((t) => t.type === 'expense' && t.status === 'completed')
    
    if (dateFrom) {
      filtered = filtered.filter((t) => t.date >= dateFrom)
    }
    if (dateTo) {
      filtered = filtered.filter((t) => t.date <= dateTo)
    }
    
    return filtered.reduce((sum, t) => sum + t.amount, 0)
  },
  
  getNetProfit: (dateFrom, dateTo) => {
    const income = get().getTotalIncome(dateFrom, dateTo)
    const expense = get().getTotalExpense(dateFrom, dateTo)
    return income - expense
  },
  
  getTransactionsByCategory: (dateFrom, dateTo) => {
    const { transactions } = get()
    let filtered = transactions
    
    if (dateFrom) {
      filtered = filtered.filter((t) => t.date >= dateFrom)
    }
    if (dateTo) {
      filtered = filtered.filter((t) => t.date <= dateTo)
    }
    
    const categories = {}
    filtered.forEach((t) => {
      if (t.status === 'completed') {
        categories[t.category] = (categories[t.category] || 0) + (t.type === 'income' ? t.amount : -t.amount)
      }
    })
    
    return categories
  },
}))

export default useFinancialStore

