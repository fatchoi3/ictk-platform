// src/pages/DevicesPage.tsx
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
  RefreshCw, Monitor, Server, Smartphone, Router,
} from 'lucide-react';
import { deviceApi } from '../api/deviceApi';
import Badge from '../components/ui/Badge';
import SearchInput from '../components/ui/SearchInput';
import Modal from '../components/ui/Modal';

import type { Device, DeviceStatus, DeviceType, DeviceFilter } from '../types/device';

// 상태별 스타일
const statusConfig: Record<DeviceStatus, {
  variant: 'success' | 'warning' | 'danger' | 'gray';
  label: string;
  dot: string;
}> = {
  active:  { variant: 'success', label: '정상',    dot: 'bg-green-400' },
  warning: { variant: 'warning', label: '경고',    dot: 'bg-amber-400' },
  error:   { variant: 'danger',  label: '오류',    dot: 'bg-red-400' },
  offline: { variant: 'gray',    label: '오프라인', dot: 'bg-gray-400' },
};

// 타입별 아이콘
const typeIcon: Record<DeviceType, typeof Monitor> = {
  IoT:     Monitor,
  Gateway: Router,
  Server:  Server,
  Mobile:  Smartphone,
};

// 날짜 포맷
const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString('ko-KR', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  });

const formatDateTime = (date: Date) =>
  new Date(date).toLocaleString('ko-KR', {
    month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });

// ── 기기 상세/편집 모달 ─────────────────────────────
interface DeviceModalProps {
  device: Device | null;
  onClose: () => void;
  onSave: (id: string, updates: Partial<Device>) => void;
  isSaving: boolean;
}

