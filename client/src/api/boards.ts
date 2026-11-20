import type { Board, BoardWithDetails } from '../types';
import type { CreateBoardInput, UpdateBoardInput } from './transportTypes';
import { apiJson, apiVoid, type OkBody } from './shared';

export function fetchBoards(workflowId: string): Promise<Board[]> {
  return apiJson<OkBody<'listBoards'>>(`/boards?workflowId=${workflowId}`, undefined, 'Failed to fetch boards');
}

export function fetchBoard(id: string): Promise<BoardWithDetails> {
  return apiJson<OkBody<'getBoard'>>(`/boards/${id}`, undefined, 'Failed to fetch board');
}

export function createBoard(data: CreateBoardInput): Promise<Board> {
  return apiJson<OkBody<'createBoard', 201>>('/boards', { method: 'POST', body: data }, 'Failed to create board');
}

export function updateBoard(id: string, data: UpdateBoardInput): Promise<Board> {
  return apiJson<OkBody<'updateBoard'>>(`/boards/${id}`, { method: 'PUT', body: data }, 'Failed to update board');
}

export function deleteBoard(id: string): Promise<void> {
  return apiVoid(`/boards/${id}`, { method: 'DELETE' }, 'Failed to delete board');
}
