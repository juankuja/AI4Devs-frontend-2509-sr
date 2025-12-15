/**
 * TypeScript interfaces for Position Detail feature
 */

export interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;
  orderIndex: number;
}

export interface InterviewFlowDetails {
  id: number;
  description: string;
  interviewSteps: InterviewStep[];
}

export interface InterviewFlowData {
  positionName: string;
  interviewFlow: InterviewFlowDetails;
}

export interface InterviewFlowResponse {
  interviewFlow: InterviewFlowData;
}

export interface Candidate {
  fullName: string;
  currentInterviewStep: string;
  averageScore: number;
  id: number;
  applicationId: number;
}

export interface UpdateStageRequest {
  applicationId: number;
  currentInterviewStep: number;
}

export interface UpdateStageResponse {
  message: string;
  data: {
    id: number;
    positionId: number;
    candidateId: number;
    applicationDate: string;
    currentInterviewStep: number;
    notes: string | null;
    interviews: unknown[];
  };
}
