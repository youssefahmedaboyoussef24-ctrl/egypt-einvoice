import { app } from 'electron';
import * as sqlite3 from 'sqlite3';
import * as path from 'path';
import * as fs from 'fs';
import { promisify } from 'util';

export class DatabaseService {
  private static instance: DatabaseService;
  private db: sqlite3.Database;
  private dbPath: string;

  private constructor() {
    // Get the user data path for the application
    const userDataPath = app.getPath('userData');
    this.dbPath = path.join(userDataPath, 'database.sqlite');
    
    // Ensure the directory exists
    const dir = path.dirname(this.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    // Initialize database
    this.db = new sqlite3.Database(this.dbPath);
    
    // Enable WAL mode
    this.db.run('PRAGMA journal_mode = WAL', [], (err) => {
      if (err) console.error('Error setting WAL mode:', err);
    });
    
    // Create tables if they don't exist
    this.initializeTables();
  }

  public async backup(backupPath: string): Promise<void> {
    // Close any open connections to ensure all data is written
    await this.close();

    // Copy the database file
    await fs.promises.copyFile(this.dbPath, backupPath);

    // Reopen the database
    this.db = new sqlite3.Database(this.dbPath);
    this.db.run('PRAGMA journal_mode = WAL', [], (err) => {
      if (err) console.error('Error setting WAL mode:', err);
    });
  }

  private async closeDatabase(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err: Error | null) => {
          if (err) reject(err);
          else resolve();
        });
      } else {
        resolve();
      }
    });
  }

  private async initializeTables() {
    const runQuery = (sql: string) => {
      return new Promise<void>((resolve, reject) => {
        this.db.run(sql, [], (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    };

    // Companies table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS companies (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        tax_number TEXT UNIQUE NOT NULL,
        address TEXT,
        phone TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Invoices table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS invoices (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        company_id INTEGER,
        invoice_number TEXT UNIQUE NOT NULL,
        issue_date DATE NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'draft',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies (id)
      )
    `);

    // Products table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        code TEXT UNIQUE,
        unit_price REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Invoice items table
    await runQuery(`
      CREATE TABLE IF NOT EXISTS invoice_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        invoice_id INTEGER,
        product_id INTEGER,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        total_price REAL NOT NULL,
        FOREIGN KEY (invoice_id) REFERENCES invoices (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
      )
    `);
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  public async executeQuery(sql: string, params: any[] = []): Promise<any> {
    return new Promise((resolve, reject) => {
      if (sql.trim().toLowerCase().startsWith('select')) {
        this.db.all(sql, params, (err: Error | null, rows: any[]) => {
          if (err) {
            console.error('Database query error:', err);
            reject(err);
          } else {
            resolve(rows);
          }
        });
      } else {
        this.db.run(sql, params, function(this: sqlite3.RunResult, err: Error | null) {
          if (err) {
            console.error('Database query error:', err);
            reject(err);
          } else {
            resolve({ lastID: this.lastID, changes: this.changes });
          }
        });
      }
    });
  }

  public getDb() {
    return this.db;
  }

  public async createBackup(backupPath: string): Promise<boolean> {
    try {
      // Close the database to ensure all data is written
      await this.close();

      // Create backup
      await fs.promises.copyFile(this.dbPath, backupPath);

      // Reopen the database
      this.db = new sqlite3.Database(this.dbPath);
      this.db.run('PRAGMA journal_mode = WAL', [], (err) => {
        if (err) console.error('Error setting WAL mode:', err);
      });

      return true;
    } catch (error) {
      if (error instanceof Error) {
        console.error('Backup creation failed:', error.message);
      }
      return false;
    }
  }

  public close(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.db) {
        this.db.close((err: Error | null) => {
          if (err) reject(err);
          else resolve();
        });
      } else {
        resolve();
      }
    });
  }
}