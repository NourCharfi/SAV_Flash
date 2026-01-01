import axiosInstance from './axios';
import {
  ApiResponse,
  ArticleDto,
  CreateArticleDto,
  UpdateArticleDto,
  ArticleListDto,
  PieceDetacheeDto,
  CreatePieceDetacheeDto,
  ArticleStatsDto,
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '../types';

export const articlesApi = {
  getArticles: async (
    page = 1,
    pageSize = 10,
    search?: string,
    categoryId?: number
  ): Promise<ApiResponse<ArticleListDto>> => {
    const response = await axiosInstance.get<ApiResponse<ArticleListDto>>('/api/articles', {
      params: { page, pageSize, search, categoryId },
    });
    return response.data;
  },

  getArticleById: async (id: number): Promise<ApiResponse<ArticleDto>> => {
    const response = await axiosInstance.get<ApiResponse<ArticleDto>>(`/api/articles/${id}`);
    return response.data;
  },

  createArticle: async (data: CreateArticleDto): Promise<ApiResponse<ArticleDto>> => {
    const response = await axiosInstance.post<ApiResponse<ArticleDto>>('/api/articles', data);
    return response.data;
  },

  updateArticle: async (id: number, data: UpdateArticleDto): Promise<ApiResponse<ArticleDto>> => {
    const response = await axiosInstance.put<ApiResponse<ArticleDto>>(`/api/articles/${id}`, data);
    return response.data;
  },

  deleteArticle: async (id: number): Promise<ApiResponse<void>> => {
    const response = await axiosInstance.delete<ApiResponse<void>>(`/api/articles/${id}`);
    return response.data;
  },

  getPiecesDetachees: async (articleId: number): Promise<ApiResponse<PieceDetacheeDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<PieceDetacheeDto[]>>(
      `/api/articles/${articleId}/pieces-detachees`
    );
    return response.data;
  },

  getArticlesStats: async (): Promise<ApiResponse<ArticleStatsDto>> => {
    const response = await axiosInstance.get<ApiResponse<ArticleStatsDto>>('/api/articles/stats');
    return response.data;
  },

  createPieceDetachee: async (
    data: CreatePieceDetacheeDto
  ): Promise<ApiResponse<PieceDetacheeDto>> => {
    const response = await axiosInstance.post<ApiResponse<PieceDetacheeDto>>(
      '/api/pieces-detachees',
      data
    );
    return response.data;
  },

  getPieceDetacheeById: async (id: number): Promise<ApiResponse<PieceDetacheeDto>> => {
    const response = await axiosInstance.get<ApiResponse<PieceDetacheeDto>>(
      `/api/pieces-detachees/${id}`
    );
    return response.data;
  },

  // Category APIs
  getCategories: async (): Promise<ApiResponse<CategoryDto[]>> => {
    const response = await axiosInstance.get<ApiResponse<CategoryDto[]>>('/api/categories');
    return response.data;
  },

  getCategoryById: async (id: number): Promise<ApiResponse<CategoryDto>> => {
    const response = await axiosInstance.get<ApiResponse<CategoryDto>>(`/api/categories/${id}`);
    return response.data;
  },

  createCategory: async (data: CreateCategoryDto): Promise<ApiResponse<CategoryDto>> => {
    const response = await axiosInstance.post<ApiResponse<CategoryDto>>('/api/categories', data);
    return response.data;
  },

  updateCategory: async (id: number, data: UpdateCategoryDto): Promise<ApiResponse<CategoryDto>> => {
    const response = await axiosInstance.put<ApiResponse<CategoryDto>>(`/api/categories/${id}`, data);
    return response.data;
  },

  deleteCategory: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await axiosInstance.delete<ApiResponse<boolean>>(`/api/categories/${id}`);
    return response.data;
  },
};

