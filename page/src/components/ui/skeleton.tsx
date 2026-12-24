import { cn } from '@/lib/utils'

// shadcn/ui Skeleton, using this page's shimmer.
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn('skeleton rounded-sm', className)} {...props} />
}

export { Skeleton }
