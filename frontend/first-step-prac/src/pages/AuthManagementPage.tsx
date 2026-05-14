// src/pages/AuthManagementPage.tsx
import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from '@tanstack/react-table';
import {
  ChevronUp, ChevronDown, ChevronsUpDown,
  ChevronLeft, ChevronRight,
  ChevronsLeft, ChevronsRight,
  ShieldCheck, ShieldOff, ShieldAlert,
  Smartphone, RefreshCw, Clock,
} from 'lucide-react';
import { totpApi } from '../api/totpApi';
import Badge from '../components/ui/Badge';
import SearchInput from '../components/ui/SearchInput';
import Modal from '../components/ui/Modal';
import type { TotpRecord, TotpStatus, UserRole } from '../types/auth';

// 상태별 스타일
const statusConfig: Record<TotpStatus, {
  variant: 'success' | 'warning' | 'danger' | 'gray';
  label: string;
  icon: typeof ShieldCheck;
}> = {
  active:  { variant: 'success', label: '활성',    icon: ShieldCheck },
  pending: { variant: 'warning', label: '대기중',  icon: ShieldAlert },
  revoked: { variant: 'danger',  label: '폐기됨',  icon: ShieldOff },
  expired: { variant: 'gray',    label: '만료됨',  icon: Clock },
};

// 역할 뱃지
const roleConfig: Record<UserRole, {
  variant: 'info' | 'warning' | 'gray';
  label: string;
}> = {
  SUPER_ADMIN: { variant: 'warning', label: '슈퍼관리자' },
  ADMIN:       { variant: 'info',    label: '관리자' },
  VIEWER:      { variant: 'gray',    label: '뷰어' },
};

const formatDateTime = (date: Date | null) =>
  date
    ? new Date(date).toLocaleString('ko-KR', {
        month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit',
      })
    : '없음';

// ── TOTP 상세 모달 ──────────────────────────────────
interface TotpModalProps {
  record: TotpRecord | null;
  onClose: () => void;
  onRevoke: (id: string) => void;
  onActivate: (id: string) => void;
  isUpdating: boolean;
}

