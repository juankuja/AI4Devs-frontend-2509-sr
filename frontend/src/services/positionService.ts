import axios from 'axios';
import { 
  InterviewFlowResponse, 
  Candidate, 
  UpdateStageResponse 
} from '../types/position';

const API_BASE_URL = 'http://localhost:3010';

/**
 * Fetches the interview flow configuration for a specific position
 * @param positionId - The ID of the position
 * @returns Promise with the interview flow data
 */
export const getInterviewFlowByPosition = async (
  positionId: number
): Promise<InterviewFlowResponse> => {
  try {
    const response = await axios.get<InterviewFlowResponse>(
      `${API_BASE_URL}/position/${positionId}/interviewflow`
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('Posición no encontrada');
      }
      throw new Error(
        error.response?.data?.message || 'Error al cargar el flujo de entrevistas'
      );
    }
    throw new Error('Error de conexión. Por favor, intente nuevamente.');
  }
};

/**
 * Fetches all candidates for a specific position
 * @param positionId - The ID of the position
 * @returns Promise with the array of candidates
 */
export const getCandidatesByPosition = async (
  positionId: number
): Promise<Candidate[]> => {
  try {
    const response = await axios.get<Candidate[]>(
      `${API_BASE_URL}/position/${positionId}/candidates`
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error('Posición no encontrada');
      }
      throw new Error(
        error.response?.data?.message || 'Error al cargar los candidatos'
      );
    }
    throw new Error('Error de conexión. Por favor, intente nuevamente.');
  }
};

/**
 * Updates the interview stage for a candidate
 * @param candidateId - The ID of the candidate
 * @param applicationId - The ID of the application
 * @param interviewStepId - The ID of the new interview step
 * @returns Promise with the update response
 */
export const updateCandidateStage = async (
  candidateId: number,
  applicationId: number,
  interviewStepId: number
): Promise<UpdateStageResponse> => {
  try {
    const response = await axios.put<UpdateStageResponse>(
      `${API_BASE_URL}/candidates/${candidateId}`,
      {
        applicationId,
        currentInterviewStep: interviewStepId,
      }
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 400) {
        throw new Error('Datos inválidos. Por favor, verifique la información.');
      }
      if (error.response?.status === 404) {
        throw new Error('Candidato o aplicación no encontrada');
      }
      throw new Error(
        error.response?.data?.message || 'Error al actualizar la etapa del candidato'
      );
    }
    throw new Error('Error de conexión. Por favor, intente nuevamente.');
  }
};



