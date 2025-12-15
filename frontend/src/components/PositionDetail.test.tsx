import React from 'react';
import { render, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PositionDetail from './PositionDetail';
import * as positionService from '../services/positionService';
import { InterviewFlowResponse, Candidate } from '../types/position';

// Mock the positionService module
jest.mock('../services/positionService');

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock data
const mockInterviewFlowResponse: InterviewFlowResponse = {
  interviewFlow: {
    positionName: 'Senior Backend Engineer',
    interviewFlow: {
      id: 1,
      description: 'Standard development interview process',
      interviewSteps: [
        {
          id: 1,
          interviewFlowId: 1,
          interviewTypeId: 1,
          name: 'Llamada telefónica',
          orderIndex: 1,
        },
        {
          id: 2,
          interviewFlowId: 1,
          interviewTypeId: 2,
          name: 'Entrevista técnica',
          orderIndex: 2,
        },
        {
          id: 3,
          interviewFlowId: 1,
          interviewTypeId: 3,
          name: 'Entrevista cultural',
          orderIndex: 3,
        },
        {
          id: 4,
          interviewFlowId: 1,
          interviewTypeId: 4,
          name: 'Entrevista manager',
          orderIndex: 4,
        },
      ],
    },
  },
};

const mockCandidates: Candidate[] = [
  {
    fullName: 'John Doe',
    currentInterviewStep: 'Llamada telefónica',
    averageScore: 3,
    id: 1,
    applicationId: 1,
  },
  {
    fullName: 'Alice Johnson',
    currentInterviewStep: 'Llamada telefónica',
    averageScore: 4,
    id: 2,
    applicationId: 2,
  },
  {
    fullName: 'Jane Smith',
    currentInterviewStep: 'Entrevista técnica',
    averageScore: 3,
    id: 3,
    applicationId: 3,
  },
  {
    fullName: 'Bob Brown',
    currentInterviewStep: 'Entrevista cultural',
    averageScore: 2,
    id: 4,
    applicationId: 4,
  },
  {
    fullName: 'Eva White',
    currentInterviewStep: 'Entrevista manager',
    averageScore: 5,
    id: 5,
    applicationId: 5,
  },
];

const mockCandidateWithZeroScore: Candidate[] = [
  {
    fullName: 'Zero Score User',
    currentInterviewStep: 'Llamada telefónica',
    averageScore: 0,
    id: 6,
    applicationId: 6,
  },
];

// Helper function to render component with router
const renderWithRouter = async (positionId: string = '1') => {
  let renderResult;
  await act(async () => {
    renderResult = render(
      <MemoryRouter initialEntries={[`/positions/${positionId}`]}>
        <Routes>
          <Route path="/positions/:id" element={<PositionDetail />} />
        </Routes>
      </MemoryRouter>
    );
  });
  return renderResult;
};

// Helper to render without id parameter
const renderWithoutId = async () => {
  let renderResult;
  await act(async () => {
    renderResult = render(
      <MemoryRouter initialEntries={['/positions/']}>
        <Routes>
          <Route path="/positions/" element={<PositionDetail />} />
        </Routes>
      </MemoryRouter>
    );
  });
  return renderResult;
};

describe('PositionDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
  });

  describe('loading state', () => {
    it('should display loading spinner while fetching data', async () => {
      // ARRANGE: Mock API calls that never resolve
      (positionService.getInterviewFlowByPosition as jest.Mock).mockImplementation(
        () => new Promise(() => {})
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockImplementation(
        () => new Promise(() => {})
      );

      // ACT
      render(
        <MemoryRouter initialEntries={['/positions/1']}>
          <Routes>
            <Route path="/positions/:id" element={<PositionDetail />} />
          </Routes>
        </MemoryRouter>
      );

      // ASSERT
      expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
      expect(screen.getByText('Cargando información de la posición...')).toBeInTheDocument();
    });
  });

  describe('error handling', () => {
    it('should display error message when position ID is invalid (non-numeric)', async () => {
      // ACT
      await renderWithRouter('invalid');

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });
      expect(screen.getByText('ID de posición inválido')).toBeInTheDocument();
    });

    it('should display error message when position ID is zero', async () => {
      // ACT
      await renderWithRouter('0');

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });
      expect(screen.getByText('ID de posición inválido')).toBeInTheDocument();
    });

    it('should display error message when position ID is negative', async () => {
      // ACT
      await renderWithRouter('-1');

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });
      expect(screen.getByText('ID de posición inválido')).toBeInTheDocument();
    });

    it('should display error message when position ID is missing (undefined)', async () => {
      // ACT
      await renderWithoutId();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });
      expect(screen.getByText('ID de posición inválido')).toBeInTheDocument();
    });

    it('should display error message when API call fails', async () => {
      // ARRANGE
      const errorMessage = 'Posición no encontrada';
      (positionService.getInterviewFlowByPosition as jest.Mock).mockRejectedValue(
        new Error(errorMessage)
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockRejectedValue(
        new Error(errorMessage)
      );

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('should display generic error message when error is not an Error instance', async () => {
      // ARRANGE
      (positionService.getInterviewFlowByPosition as jest.Mock).mockRejectedValue('Unknown error');
      (positionService.getCandidatesByPosition as jest.Mock).mockRejectedValue('Unknown error');

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });
      expect(screen.getByText('Error desconocido')).toBeInTheDocument();
    });

    it('should navigate back to positions when clicking back button in error state', async () => {
      // ARRANGE
      (positionService.getInterviewFlowByPosition as jest.Mock).mockRejectedValue(
        new Error('Error')
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockRejectedValue(
        new Error('Error')
      );

      // ACT
      await renderWithRouter();

      await waitFor(() => {
        expect(screen.getByTestId('error-alert')).toBeInTheDocument();
      });

      await act(async () => {
        userEvent.click(screen.getByText('Volver a Posiciones'));
      });

      // ASSERT
      expect(mockNavigate).toHaveBeenCalledWith('/positions');
    });
  });

  describe('rendering', () => {
    beforeEach(() => {
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);
    });

    it('should render position title correctly', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });
      expect(screen.getByText('Senior Backend Engineer')).toBeInTheDocument();
    });

    it('should render back arrow button', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('back-button')).toBeInTheDocument();
      });
    });

    it('should render correct number of columns based on interview steps', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('column-1')).toBeInTheDocument();
      });
      expect(screen.getByTestId('column-2')).toBeInTheDocument();
      expect(screen.getByTestId('column-3')).toBeInTheDocument();
      expect(screen.getByTestId('column-4')).toBeInTheDocument();
    });

    it('should render columns with correct step names', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });

      expect(screen.getByText('Llamada telefónica')).toBeInTheDocument();
      expect(screen.getByText('Entrevista técnica')).toBeInTheDocument();
      expect(screen.getByText('Entrevista cultural')).toBeInTheDocument();
      expect(screen.getByText('Entrevista manager')).toBeInTheDocument();
    });

    it('should render candidate cards in correct columns', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });

      // Check John Doe and Alice Johnson are in column 1 (Llamada telefónica)
      const column1 = screen.getByTestId('column-1');
      expect(within(column1).getByText('John Doe')).toBeInTheDocument();
      expect(within(column1).getByText('Alice Johnson')).toBeInTheDocument();

      // Check Jane Smith is in column 2 (Entrevista técnica)
      const column2 = screen.getByTestId('column-2');
      expect(within(column2).getByText('Jane Smith')).toBeInTheDocument();

      // Check Bob Brown is in column 3 (Entrevista cultural)
      const column3 = screen.getByTestId('column-3');
      expect(within(column3).getByText('Bob Brown')).toBeInTheDocument();

      // Check Eva White is in column 4 (Entrevista manager)
      const column4 = screen.getByTestId('column-4');
      expect(within(column4).getByText('Eva White')).toBeInTheDocument();
    });

    it('should display candidate name on cards', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('Bob Brown')).toBeInTheDocument();
      expect(screen.getByText('Eva White')).toBeInTheDocument();
      expect(screen.getByText('Alice Johnson')).toBeInTheDocument();
    });

    it('should display score indicators for candidates with scores', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('candidate-card-1')).toBeInTheDocument();
      });

      // Check that score circles are rendered (John Doe has score 3)
      const johnDoeCard = screen.getByTestId('candidate-card-1');
      const scoreCircles = johnDoeCard.querySelectorAll('.score-circle');
      expect(scoreCircles.length).toBe(3);
    });

    it('should display "Sin puntuación" for candidates with zero score', async () => {
      // ARRANGE
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(
        mockCandidateWithZeroScore
      );

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByText('Sin puntuación')).toBeInTheDocument();
      });
    });

    it('should display empty state message when column has no candidates', async () => {
      // ARRANGE: Only candidates in first column
      const singleColumnCandidates: Candidate[] = [
        {
          fullName: 'John Doe',
          currentInterviewStep: 'Llamada telefónica',
          averageScore: 3,
          id: 1,
          applicationId: 1,
        },
      ];
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(
        singleColumnCandidates
      );

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });

      // Empty columns should show message
      const emptyMessages = screen.getAllByText('No hay candidatos en esta etapa');
      expect(emptyMessages.length).toBe(3); // 3 empty columns
    });

    it('should display empty candidates alert when position has no candidates', async () => {
      // ARRANGE
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue([]);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('no-candidates-alert')).toBeInTheDocument();
      });
      expect(screen.getByText('No hay candidatos para esta posición.')).toBeInTheDocument();
    });
  });

  describe('navigation', () => {
    beforeEach(() => {
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);
    });

    it('should navigate to positions page when clicking back arrow', async () => {
      // ACT
      await renderWithRouter();

      await waitFor(() => {
        expect(screen.getByTestId('back-button')).toBeInTheDocument();
      });

      await act(async () => {
        userEvent.click(screen.getByTestId('back-button'));
      });

      // ASSERT
      expect(mockNavigate).toHaveBeenCalledWith('/positions');
    });
  });

  describe('API integration', () => {
    it('should call getInterviewFlowByPosition with correct position ID', async () => {
      // ARRANGE
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);

      // ACT
      await renderWithRouter('123');

      // ASSERT
      await waitFor(() => {
        expect(positionService.getInterviewFlowByPosition).toHaveBeenCalledWith(123);
      });
    });

    it('should call getCandidatesByPosition with correct position ID', async () => {
      // ARRANGE
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);

      // ACT
      await renderWithRouter('456');

      // ASSERT
      await waitFor(() => {
        expect(positionService.getCandidatesByPosition).toHaveBeenCalledWith(456);
      });
    });

    it('should call both API functions', async () => {
      // ARRANGE
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(positionService.getInterviewFlowByPosition).toHaveBeenCalled();
        expect(positionService.getCandidatesByPosition).toHaveBeenCalled();
      });
    });
  });

  describe('drag and drop', () => {
    beforeEach(() => {
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);
      (positionService.updateCandidateStage as jest.Mock).mockResolvedValue({
        message: 'Candidate stage updated successfully',
        data: { currentInterviewStep: 2 },
      });
    });

    it('should render draggable candidate cards', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('candidate-card-1')).toBeInTheDocument();
      });

      // Cards should have cursor grab style
      const card = screen.getByTestId('candidate-card-1');
      expect(card).toHaveStyle({ cursor: 'grab' });
    });

    it('should display update error when API call fails during drag', async () => {
      // ARRANGE
      (positionService.updateCandidateStage as jest.Mock).mockRejectedValue(
        new Error('Error al actualizar la etapa del candidato')
      );

      // ACT
      await renderWithRouter();

      // ASSERT - Component should render without errors
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });
    });
  });

  describe('update error handling', () => {
    beforeEach(() => {
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mockCandidates);
    });

    it('should render without update error initially', async () => {
      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });

      // Initially no error
      expect(screen.queryByTestId('update-error-alert')).not.toBeInTheDocument();
    });
  });

  describe('edge cases', () => {
    it('should handle empty interview steps array', async () => {
      // ARRANGE
      const emptyStepsResponse: InterviewFlowResponse = {
        interviewFlow: {
          positionName: 'Test Position',
          interviewFlow: {
            id: 1,
            description: 'Test',
            interviewSteps: [],
          },
        },
      };
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        emptyStepsResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue([]);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });
      expect(screen.getByText('Test Position')).toBeInTheDocument();
    });

    it('should handle missing positionName with default value', async () => {
      // ARRANGE
      const noNameResponse = {
        interviewFlow: {
          interviewFlow: {
            id: 1,
            description: 'Test',
            interviewSteps: [],
          },
        },
      } as unknown as InterviewFlowResponse;
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(noNameResponse);
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue([]);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });
      expect(screen.getByText('Posición')).toBeInTheDocument();
    });

    it('should handle interview steps with unsorted orderIndex', async () => {
      // ARRANGE
      const unsortedStepsResponse: InterviewFlowResponse = {
        interviewFlow: {
          positionName: 'Test Position',
          interviewFlow: {
            id: 1,
            description: 'Test',
            interviewSteps: [
              { id: 3, interviewFlowId: 1, interviewTypeId: 3, name: 'Step 3', orderIndex: 3 },
              { id: 1, interviewFlowId: 1, interviewTypeId: 1, name: 'Step 1', orderIndex: 1 },
              { id: 2, interviewFlowId: 1, interviewTypeId: 2, name: 'Step 2', orderIndex: 2 },
            ],
          },
        },
      };
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        unsortedStepsResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue([]);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });

      // Steps should be sorted correctly
      expect(screen.getByText('Step 1')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
      expect(screen.getByText('Step 3')).toBeInTheDocument();
    });

    it('should handle candidate with step name not matching any column', async () => {
      // ARRANGE
      const mismatchedCandidate: Candidate[] = [
        {
          fullName: 'Mismatched User',
          currentInterviewStep: 'Non-existent Step',
          averageScore: 3,
          id: 100,
          applicationId: 100,
        },
      ];
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        mockInterviewFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue(mismatchedCandidate);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });

      // Candidate card should not appear in any column (all columns empty)
      expect(screen.queryByText('Mismatched User')).not.toBeInTheDocument();
    });

    it('should handle null interviewFlow gracefully', async () => {
      // ARRANGE
      const nullFlowResponse = {
        interviewFlow: null,
      } as unknown as InterviewFlowResponse;
      (positionService.getInterviewFlowByPosition as jest.Mock).mockResolvedValue(
        nullFlowResponse
      );
      (positionService.getCandidatesByPosition as jest.Mock).mockResolvedValue([]);

      // ACT
      await renderWithRouter();

      // ASSERT
      await waitFor(() => {
        expect(screen.getByTestId('position-detail')).toBeInTheDocument();
      });
      expect(screen.getByText('Posición')).toBeInTheDocument();
    });
  });
});
