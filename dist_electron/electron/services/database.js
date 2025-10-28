"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const electron_1 = require("electron");
const sqlite3 = __importStar(require("sqlite3"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
class DatabaseService {
    constructor() {
        // Get the user data path for the application
        const userDataPath = electron_1.app.getPath('userData');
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
            if (err)
                console.error('Error setting WAL mode:', err);
        });
        // Create tables if they don't exist
        this.initializeTables();
    }
    async backup(backupPath) {
        // Close any open connections to ensure all data is written
        await this.close();
        // Copy the database file
        await fs.promises.copyFile(this.dbPath, backupPath);
        // Reopen the database
        this.db = new sqlite3.Database(this.dbPath);
        this.db.run('PRAGMA journal_mode = WAL', [], (err) => {
            if (err)
                console.error('Error setting WAL mode:', err);
        });
    }
    async closeDatabase() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            }
            else {
                resolve();
            }
        });
    }
    async initializeTables() {
        const runQuery = (sql) => {
            return new Promise((resolve, reject) => {
                this.db.run(sql, [], (err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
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
    static getInstance() {
        if (!DatabaseService.instance) {
            DatabaseService.instance = new DatabaseService();
        }
        return DatabaseService.instance;
    }
    async executeQuery(sql, params = []) {
        return new Promise((resolve, reject) => {
            if (sql.trim().toLowerCase().startsWith('select')) {
                this.db.all(sql, params, (err, rows) => {
                    if (err) {
                        console.error('Database query error:', err);
                        reject(err);
                    }
                    else {
                        resolve(rows);
                    }
                });
            }
            else {
                this.db.run(sql, params, function (err) {
                    if (err) {
                        console.error('Database query error:', err);
                        reject(err);
                    }
                    else {
                        resolve({ lastID: this.lastID, changes: this.changes });
                    }
                });
            }
        });
    }
    getDb() {
        return this.db;
    }
    async createBackup(backupPath) {
        try {
            // Close the database to ensure all data is written
            await this.close();
            // Create backup
            await fs.promises.copyFile(this.dbPath, backupPath);
            // Reopen the database
            this.db = new sqlite3.Database(this.dbPath);
            this.db.run('PRAGMA journal_mode = WAL', [], (err) => {
                if (err)
                    console.error('Error setting WAL mode:', err);
            });
            return true;
        }
        catch (error) {
            if (error instanceof Error) {
                console.error('Backup creation failed:', error.message);
            }
            return false;
        }
    }
    close() {
        return new Promise((resolve, reject) => {
            if (this.db) {
                this.db.close((err) => {
                    if (err)
                        reject(err);
                    else
                        resolve();
                });
            }
            else {
                resolve();
            }
        });
    }
}
exports.DatabaseService = DatabaseService;
