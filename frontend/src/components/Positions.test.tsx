import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Positions from './Positions';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Helper function to render component with router
const renderWithRouter = () => {
  return render(
    <MemoryRouter initialEntries={['/positions']}>
      <Routes>
        <Route path="/positions" element={<Positions />} />
      </Routes>
    </MemoryRouter>
  );
};

describe('Positions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  describe('rendering', () => {
    it('should render the page title', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      expect(screen.getByText('Posiciones')).toBeInTheDocument();
    });

    it('should render all position cards', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
      expect(screen.getByText('Junior Android Engineer')).toBeInTheDocument();
      expect(screen.getByText('Product Manager')).toBeInTheDocument();
    });

    it('should render filter controls', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      expect(screen.getByPlaceholderText('Buscar por título')).toBeInTheDocument();
      // There are 2 select elements (status and manager)
      const selects = screen.getAllByRole('combobox');
      expect(selects.length).toBe(2);
    });

    it('should render manager names on cards', () => {
      // ACT
      renderWithRouter();

      // ASSERT - Manager names appear in both cards and dropdown
      expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Jane Smith').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Alex Jones').length).toBeGreaterThan(0);
    });

    it('should render deadlines on cards', () => {
      // ACT
      renderWithRouter();

      // ASSERT - Use regex to find dates within card text
      expect(screen.getByText(/2024-12-31/)).toBeInTheDocument();
      expect(screen.getByText(/2024-11-15/)).toBeInTheDocument();
      expect(screen.getByText(/2024-07-31/)).toBeInTheDocument();
    });

    it('should render status badges with correct colors', () => {
      // ACT
      renderWithRouter();

      // ASSERT - Get badges by their class
      const badges = document.querySelectorAll('.badge');
      expect(badges.length).toBe(3);
      
      // Check that we have badges with the correct colors
      const warningBadges = document.querySelectorAll('.badge.bg-warning');
      expect(warningBadges.length).toBe(1);
      
      const successBadges = document.querySelectorAll('.badge.bg-success');
      expect(successBadges.length).toBe(1);
      
      const secondaryBadges = document.querySelectorAll('.badge.bg-secondary');
      expect(secondaryBadges.length).toBe(1);
    });

    it('should render Ver proceso buttons for all positions', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      expect(screen.getByTestId('view-process-1')).toBeInTheDocument();
      expect(screen.getByTestId('view-process-2')).toBeInTheDocument();
      expect(screen.getByTestId('view-process-3')).toBeInTheDocument();
    });

    it('should render Editar buttons for all positions', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      const editButtons = screen.getAllByText('Editar');
      expect(editButtons.length).toBe(3);
    });
  });

  describe('navigation', () => {
    it('should navigate to position detail when clicking Ver proceso', async () => {
      // ARRANGE
      renderWithRouter();

      // ACT
      await act(async () => {
        userEvent.click(screen.getByTestId('view-process-1'));
      });

      // ASSERT
      expect(mockNavigate).toHaveBeenCalledWith('/positions/1');
    });

    it('should navigate to correct position detail for each position', async () => {
      // ARRANGE
      renderWithRouter();

      // ACT & ASSERT for position 2
      await act(async () => {
        userEvent.click(screen.getByTestId('view-process-2'));
      });
      expect(mockNavigate).toHaveBeenCalledWith('/positions/2');

      // Clear mock
      mockNavigate.mockClear();

      // ACT & ASSERT for position 3
      await act(async () => {
        userEvent.click(screen.getByTestId('view-process-3'));
      });
      expect(mockNavigate).toHaveBeenCalledWith('/positions/3');
    });
  });

  describe('filter controls', () => {
    it('should render title search input', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      const searchInput = screen.getByPlaceholderText('Buscar por título');
      expect(searchInput).toHaveAttribute('type', 'text');
    });

    it('should render date filter input', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      const dateInput = screen.getByPlaceholderText('Buscar por fecha');
      expect(dateInput).toHaveAttribute('type', 'date');
    });

    it('should render status filter dropdown with all options', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      expect(screen.getByRole('option', { name: 'Estado' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Abierto' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Contratado' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Cerrado' })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: 'Borrador' })).toBeInTheDocument();
    });

    it('should render manager filter dropdown with all options', () => {
      // ACT
      renderWithRouter();

      // ASSERT
      expect(screen.getByRole('option', { name: 'Manager' })).toBeInTheDocument();
      expect(screen.getAllByRole('option', { name: 'John Doe' }).length).toBeGreaterThan(0);
      expect(screen.getAllByRole('option', { name: 'Jane Smith' }).length).toBeGreaterThan(0);
      expect(screen.getAllByRole('option', { name: 'Alex Jones' }).length).toBeGreaterThan(0);
    });
  });
});