const TotpModal = ({
  record, onClose, onRevoke, onActivate, isUpdating
}: TotpModalProps) => {
  if (!record) return null;

  const config = statusConfig[record.status];
  const StatusIcon = config.icon;
  const role = roleConfig[record.userRole];

  return (
    <Modal isOpen={!!record} onClose={onClose} title="TOTP 인증 상세" size="md">
      <div className="space-y-5">

        {/* 유저 정보 */}
        <div className="flex items-center gap-4 pb-4
          border-b border-gray-100 dark:border-gray-700"
        >
          <div className="w-12 h-12 rounded-full bg-blue-100
            dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0"
          >
            <span className="text-lg font-medium text-blue-600 dark:text-blue-400">
              {record.userName[0]}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              {record.userName}
            </p>
            <p className="text-xs text-gray-400">{record.userEmail}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Badge variant={role.variant}>{role.label}</Badge>
              <Badge variant={config.variant}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {config.label}
              </Badge>
            </div>
          </div>
        </div>

        {/* 상세 정보 */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: '등록 기기',   value: record.deviceName },
            { label: '등록 IP',     value: record.ipAddress },
            { label: '등록일',      value: formatDateTime(record.registeredAt) },
            { label: '마지막 사용', value: formatDateTime(record.lastUsedAt) },
            { label: '만료일',      value: formatDateTime(record.expiresAt) },
            {
              label: '인증 실패',
              value: `${record.failCount}회`,
              danger: record.failCount > 3
            },
          ].map(({ label, value, danger }) => (
            <div key={label}
              className={`rounded-lg px-3 py-2.5
                ${danger
                  ? 'bg-red-50 dark:bg-red-900/20'
                  : 'bg-gray-50 dark:bg-gray-700/50'
                }`}
            >
              <p className="text-xs text-gray-400 mb-0.5">{label}</p>
              <p className={`text-sm font-medium font-mono
                ${danger
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-gray-900 dark:text-gray-100'
                }`}
              >
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* 액션 버튼 */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400
              hover:bg-gray-100 dark:hover:bg-gray-700
              rounded-lg transition-colors"
          >
            닫기
          </button>

          {/* 상태에 따라 버튼 다르게 */}
          {record.status === 'active' && (
            <button
              onClick={() => onRevoke(record.id)}
              disabled={isUpdating}
              className="px-4 py-2 text-sm font-medium text-white
                bg-red-500 hover:bg-red-600 disabled:bg-red-300
                rounded-lg transition-colors flex items-center gap-2"
            >
              {isUpdating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <ShieldOff className="w-3.5 h-3.5" />
              TOTP 폐기
            </button>
          )}

          {(record.status === 'pending' || record.status === 'revoked') && (
            <button
              onClick={() => onActivate(record.id)}
              disabled={isUpdating}
              className="px-4 py-2 text-sm font-medium text-white
                bg-green-600 hover:bg-green-700 disabled:bg-green-300
                rounded-lg transition-colors flex items-center gap-2"
            >
              {isUpdating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <ShieldCheck className="w-3.5 h-3.5" />
              활성화
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
};

// ── 메인 페이지 ─────────────────────────────────────
const AuthManagementPage = () => {
  const queryClient = useQueryClient();
  const [selectedRecord, setSelectedRecord] = useState<TotpRecord | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TotpStatus | 'all'>('all');

  // 데이터 패칭
  const { data: records = [], isLoading } = useQuery({
    queryKey: ['totp-records'],
    queryFn: totpApi.getRecords,
  });

  // 상태 업데이트 뮤테이션
  const { mutate: updateStatus, isPending: isUpdating } = useMutation({
    mutationFn: ({ id, status }: { id: string; status: TotpStatus }) =>
      totpApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['totp-records'] });
      setSelectedRecord(null);
    },
  });

  // 필터링
  const filteredData = useMemo(() => {
    return records.filter(record => {
      const matchSearch =
        record.userName.toLowerCase().includes(search.toLowerCase()) ||
        record.userEmail.toLowerCase().includes(search.toLowerCase()) ||
        record.deviceName.toLowerCase().includes(search.toLowerCase());

      const matchStatus = statusFilter === 'all' || record.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [records, search, statusFilter]);

  // 상태별 카운트
  const statusCount = useMemo(() => ({
    all:     records.length,
    active:  records.filter(r => r.status === 'active').length,
    pending: records.filter(r => r.status === 'pending').length,
    revoked: records.filter(r => r.status === 'revoked').length,
    expired: records.filter(r => r.status === 'expired').length,
  }), [records]);

  // 컬럼 정의
  const columns = useMemo<ColumnDef<TotpRecord>[]>(() => [
    {
      accessorKey: 'userName',
      header: '사용자',
      cell: ({ row }) => {
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-blue-100
              dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0"
            >
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                {row.original.userName[0]}
              </span>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {row.original.userName}
              </p>
              <p className="text-xs text-gray-400">{row.original.userEmail}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'userRole',
      header: '역할',
      cell: ({ getValue }) => {
        const role = roleConfig[getValue<UserRole>()];
        return <Badge variant={role.variant}>{role.label}</Badge>;
      },
    },
    {
      accessorKey: 'status',
      header: '상태',
      cell: ({ getValue }) => {
        const status = getValue<TotpStatus>();
        const config = statusConfig[status];
        const Icon = config.icon;
        return (
          <Badge variant={config.variant}>
            <Icon className="w-3 h-3 mr-1" />
            {config.label}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'deviceName',
      header: '등록 기기',
      cell: ({ getValue }) => (
        <div className="flex items-center gap-1.5">
          <Smartphone className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {getValue<string>()}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'registeredAt',
      header: '등록일',
      cell: ({ getValue }) => (
        <span className="text-sm text-gray-500">
          {formatDateTime(getValue<Date>())}
        </span>
      ),
    },
    {
      accessorKey: 'lastUsedAt',
      header: '마지막 사용',
      cell: ({ getValue }) => (
        <span className="text-sm text-gray-500">
          {formatDateTime(getValue<Date | null>())}
        </span>
      ),
    },
    {
      accessorKey: 'failCount',
      header: '실패 횟수',
      cell: ({ getValue }) => {
        const count = getValue<number>();
        return (
          <Badge variant={count > 3 ? 'danger' : count > 0 ? 'warning' : 'success'}>
            {count}회
          </Badge>
        );
      },
    },
  ], []);

  // TanStack Table
  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });

  return (
    <>
      
      {/* 상태 필터 탭 */}
      <div data-tour="auth-filter" className="flex items-center gap-2 mb-5 flex-wrap">
        {([
          ['all',     '전체'],
          ['active',  '활성'],
          ['pending', '대기중'],
          ['revoked', '폐기됨'],
          ['expired', '만료됨'],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setStatusFilter(value)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium
              transition-all duration-150 flex items-center gap-1.5 cursor-pointer
              ${statusFilter === value
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded
              ${statusFilter === value
                ? 'bg-blue-500 text-blue-100'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}
            >
              {statusCount[value]}
            </span>
          </button>
        ))}
      </div>

      {/* 검색 */}
      <div data-tour="auth-search" className="flex items-center gap-3 mb-4">
        <div className="flex-1 max-w-sm">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="이름, 이메일, 기기명으로 검색"
          />
        </div>
        <button
          onClick={() => queryClient.invalidateQueries({ queryKey: ['totp-records'] })}
          className="p-2 rounded-lg border border-gray-300 dark:border-gray-600
            text-gray-500 hover:text-gray-700 dark:hover:text-gray-300
            hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* 테이블 */}
      <div data-tour="auth-table"
        className="border border-gray-200 dark:border-gray-700
          rounded-xl overflow-hidden"
      >
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            {table.getHeaderGroups().map(headerGroup => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map(header => (
                  <th
                    key={header.id}
                    onClick={header.column.getToggleSortingHandler()}
                    className={`px-4 py-3 text-left text-xs font-medium
                      text-gray-500 dark:text-gray-400 uppercase tracking-wider
                      ${header.column.getCanSort()
                        ? 'cursor-pointer hover:text-gray-700 dark:hover:text-gray-200 select-none'
                        : ''
                      }`}
                  >
                    <div className="flex items-center gap-1">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && (
                        header.column.getIsSorted() === 'asc'  ? <ChevronUp className="w-3 h-3" /> :
                        header.column.getIsSorted() === 'desc' ? <ChevronDown className="w-3 h-3" /> :
                        <ChevronsUpDown className="w-3 h-3 opacity-40" />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            ))}
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {isLoading ? (
              Array.from({ length: 10 }, (_, i) => (
                <tr key={i} className="animate-pulse">
                  {columns.map((_, j) => (
                    <td key={j} className="px-4 py-3">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}
                  className="px-4 py-12 text-center text-sm text-gray-400"
                >
                  검색 결과가 없어요
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map(row => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedRecord(row.original)}
                  className="hover:bg-blue-50/50 dark:hover:bg-blue-900/10
                    cursor-pointer transition-colors duration-100"
                >
                  {row.getVisibleCells().map(cell => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* 페이지네이션 */}
        <div className="px-4 py-3 border-t border-gray-100
          dark:border-gray-700 flex items-center justify-between"
        >
          <p className="text-xs text-gray-500">
            총 <span className="font-medium text-gray-900 dark:text-gray-100">
              {filteredData.length}
            </span>개 중{' '}
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {table.getState().pagination.pageIndex *
                table.getState().pagination.pageSize + 1}
            </span>
            {' '}~{' '}
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {Math.min(
                (table.getState().pagination.pageIndex + 1) *
                  table.getState().pagination.pageSize,
                filteredData.length
              )}
            </span>개 표시
          </p>

          <div className="flex items-center gap-1">
            <button
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 rounded-lg text-gray-500 disabled:opacity-30
                hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="p-1.5 rounded-lg text-gray-500 disabled:opacity-30
                hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-1 mx-1">
              {Array.from({ length: table.getPageCount() }, (_, i) => i)
                .filter(i =>
                  Math.abs(i - table.getState().pagination.pageIndex) <= 1 ||
                  i === 0 || i === table.getPageCount() - 1
                )
                .reduce<(number | '...')[]>((acc, cur, idx, arr) => {
                  if (idx > 0 && cur - (arr[idx - 1] as number) > 1) acc.push('...');
                  acc.push(cur);
                  return acc;
                }, [])
                .map((page, idx) =>
                  page === '...' ? (
                    <span key={`dot-${idx}`} className="text-xs text-gray-400 px-1">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => table.setPageIndex(page)}
                      className={`w-7 h-7 text-xs rounded-lg transition-colors
                        ${table.getState().pagination.pageIndex === page
                          ? 'bg-blue-600 text-white font-medium'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                    >
                      {page + 1}
                    </button>
                  )
                )
              }
            </div>

            <button
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="p-1.5 rounded-lg text-gray-500 disabled:opacity-30
                hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
              className="p-1.5 rounded-lg text-gray-500 disabled:opacity-30
                hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 상세 모달 */}
      <TotpModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onRevoke={id => updateStatus({ id, status: 'revoked' })}
        onActivate={id => updateStatus({ id, status: 'active' })}
        isUpdating={isUpdating}
      />
    </>
  );
};

export default AuthManagementPage;