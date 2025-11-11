import { X } from 'lucide-react'
import { Button } from './Button'
import { cn } from '../../utils/cn'

export const Dialog = ({ open, onOpenChange, children }) => {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />

      {/* Dialog Content */}
      <div className="relative z-50 w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-background rounded-lg shadow-lg m-4">
        {children}
      </div>
    </div>
  )
}

export const DialogHeader = ({ children, className }) => {
  return (
    <div className={cn('flex flex-col space-y-1.5 p-6 border-b', className)}>
      {children}
    </div>
  )
}

export const DialogTitle = ({ children, className }) => {
  return (
    <h2 className={cn('text-2xl font-semibold leading-none tracking-tight', className)}>
      {children}
    </h2>
  )
}

export const DialogDescription = ({ children, className }) => {
  return (
    <p className={cn('text-sm text-muted-foreground', className)}>
      {children}
    </p>
  )
}

export const DialogContent = ({ children, className }) => {
  return (
    <div className={cn('p-6', className)}>
      {children}
    </div>
  )
}

export const DialogClose = ({ onClose, className }) => {
  return (
    <button
      type="button"
      onClick={onClose}
      className={cn(
        'absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none',
        className
      )}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Close</span>
    </button>
  )
}

