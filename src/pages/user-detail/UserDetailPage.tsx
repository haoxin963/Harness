import { Link, useParams } from 'react-router-dom';
import { useUserQuery } from '@features/user-management';

export function UserDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useUserQuery(id);

  if (isLoading) return <p>加载中…</p>;
  if (isError) return <p role="alert">加载失败：{(error as Error).message}</p>;
  if (!data) return <p>找不到该用户</p>;

  return (
    <article>
      <p>
        <Link to="/users">← 返回列表</Link>
      </p>
      <h2>{data.name}</h2>
      <dl>
        <dt>邮箱</dt>
        <dd>{data.email}</dd>
        <dt>角色</dt>
        <dd>{data.role}</dd>
        <dt>创建时间</dt>
        <dd>{new Date(data.createdAt).toLocaleString()}</dd>
      </dl>
    </article>
  );
}
