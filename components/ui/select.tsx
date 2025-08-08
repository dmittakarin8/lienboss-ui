import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface SelectProps {
  value?: string
  onValueChange?: (value: string) => void
  children: React.ReactNode
}

const Select: React.FC<SelectProps> = ({
  value,
  onValueChange,
  children
}) => {
  const [isOpen, setIsOpen] = React.useState(false)
  
  return (
    <div className="relative">
      {React.Children.map(children, child => {
        if (React.isValidElement(child) && child.type === SelectTrigger) {
          return React.cloneElement(child as React.ReactElement<SelectTriggerProps>, {
            onClick: () => setIsOpen(!isOpen),
            value
          })
        }
        if (React.isValidElement(child) && child.type === SelectContent && isOpen) {
          return React.cloneElement(child as React.ReactElement<SelectContentProps>, {
            onValueChange: (newValue: string) => {
              onValueChange?.(newValue)
              setIsOpen(false)
            }
          })
        }
        return null
      })}
    </div>
  )
}

interface SelectTriggerProps extends React.HTMLAttributes<HTMLButtonElement> {
  onClick?: () => void
  value?: string
}

const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps>(
  ({ className, children, onClick, value, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      onClick={onClick}
      {...props}
    >
      <span>{children ?? value}</span>
      <ChevronDown className="h-4 w-4 opacity-50" />
    </button>
  )
)
SelectTrigger.displayName = "SelectTrigger"

interface SelectContentProps {
  children: React.ReactNode
  onValueChange?: (value: string) => void
}

const SelectContent: React.FC<SelectContentProps> = ({
  children,
  onValueChange
}) => (
  <div className="absolute top-full left-0 z-50 w-full mt-1 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md">
    <div className="p-1">
      {React.Children.map(children, child => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as React.ReactElement<SelectItemProps>, {
            onValueChange
          })
        }
        return child
      })}
    </div>
  </div>
)

interface SelectItemProps {
  value: string
  children: React.ReactNode
  onValueChange?: (value: string) => void
}

const SelectItem: React.FC<SelectItemProps> = ({
  value,
  children,
  onValueChange
}) => (
  <div
    className="relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none hover:bg-accent focus:bg-accent focus:text-accent-foreground"
    onClick={() => onValueChange?.(value)}
  >
    {children}
  </div>
)

const SelectValue: React.FC<{
  placeholder?: string
}> = ({
  placeholder
}) => <span>{placeholder}</span>

export { Select, SelectTrigger, SelectContent, SelectItem, SelectValue }
