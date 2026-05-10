import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { UserListPage } from './UserListPage';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('UserListPage', () => {
  it('loads and renders users from the mock API', async () => {
    renderWithProviders(<UserListPage />);
    expect(await screen.findByText('Alice Wang')).toBeInTheDocument();
    expect(screen.getByText(/共 5 条/)).toBeInTheDocument();
  });

  it('filters users by search input', async () => {
    const user = userEvent.setup();
    renderWithProviders(<UserListPage />);
    await screen.findByText('Alice Wang');
    await user.type(screen.getByLabelText('搜索用户'), 'bob');
    await waitFor(() => {
      expect(screen.queryByText('Alice Wang')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Bob Chen')).toBeInTheDocument();
  });
});
