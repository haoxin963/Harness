import { screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { UserTable } from './UserTable';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { UserListItem } from '@entities/user';

const items: UserListItem[] = [
  { id: 'u1', name: 'Alice', email: 'a@x.com', role: 'admin' },
  { id: 'u2', name: 'Bob', email: 'b@x.com', role: 'editor' },
];

describe('UserTable', () => {
  it('shows loading state', () => {
    renderWithProviders(<UserTable items={[]} loading />);
    expect(screen.getByTestId('users-loading')).toBeInTheDocument();
  });

  it('shows empty state when no items', () => {
    renderWithProviders(<UserTable items={[]} />);
    expect(screen.getByTestId('users-empty')).toBeInTheDocument();
  });

  it('renders rows for each user with detail link', () => {
    renderWithProviders(<UserTable items={items} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: '详情' });
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute('href', '/users/u1');
  });
});
