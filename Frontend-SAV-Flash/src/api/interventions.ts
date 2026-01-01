import axiosInstance from './axios';
import {
  ApiResponse,
  InterventionDto,
  CreateInterventionDto,
  UpdateInterventionDto,
  UpdateInterventionStatutDto,
  InterventionListDto,
  PieceUtiliseeDto,
  AddPieceUtiliseeDto,
  UpdatePieceUtiliseeDto,
  UpdateInterventionTechnicienDto,
  AssignTechnicienDto,
  InterventionNoteDto,
  CreateInterventionNoteDto,
  UpdateInterventionNoteDto,
} from '../types';

export const interventionsApi = {
  createIntervention: async (data: CreateInterventionDto): Promise<ApiResponse<InterventionDto>> => {
    const response = await axiosInstance.post<ApiResponse<InterventionDto>>('/api/interventions', data);
    return response.data;
  },

  getAllInterventions: async (
    page = 1,
    pageSize = 10,
    statut?: string
  ): Promise<ApiResponse<InterventionListDto>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionListDto>>('/api/interventions', {
      params: { page, pageSize, statut },
    });
    return response.data;
  },

  getInterventionById: async (id: number): Promise<ApiResponse<InterventionDto>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionDto>>(`/api/interventions/${id}`);
    return response.data;
  },

  updateIntervention: async (
    id: number,
    data: UpdateInterventionDto
  ): Promise<ApiResponse<InterventionDto>> => {
    const response = await axiosInstance.put<ApiResponse<InterventionDto>>(
      `/api/interventions/${id}`,
      data
    );
    return response.data;
  },

  updateInterventionStatut: async (
    id: number,
    data: UpdateInterventionStatutDto
  ): Promise<ApiResponse<InterventionDto>> => {
    const response = await axiosInstance.put<ApiResponse<InterventionDto>>(
      `/api/interventions/${id}/statut`,
      data
    );
    return response.data;
  },

  addPieceUtilisee: async (
    id: number,
    data: AddPieceUtiliseeDto
  ): Promise<ApiResponse<PieceUtiliseeDto>> => {
    const response = await axiosInstance.post<ApiResponse<PieceUtiliseeDto>>(
      `/api/interventions/${id}/pieces`,
      data
    );
    return response.data;
  },

  updatePieceUtilisee: async (
    pieceUtiliseeId: number,
    data: UpdatePieceUtiliseeDto
  ): Promise<ApiResponse<PieceUtiliseeDto>> => {
    const response = await axiosInstance.put<ApiResponse<PieceUtiliseeDto>>(
      `/api/interventions/pieces/${pieceUtiliseeId}`,
      data
    );
    return response.data;
  },

  deletePieceUtilisee: async (pieceUtiliseeId: number): Promise<ApiResponse<boolean>> => {
    const response = await axiosInstance.delete<ApiResponse<boolean>>(
      `/api/interventions/pieces/${pieceUtiliseeId}`
    );
    return response.data;
  },

  getInterventionsByReclamation: async (
    reclamationId: number
  ): Promise<ApiResponse<InterventionDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionDto[]>>(
      `/api/interventions/reclamation/${reclamationId}`
    );
    return response.data;
  },

  getInterventionsByTechnicien: async (
    technicienId: number
  ): Promise<ApiResponse<InterventionDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionDto[]>>(
      `/api/interventions/technicien/${technicienId}`
    );
    return response.data;
  },

  getMyInterventions: async (): Promise<ApiResponse<InterventionDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionDto[]>>(
      '/api/interventions/mes-interventions'
    );
    return response.data;
  },

  getInterventionsPlanifiees: async (): Promise<ApiResponse<InterventionDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionDto[]>>(
      '/api/interventions/planifiees'
    );
    return response.data;
  },

  updateInterventionTechnicien: async (
    id: number,
    data: AssignTechnicienDto
  ): Promise<ApiResponse<InterventionDto>> => {
    const response = await axiosInstance.patch<ApiResponse<InterventionDto>>(
      `/api/interventions/${id}/technicien`,
      data
    );
    return response.data;
  },

  updateInterventionByTechnicien: async (
    id: number,
    data: UpdateInterventionTechnicienDto
  ): Promise<ApiResponse<InterventionDto>> => {
    const response = await axiosInstance.patch<ApiResponse<InterventionDto>>(
      `/api/interventions/${id}/update-by-technicien`,
      data
    );
    return response.data;
  },

  deleteIntervention: async (id: number): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete<ApiResponse<void>>(`/api/interventions/${id}`);
    return response.data;
  },

  genererFacture: async (id: number): Promise<ApiResponse<string>> => {
    const response = await axiosInstance.get<ApiResponse<string>>(`/api/interventions/${id}/facture`);
    return response.data;
  },

  getInterventionNotes: async (id: number): Promise<ApiResponse<InterventionNoteDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<InterventionNoteDto[]>>(`/api/interventions/${id}/notes`);
    return response.data;
  },

  addInterventionNote: async (id: number, data: CreateInterventionNoteDto): Promise<ApiResponse<InterventionNoteDto>> => {
    const response = await axiosInstance.post<ApiResponse<InterventionNoteDto>>(`/api/interventions/${id}/notes`, data);
    return response.data;
  },

  updateInterventionNote: async (noteId: number, data: UpdateInterventionNoteDto): Promise<ApiResponse<InterventionNoteDto>> => {
    const response = await axiosInstance.put<ApiResponse<InterventionNoteDto>>(`/api/interventions/notes/${noteId}`, data);
    return response.data;
  },

  deleteInterventionNote: async (noteId: number): Promise<ApiResponse<boolean>> => {
    const response = await axiosInstance.delete<ApiResponse<boolean>>(`/api/interventions/notes/${noteId}`);
    return response.data;
  },

  getInterventionsStats: async (): Promise<ApiResponse<any>> => {
    const response = await axiosInstance.get<ApiResponse<any>>('/api/interventions/stats');
    return response.data;
  },
};

