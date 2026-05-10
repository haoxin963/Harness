import { useState } from 'react';
import { useUsersQuery, UserTable } from '@features/user-management';

export function UserListPage() {
  const [q, setQ] = useState('');
  const { data, isLoading, isError, error } = useUsersQuery({ q, page: 1, pageSize: 20 });

  return (
    <section>
      <h2>用户列表</h2>
      <div className="toolbar">
        <input
          aria-label="搜索用户"
          placeholder="按姓名 / 邮箱搜索"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {isError ? (
        <p role="alert">加载失败：{(error as Error).message}</p>
      ) : (
        <UserTable items={data?.items ?? []} loading={isLoading} />
      )}
      {data && <p style={{ marginTop: 12, color: '#6b7280' }}>共 {data.total} 条</p>}
    </section>
  );
}
