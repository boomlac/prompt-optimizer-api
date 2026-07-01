import { dbService } from "../data/dbService";
import { HttpError } from "../lib/httpError";
import type { IQueryRequest, IQueryResponse } from "../models/db.types";

const readOnlyPattern = /^\s*select\s+/i;
const selectByIdPattern = /^\s*select\s+\*\s+from\s+([a-zA-Z_][\w]*)\s+where\s+id\s*=\s*\$1\s*;?\s*$/i;
const selectAllPattern = /^\s*select\s+\*\s+from\s+([a-zA-Z_][\w]*)\s*;?\s*$/i;

export async function runReadOnlyQuery(input: IQueryRequest): Promise<IQueryResponse> {
  if (!readOnlyPattern.test(input.sql)) {
    throw new HttpError(403, "DB_WRITE_FORBIDDEN", "Only read-only queries are allowed");
  }

  const byIdMatch = input.sql.match(selectByIdPattern);
  if (byIdMatch) {
    const collection = byIdMatch[1];
    const id = input.params[0];

    if (typeof id !== "string" || id.length === 0) {
      throw new HttpError(400, "INVALID_QUERY_PARAMS", "Expected id parameter as first query param");
    }

    const row = await dbService.getById(collection, id);
    const rows = row ? [row] : [];
    return {
      rowCount: rows.length,
      rows
    };
  }

  const selectAllMatch = input.sql.match(selectAllPattern);
  if (selectAllMatch) {
    const collection = selectAllMatch[1];
    const rows = await dbService.list(collection);
    return {
      rowCount: rows.length,
      rows
    };
  }

  throw new HttpError(
    400,
    "UNSUPPORTED_READ_QUERY",
    "Only SELECT * FROM <collection> or SELECT * FROM <collection> WHERE id = $1 are supported"
  );
}

export async function getDbHealth(): Promise<{ status: "ok" }> {
  return { status: "ok" };
}
