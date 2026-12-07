import { FileText, Layers3, LogOut, RefreshCw, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useLogout } from '@/lib/api/hooks/useAuth'
import {
  useDocuments,
  useUserDocuments,
  type DocumentRow,
} from '@/lib/api/hooks/useDocuments'
import { useUser } from '@/store/user.store'

interface DocumentsTableProps {
  title: string
  description: string
  rows: DocumentRow[]
  isLoading: boolean
  isFetching: boolean
  error: string | null
  onRefresh: () => void
}

function DocumentsTable({
  title,
  description,
  rows,
  isLoading,
  isFetching,
  error,
  onRefresh,
}: DocumentsTableProps) {
  return (
    <Card className="dashboard-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText size={16} aria-hidden="true" />
          {title}
          <Badge variant="secondary">{rows.length}</Badge>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
        <Button
          variant="outline"
          size="sm"
          className="dashboard-refresh"
          onClick={onRefresh}
          disabled={isFetching}
        >
          <RefreshCw
            size={14}
            className={isFetching ? 'animate-spin' : undefined}
            aria-hidden="true"
          />
          Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="dashboard-skeletons">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ) : error ? (
          <p className="dashboard-error" role="alert">{error}</p>
        ) : rows.length === 0 ? (
          <p className="dashboard-empty">No documents found.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Document ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.documentId}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {row.documentId}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

export function Dashboard() {
  const user = useUser()
  const { logout } = useLogout()
  const allDocs = useDocuments()
  const userDocs = useUserDocuments()

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="brand brand--dark">
          <span className="brand-icon"><Layers3 size={21} aria-hidden="true" /></span>
          <span>workspace<span className="brand-light">id</span></span>
        </div>
        <div className="dashboard-user">
          <span className="dashboard-user__email">
            <User size={14} aria-hidden="true" />
            {user?.email}
          </span>
          <Button variant="outline" size="sm" onClick={() => logout()}>
            <LogOut size={14} aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-intro">
          <h1>Dashboard</h1>
          <p>Documents fetched live from the RTM Auth API.</p>
        </div>

        <div className="dashboard-grid">
          <DocumentsTable
            title="All documents"
            description="GET /api/v1/Documents"
            rows={allDocs.rows}
            isLoading={allDocs.isLoading}
            isFetching={allDocs.isFetching}
            error={allDocs.error}
            onRefresh={() => allDocs.refetch()}
          />
          <DocumentsTable
            title="My documents"
            description="GET /api/v1/User/Documents"
            rows={userDocs.rows}
            isLoading={userDocs.isLoading}
            isFetching={userDocs.isFetching}
            error={userDocs.error}
            onRefresh={() => userDocs.refetch()}
          />
        </div>
      </main>
    </div>
  )
}