const DeviceModal = ({ device, onClose, onSave, isSaving }: DeviceModalProps) => {
  const [name, setName] = useState(device?.name ?? '');
  const [location, setLocation] = useState(device?.location ?? '');

  if (!device) return null;

  const config = statusConfig[device.status];
  const Icon = typeIcon[device.type];

  return (
    <Modal isOpen={!!device} onClose={onClose} title="기기 상세 정보" size="lg">
      <div className="space-y-5">

        {/* 기기 헤더 */}
        <div className="flex items-center gap-4 pb-4
          border-b border-gray-100 dark:border-gray-700"
        >
          <div className="w-12 h-12 rounded-xl bg-blue-50
            dark:bg-blue-900/30 flex items-center justify-center"
          >
            <Icon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="text-xs text-gray-400 font-mono">{device.chipId}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <div className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
              <Badge variant={config.variant}>{config.label}</Badge>
              <Badge variant="info">{device.type}</Badge>
            </div>
          </div>
          <div className="ml-auto text-right">
            <p className="text-sm text-gray-500">마지막 접속</p>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              {formatDateTime(device.lastSeenAt)}
            </p>
          </div>
        </div>

        {/* 편집 가능 필드 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-500
              dark:text-gray-400 block mb-1.5"
            >
              기기 이름
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border
                border-gray-300 dark:border-gray-600
                bg-white dark:bg-gray-700
                text-gray-900 dark:text-gray-100
                focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500
              dark:text-gray-400 block mb-1.5"
            >
              위치
            </label>
            <input
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border
                border-gray-300 dark:border-gray-600
                bg-white dark:bg-gray-700
                text-gray-900 dark:text-gray-100
                focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* 읽기 전용 정보 */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'IP 주소',     value: device.ipAddress },
            { label: '펌웨어',      value: device.firmwareVersion },
            { label: '인증 성공',   value: `${device.authCount.toLocaleString()}회` },
            { label: '인증 실패',   value: `${device.authFailCount}회` },
            { label: '등록일',      value: formatDate(device.registeredAt) },
            { label: '마지막 접속', value: formatDateTime(device.lastSeenAt) },
          ].map(({ label, value }) => (
            <div key={label}
              className="bg-gray-50 dark:bg-gray-700/50
                rounded-lg px-3 py-2.5"
            >
              <p className="text-xs text-gray-400 mb-0.5">{label}</p>
              <p className="text-sm font-medium text-gray-900
                dark:text-gray-100 font-mono"
              >
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* 저장 버튼 */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400
              hover:bg-gray-100 dark:hover:bg-gray-700
              rounded-lg transition-colors"
          >
            취소
          </button>
          <button
            onClick={() => onSave(device.id, { name, location })}
            disabled={isSaving}
            className="px-4 py-2 text-sm font-medium text-white
              bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300
              rounded-lg transition-colors flex items-center gap-2"
          >
            {isSaving && (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            )}
            저장
          </button>
        </div>
      </div>
    </Modal>
  );
};

// ── 메인 페이지 ─────────────────────────────────────
const DevicesPage = () => {
  const queryClient = useQueryClient();
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filter, setFilter] = useState<DeviceFilter>({
    search: '',
    status: 'all',
    type: 'all',
  });

  // 데이터 패칭
  const { data: devices = [], isLoading } = useQuery({
    queryKey: ['devices'],
    queryFn: deviceApi.getDevices,
  });

  // 기기 수정 뮤테이션
  const { mutate: updateDevice, isPending: isSaving } = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Device> }) =>
      deviceApi.updateDevice(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['devices'] });
      setSelectedDevice(null);
    },
  });

  // 필터링된 데이터
  const filteredData = useMemo(() => {
    return devices.filter(device => {
      const matchSearch =
        device.name.toLowerCase().includes(filter.search.toLowerCase()) ||
        device.chipId.toLowerCase().includes(filter.search.toLowerCase()) ||
        device.ipAddress.includes(filter.search);

      const matchStatus = filter.status === 'all' || device.status === filter.status;
      const matchType   = filter.type   === 'all' || device.type   === filter.type;

      return matchSearch && matchStatus && matchType;
    });
  }, [devices, filter]);

  // 상태별 카운트
  const statusCount = useMemo(() => ({
    all:     devices.length,
    active:  devices.filter(d => d.status === 'active').length,
    warning: devices.filter(d => d.status === 'warning').length,
    error:   devices.filter(d => d.status === 'error').length,
    offline: devices.filter(d => d.status === 'offline').length,
  }), [devices]);

  // TanStack Table 컬럼 정의
  const columns = useMemo<ColumnDef<Device>[]>(() => [
    {
      accessorKey: 'chipId',
      header: 'PUF 칩 ID',
      cell: ({ getValue }) => (
        <span className="font-mono text-xs text-gray-600 dark:text-gray-400">
          {getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: '기기 이름',
      cell: ({ row }) => {
        const Icon = typeIcon[row.original.type];
        return (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-900/30
              flex items-center justify-center flex-shrink-0"
            >
              <Icon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {row.original.name}
              </p>
              <p className="text-xs text-gray-400">{row.original.type}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: '상태',
      cell: ({ getValue }) => {
        const status = getValue<DeviceStatus>();
        const config = statusConfig[status];
        return (
          <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${config.dot}`} />
            <Badge variant={config.variant}>{config.label}</Badge>
          </div>
        );
      },
    },
    {
      accessorKey: 'ipAddress',
      header: 'IP 주소',
      cell: ({ getValue }) => (
        <span className="font-mono text-xs text-gray-600 dark:text-gray-400">
          {getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: 'location',
      header: '위치',
      cell: ({ getValue }) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {getValue<string>()}
        </span>
      ),
    },
    {
      accessorKey: 'lastSeenAt',
      header: '마지막 접속',
      cell: ({ getValue }) => (
        <span className="text-sm text-gray-500">
          {formatDateTime(getValue<Date>())}
        </span>
      ),
    },
    {
      accessorKey: 'authFailCount',
      header: '인증 실패',
      cell: ({ getValue }) => {
        const count = getValue<number>();
        return (
          <Badge variant={count > 5 ? 'danger' : count > 0 ? 'warning' : 'success'}>
            {count}회
          </Badge>
        );
      },
    },
  ], []);

  // TanStack Table 인스턴스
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
      <div data-tour="device-filter"
        className="flex items-center gap-2 mb-5 flex-wrap"
      >
        {([
          ['all', '전체'],
          ['active', '정상'],
          ['warning', '경고'],
          ['error', '오류'],
          ['offline', '오프라인'],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setFilter(f => ({ ...f, status: value }))}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium
              transition-all duration-150 flex items-center gap-1.5 cursor-pointer
              ${filter.status === value
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded
              ${filter.status === value
                ? 'bg-blue-500 text-blue-100'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}
            >
              {statusCount[value]}
            </span>
          </button>
        ))}
      </div>

      {/* 검색 + 타입 필터 */}
      <div data-tour="device-search"
        className="flex items-center gap-3 mb-4"
      >
        <div className="flex-1 max-w-sm">
          <SearchInput
            value={filter.search}
            onChange={search => setFilter(f => ({ ...f, search }))}
            placeholder="기기명, PUF ID, IP로 검색"
          />
        </div>
        <select
          value={filter.type}
          onChange={e => setFilter(f => ({
            ...f, type: e.target.value as DeviceType | 'all'
          }))}
          className="px-3 py-2 text-sm rounded-lg border
            border-gray-300 dark:border-gray-600
            bg-white dark:bg-gray-800
            text-gray-700 dark:text-gray-300 cursor-pointer
            focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">전체 타입</option>
          <option value="IoT">IoT</option>
          <option value="Gateway">Gateway</option>
          <option value="Server">Server</option>
          <option value="Mobile">Mobile</option>
        </select>

        {/* 새로고침 */}
        <button
          onClick={() => queryClient.invalidateQueries({ queryKey: ['devices'] })}
          className="p-2 rounded-lg border border-gray-300 dark:border-gray-600
            text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer
            hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* 테이블 */}
      <div data-tour="device-table"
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
              // 스켈레톤 로딩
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
                  onClick={() => setSelectedDevice(row.original)}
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
            </span>
            개 표시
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

            {/* 페이지 번호 */}
            <div className="flex items-center gap-1 mx-1">
              {Array.from({ length: table.getPageCount() }, (_, i) => i)
                .filter(i =>
                  Math.abs(i - table.getState().pagination.pageIndex) <= 1 ||
                  i === 0 ||
                  i === table.getPageCount() - 1
                )
                .reduce<(number | '...')[]>((acc, cur, idx, arr) => {
                  if (idx > 0 && cur - (arr[idx - 1] as number) > 1) {
                    acc.push('...');
                  }
                  acc.push(cur);
                  return acc;
                }, [])
                .map((page, idx) =>
                  page === '...' ? (
                    <span key={`dot-${idx}`}
                      className="text-xs text-gray-400 px-1"
                    >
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

      {/* 기기 상세/편집 모달 */}
      <DeviceModal
        device={selectedDevice}
        onClose={() => setSelectedDevice(null)}
        onSave={(id, updates) => updateDevice({ id, updates })}
        isSaving={isSaving}
      />
    </>
  );
};

export default DevicesPage;