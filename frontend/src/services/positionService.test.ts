import axios from 'axios';
import {
  getInterviewFlowByPosition,
  getCandidatesByPosition,
  updateCandidateStage,
} from './positionService';
import { InterviewFlowResponse, Candidate, UpdateStageResponse } from '../types/position';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Helper to mock isAxiosError
const mockIsAxiosError = (value: boolean) => {
  (mockedAxios.isAxiosError as unknown as jest.Mock) = jest.fn().mockReturnValue(value);
};

describe('positionService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getInterviewFlowByPosition', () => {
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
              name: 'Initial Screening',
              orderIndex: 1,
            },
            {
              id: 2,
              interviewFlowId: 1,
              interviewTypeId: 2,
              name: 'Technical Interview',
              orderIndex: 2,
            },
          ],
        },
      },
    };

    it('should call correct endpoint with position ID', async () => {
      // ARRANGE
      mockedAxios.get.mockResolvedValueOnce({ data: mockInterviewFlowResponse });

      // ACT
      await getInterviewFlowByPosition(123);

      // ASSERT
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:3010/position/123/interviewflow'
      );
    });

    it('should return interview flow data on success', async () => {
      // ARRANGE
      mockedAxios.get.mockResolvedValueOnce({ data: mockInterviewFlowResponse });

      // ACT
      const result = await getInterviewFlowByPosition(1);

      // ASSERT
      expect(result).toEqual(mockInterviewFlowResponse);
    });

    it('should throw "Posición no encontrada" error for 404 response', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 404, data: { message: 'Not found' } },
      };
      mockedAxios.get.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(getInterviewFlowByPosition(999)).rejects.toThrow('Posición no encontrada');
    });

    it('should throw error message from API response', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 500, data: { message: 'Server error occurred' } },
      };
      mockedAxios.get.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(getInterviewFlowByPosition(1)).rejects.toThrow('Server error occurred');
    });

    it('should throw default error message when API response has no message', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 500, data: {} },
      };
      mockedAxios.get.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(getInterviewFlowByPosition(1)).rejects.toThrow(
        'Error al cargar el flujo de entrevistas'
      );
    });

    it('should throw network error for non-axios errors', async () => {
      // ARRANGE
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));
      mockIsAxiosError(false);

      // ACT & ASSERT
      await expect(getInterviewFlowByPosition(1)).rejects.toThrow(
        'Error de conexión. Por favor, intente nuevamente.'
      );
    });
  });

  describe('getCandidatesByPosition', () => {
    const mockCandidates: Candidate[] = [
      {
        fullName: 'Jane Smith',
        currentInterviewStep: 'Technical Interview',
        averageScore: 4,
        id: 1,
        applicationId: 1,
      },
      {
        fullName: 'Carlos García',
        currentInterviewStep: 'Initial Screening',
        averageScore: 0,
        id: 2,
        applicationId: 2,
      },
    ];

    it('should call correct endpoint with position ID', async () => {
      // ARRANGE
      mockedAxios.get.mockResolvedValueOnce({ data: mockCandidates });

      // ACT
      await getCandidatesByPosition(456);

      // ASSERT
      expect(mockedAxios.get).toHaveBeenCalledWith(
        'http://localhost:3010/position/456/candidates'
      );
    });

    it('should return candidates array on success', async () => {
      // ARRANGE
      mockedAxios.get.mockResolvedValueOnce({ data: mockCandidates });

      // ACT
      const result = await getCandidatesByPosition(1);

      // ASSERT
      expect(result).toEqual(mockCandidates);
      expect(result.length).toBe(2);
    });

    it('should return empty array when no candidates', async () => {
      // ARRANGE
      mockedAxios.get.mockResolvedValueOnce({ data: [] });

      // ACT
      const result = await getCandidatesByPosition(1);

      // ASSERT
      expect(result).toEqual([]);
      expect(result.length).toBe(0);
    });

    it('should throw "Posición no encontrada" error for 404 response', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 404, data: { message: 'Not found' } },
      };
      mockedAxios.get.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(getCandidatesByPosition(999)).rejects.toThrow('Posición no encontrada');
    });

    it('should throw error message from API response', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 500, data: { message: 'Database error' } },
      };
      mockedAxios.get.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(getCandidatesByPosition(1)).rejects.toThrow('Database error');
    });

    it('should throw default error message when API response has no message', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 500, data: {} },
      };
      mockedAxios.get.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(getCandidatesByPosition(1)).rejects.toThrow('Error al cargar los candidatos');
    });

    it('should throw network error for non-axios errors', async () => {
      // ARRANGE
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));
      mockIsAxiosError(false);

      // ACT & ASSERT
      await expect(getCandidatesByPosition(1)).rejects.toThrow(
        'Error de conexión. Por favor, intente nuevamente.'
      );
    });
  });

  describe('updateCandidateStage', () => {
    const mockUpdateResponse: UpdateStageResponse = {
      message: 'Candidate stage updated successfully',
      data: {
        id: 1,
        positionId: 1,
        candidateId: 1,
        applicationDate: '2024-06-04T13:34:58.304Z',
        currentInterviewStep: 3,
        notes: null,
        interviews: [],
      },
    };

    it('should call correct endpoint with candidate ID', async () => {
      // ARRANGE
      mockedAxios.put.mockResolvedValueOnce({ data: mockUpdateResponse });

      // ACT
      await updateCandidateStage(5, 10, 3);

      // ASSERT
      expect(mockedAxios.put).toHaveBeenCalledWith(
        'http://localhost:3010/candidates/5',
        {
          applicationId: 10,
          currentInterviewStep: 3,
        }
      );
    });

    it('should send correct request body with applicationId and interviewStepId', async () => {
      // ARRANGE
      mockedAxios.put.mockResolvedValueOnce({ data: mockUpdateResponse });

      // ACT
      await updateCandidateStage(1, 2, 4);

      // ASSERT
      expect(mockedAxios.put).toHaveBeenCalledWith(
        expect.any(String),
        {
          applicationId: 2,
          currentInterviewStep: 4,
        }
      );
    });

    it('should return update response on success', async () => {
      // ARRANGE
      mockedAxios.put.mockResolvedValueOnce({ data: mockUpdateResponse });

      // ACT
      const result = await updateCandidateStage(1, 1, 3);

      // ASSERT
      expect(result).toEqual(mockUpdateResponse);
      expect(result.message).toBe('Candidate stage updated successfully');
    });

    it('should throw "Datos inválidos" error for 400 response', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 400, data: { message: 'Invalid data' } },
      };
      mockedAxios.put.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(updateCandidateStage(1, 1, 999)).rejects.toThrow(
        'Datos inválidos. Por favor, verifique la información.'
      );
    });

    it('should throw "Candidato o aplicación no encontrada" error for 404 response', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 404, data: { message: 'Not found' } },
      };
      mockedAxios.put.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(updateCandidateStage(999, 1, 1)).rejects.toThrow(
        'Candidato o aplicación no encontrada'
      );
    });

    it('should throw error message from API response for 500 error', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 500, data: { message: 'Server crashed' } },
      };
      mockedAxios.put.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(updateCandidateStage(1, 1, 1)).rejects.toThrow('Server crashed');
    });

    it('should throw default error message when API response has no message', async () => {
      // ARRANGE
      const error = {
        isAxiosError: true,
        response: { status: 500, data: {} },
      };
      mockedAxios.put.mockRejectedValueOnce(error);
      mockIsAxiosError(true);

      // ACT & ASSERT
      await expect(updateCandidateStage(1, 1, 1)).rejects.toThrow(
        'Error al actualizar la etapa del candidato'
      );
    });

    it('should throw network error for non-axios errors', async () => {
      // ARRANGE
      mockedAxios.put.mockRejectedValueOnce(new Error('Connection timeout'));
      mockIsAxiosError(false);

      // ACT & ASSERT
      await expect(updateCandidateStage(1, 1, 1)).rejects.toThrow(
        'Error de conexión. Por favor, intente nuevamente.'
      );
    });
  });
});

