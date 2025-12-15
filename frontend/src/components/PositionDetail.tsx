import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
} from '@dnd-kit/core';
import { InterviewStep, Candidate, InterviewFlowResponse } from '../types/position';
import {
  getInterviewFlowByPosition,
  getCandidatesByPosition,
  updateCandidateStage,
} from '../services/positionService';

// Candidate Card Component
interface CandidateCardProps {
  candidate: Candidate;
  isDragging?: boolean;
}

const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, isDragging }) => {
  const renderScoreIndicators = (score: number) => {
    if (score === 0) {
      return <span className="text-muted small">Sin puntuación</span>;
    }
    const circles = [];
    const roundedScore = Math.round(score);
    for (let i = 0; i < roundedScore; i++) {
      circles.push(
        <span
          key={i}
          className="score-circle"
          style={{
            display: 'inline-block',
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: '#28a745',
            marginRight: '3px',
          }}
          aria-hidden="true"
        />
      );
    }
    return (
      <div aria-label={`Puntuación: ${roundedScore}`}>
        {circles}
      </div>
    );
  };

  return (
    <Card
      className={`mb-2 shadow-sm candidate-card ${isDragging ? 'opacity-50' : ''}`}
      style={{
        cursor: 'grab',
        transition: 'box-shadow 0.2s, opacity 0.2s',
      }}
      data-testid={`candidate-card-${candidate.id}`}
    >
      <Card.Body className="p-3">
        <Card.Title className="h6 mb-2">{candidate.fullName}</Card.Title>
        {renderScoreIndicators(candidate.averageScore)}
      </Card.Body>
    </Card>
  );
};

// Draggable Candidate Component
interface DraggableCandidateProps {
  candidate: Candidate;
  disabled?: boolean;
}

const DraggableCandidate: React.FC<DraggableCandidateProps> = ({ candidate, disabled }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: candidate.id,
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ 
        touchAction: 'none',
        opacity: isDragging ? 0.5 : 1,
      }}
    >
      <CandidateCard candidate={candidate} isDragging={isDragging} />
    </div>
  );
};

// Droppable Column Component
interface DroppableColumnProps {
  step: InterviewStep;
  candidates: Candidate[];
  isUpdating?: boolean;
}

const DroppableColumn: React.FC<DroppableColumnProps> = ({ step, candidates, isUpdating }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: step.id,
  });

  return (
    <Card
      className={`h-100 shadow-sm ${isOver ? 'border-primary border-2' : ''}`}
      style={{
        backgroundColor: '#f8f9fa',
        minHeight: '300px',
        transition: 'border-color 0.2s, border-width 0.2s',
      }}
      data-testid={`column-${step.id}`}
    >
      <Card.Header className="fw-bold bg-white">{step.name}</Card.Header>
      <Card.Body
        ref={setNodeRef}
        className="p-3"
        style={{ minHeight: '250px' }}
      >
        {candidates.length === 0 ? (
          <p className="text-muted text-center small">
            No hay candidatos en esta etapa
          </p>
        ) : (
          candidates.map((candidate) => (
            <DraggableCandidate 
              key={candidate.id} 
              candidate={candidate}
              disabled={isUpdating}
            />
          ))
        )}
      </Card.Body>
    </Card>
  );
};

