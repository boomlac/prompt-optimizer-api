export interface IQueryRequest {
  sql: string;
  params: readonly unknown[];
}

export interface IQueryResponse {
  rowCount: number;
  rows: unknown[];
}
