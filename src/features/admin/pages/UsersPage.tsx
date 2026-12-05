import { useState } from "react";
import { Search } from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDebounce } from "@/hooks/use-debounce";
import { errorMessage } from "@/lib/auth";
import type { RootState } from "@/redux/store/store";
import { useAdminUsers, useUpdateUserRole } from "../api";
import type { UserRole } from "../types";
import { Pager } from "../components/Pager";
import { EmptyState, ErrorState } from "../components/QueryState";
import { PageHeader } from "../components/PageHeader";
import { formatDate, titleCase } from "../format";

const ROLES: UserRole[] = ["client", "hotel_admin", "super_admin"];
const ALL = "all";

const UsersPage = () => {
  const me = useSelector((state: RootState) => state.user.userInfo);
  const [page, setPage] = useState(1);
  const [role, setRole] = useState<UserRole | typeof ALL>(ALL);
  const [search, setSearch] = useState("");
  const q = useDebounce(search.trim());

  const { data, isLoading, isError, error, refetch } = useAdminUsers({
    page,
    role: role === ALL ? undefined : role,
    q: q || undefined,
  });
  const updateRole = useUpdateUserRole();

  const changeRole = (id: string, name: string, next: UserRole) =>
    updateRole.mutate(
      { id, role: next },
      {
        onSuccess: () => toast.success(`${name} is now ${titleCase(next)}`),
        onError: (err) => toast.error(errorMessage(err)),
      }
    );

  return (
    <>
      <PageHeader title="Users" description="Give people hotel admin or super admin access." />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email"
            className="pl-9"
            aria-label="Search users"
          />
        </div>
        <Select
          value={role}
          onValueChange={(value) => {
            setRole(value as UserRole | typeof ALL);
            setPage(1);
          }}
        >
          <SelectTrigger className="sm:w-44" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All roles</SelectItem>
            {ROLES.map((r) => (
              <SelectItem key={r} value={r}>
                {titleCase(r)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="w-48">Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading &&
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={4}>
                        <Skeleton className="h-6 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}
                {data?.users.map((user) => {
                  const isMe = user._id === me?._id;
                  return (
                    <TableRow key={user._id}>
                      <TableCell className="font-medium">
                        {user.name} {isMe && <span className="text-xs text-muted-foreground">(you)</span>}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{user.email}</TableCell>
                      <TableCell className="whitespace-nowrap">{formatDate(user.created_at)}</TableCell>
                      <TableCell>
                        <Select
                          value={user.role}
                          disabled={isMe || updateRole.isPending}
                          onValueChange={(value) => changeRole(user._id, user.name, value as UserRole)}
                        >
                          <SelectTrigger className="h-8" aria-label={`Role of ${user.name}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ROLES.map((r) => (
                              <SelectItem key={r} value={r}>
                                {titleCase(r)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {!isLoading && !data?.users.length && <EmptyState message="No users match these filters." />}
          </CardContent>
        </Card>
      )}

      {data && data.total_pages > 0 && (
        <Pager page={page} totalPages={data.total_pages} totalCount={data.total_count} onChange={setPage} />
      )}
    </>
  );
};

export default UsersPage;
