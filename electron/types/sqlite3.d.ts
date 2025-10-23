declare module 'sqlite3' {
  export interface RunResult {
    lastID: number;
    changes: number;
  }

  export interface Database {
    run(sql: string, params: any[], callback: (err: Error | null) => void): void;
    all(sql: string, params: any[], callback: (err: Error | null, rows: any[]) => void): void;
    close(callback?: (err: Error | null) => void): void;
  }

  export class Database {
    constructor(filename: string);
  }
}