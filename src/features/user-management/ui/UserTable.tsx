import { Link } from 'react-router-dom';
import type { UserListItem } from '@entities/user';

export interface UserTableProps {
  items: readonly UserListItem[];
  loading?: boolean;
}

export function UserTable({ items, loading }: UserTableProps) {
  if (loading) return <p data-testid="users-loading">加载中…</p>;
  if (items.length === 0) return <p data-testid="users-empty">无用户</p>;

  return (
    <table data-testid="users-table">
      <thead>
        <tr>
          <th>姓名</th>
          <th>邮箱</th>
          <th>角色</th>
          <th>操作</th>
        </tr>
      </thead>
      <tbody>
        {items.map((u) => (
          <tr key={u.id}>
            <td>{u.name}</td>
            <td>{u.email}</td>
            <td>{u.role}</td>
            <td>
              <Link to={`/users/${u.id}`}>详情</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