// Main Component
const PositionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [positionData, setPositionData] = useState<InterviewFlowResponse | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [activeCandidate, setActiveCandidate] = useState<Candidate | null>(null);
  const [updateError, setUpdateError] = useState<string>('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Load position data and candidates
  const loadData = useCallback(async () => {
    if (!id) {
      setError('ID de posición inválido');
      setIsLoading(false);
      return;
    }

    const positionId = parseInt(id, 10);
    if (isNaN(positionId) || positionId <= 0) {
      setError('ID de posición inválido');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const [flowData, candidatesData] = await Promise.all([
        getInterviewFlowByPosition(positionId),
        getCandidatesByPosition(positionId),
      ]);

      setPositionData(flowData);
      setCandidates(candidatesData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Get sorted interview steps
  const getSortedSteps = (): InterviewStep[] => {
    if (!positionData?.interviewFlow?.interviewFlow?.interviewSteps) {
      return [];
    }
    return [...positionData.interviewFlow.interviewFlow.interviewSteps].sort(
      (a, b) => a.orderIndex - b.orderIndex
    );
  };

  // Get candidates for a specific step
  const getCandidatesForStep = (stepName: string): Candidate[] => {
    return candidates.filter(
      (candidate) => candidate.currentInterviewStep === stepName
    );
  };

  // Find step by name
  const findStepByName = (name: string): InterviewStep | undefined => {
    return positionData?.interviewFlow?.interviewFlow?.interviewSteps.find(
      (step) => step.name === name
    );
  };

  // Handle back navigation
  const handleBack = () => {
    navigate('/positions');
  };

  // Handle drag start
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const candidateId = parseInt(String(active.id), 10);
    const candidate = candidates.find((c) => c.id === candidateId);
    if (candidate) {
      setActiveCandidate(candidate);
    }
  };

  // Handle drag end
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCandidate(null);

    if (!over || !active) {
      return;
    }

    const targetStepId = parseInt(String(over.id), 10);
    const candidateId = parseInt(String(active.id), 10);
    const candidate = candidates.find((c) => c.id === candidateId);

    if (!candidate) {
      return;
    }

    // Find current and target steps
    const currentStep = findStepByName(candidate.currentInterviewStep);
    const targetStep = positionData?.interviewFlow?.interviewFlow?.interviewSteps.find(
      (s) => s.id === targetStepId
    );

    if (!targetStep || currentStep?.id === targetStepId) {
      return;
    }

    // Save previous state for rollback
    const previousCandidates = [...candidates];

    // Optimistic update
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? { ...c, currentInterviewStep: targetStep.name }
          : c
      )
    );

    setIsUpdating(true);
    setUpdateError('');

    try {
      await updateCandidateStage(
        candidate.id,
        candidate.applicationId,
        targetStepId
      );
    } catch (err) {
      // Revert on error
      setCandidates(previousCandidates);
      setUpdateError(
        err instanceof Error
          ? err.message
          : 'Error al actualizar la etapa del candidato'
      );
    } finally {
      setIsUpdating(false);
    }
  };

  // Render loading state
  if (isLoading) {
    return (
      <Container className="mt-5">
        <div className="text-center" data-testid="loading-spinner">
          <Spinner animation="border" role="status" />
          <p className="mt-2">Cargando información de la posición...</p>
        </div>
      </Container>
    );
  }

  // Render error state
  if (error) {
    return (
      <Container className="mt-5">
        <Alert variant="danger" data-testid="error-alert">
          <Alert.Heading>Error</Alert.Heading>
          <p>{error}</p>
          <hr />
          <div className="d-flex justify-content-start">
            <button
              className="btn btn-outline-danger"
              onClick={handleBack}
              type="button"
            >
              Volver a Posiciones
            </button>
          </div>
        </Alert>
      </Container>
    );
  }

  const sortedSteps = getSortedSteps();
  const positionName = positionData?.interviewFlow?.positionName || 'Posición';

  return (
    <Container className="mt-5" data-testid="position-detail">
      {/* Header with back arrow and title */}
      <Row className="mb-4 align-items-center">
        <Col>
          <div className="d-flex align-items-center">
            <ArrowLeft
              size={24}
              className="me-3"
              style={{ cursor: 'pointer' }}
              onClick={handleBack}
              role="button"
              aria-label="Volver a posiciones"
              data-testid="back-button"
            />
            <h2 className="mb-0">{positionName}</h2>
            {isUpdating && (
              <Spinner
                animation="border"
                size="sm"
                className="ms-3"
                role="status"
                aria-label="Actualizando..."
              />
            )}
          </div>
        </Col>
      </Row>

      {/* Update error message */}
      {updateError && (
        <Row className="mb-3">
          <Col>
            <Alert
              variant="danger"
              dismissible
              onClose={() => setUpdateError('')}
              data-testid="update-error-alert"
            >
              {updateError}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Empty candidates state */}
      {candidates.length === 0 && (
        <Row className="mb-3">
          <Col>
            <Alert variant="info" data-testid="no-candidates-alert">
              No hay candidatos para esta posición.
            </Alert>
          </Col>
        </Row>
      )}

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <Row className="flex-nowrap overflow-auto pb-3" style={{ minHeight: '400px' }}>
          {sortedSteps.map((step) => (
            <Col
              key={step.id}
              xs={12}
              md={6}
              lg={3}
              className="mb-3 mb-md-0"
              style={{ minWidth: '280px' }}
            >
              <DroppableColumn
                step={step}
                candidates={getCandidatesForStep(step.name)}
                isUpdating={isUpdating}
              />
            </Col>
          ))}
        </Row>

        {/* Drag overlay for visual feedback */}
        <DragOverlay>
          {activeCandidate ? (
            <CandidateCard candidate={activeCandidate} isDragging />
          ) : null}
        </DragOverlay>
      </DndContext>
    </Container>
  );
};

export default PositionDetail;
