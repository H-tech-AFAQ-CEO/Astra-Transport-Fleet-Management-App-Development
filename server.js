const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'database', 'fleet.db');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, and PNG are allowed.'), false);
    }
  }
});

// Database connection
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  // Companies table
  db.run(`CREATE TABLE IF NOT EXISTS companies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact_person TEXT,
    email TEXT,
    phone TEXT,
    address TEXT,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active'
  )`);

  // Trucks table
  db.run(`CREATE TABLE IF NOT EXISTS trucks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER,
    license_plate TEXT NOT NULL UNIQUE,
    make TEXT,
    model TEXT,
    year INTEGER,
    status TEXT DEFAULT 'active',
    location TEXT,
    last_maintenance DATE,
    next_maintenance DATE,
    insurance_expiry DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies (id)
  )`);

  // Trailers table
  db.run(`CREATE TABLE IF NOT EXISTS trailers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER,
    license_plate TEXT NOT NULL UNIQUE,
    type TEXT,
    capacity REAL,
    status TEXT DEFAULT 'active',
    location TEXT,
    last_inspection DATE,
    next_inspection DATE,
    insurance_expiry DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies (id)
  )`);

  // Drivers table
  db.run(`CREATE TABLE IF NOT EXISTS drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company_id INTEGER,
    name TEXT NOT NULL,
    license_number TEXT UNIQUE,
    phone TEXT,
    email TEXT,
    license_expiry DATE,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies (id)
  )`);

  // Trips table
  db.run(`CREATE TABLE IF NOT EXISTS trips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    truck_id INTEGER,
    trailer_id INTEGER,
    driver_id INTEGER,
    origin TEXT,
    destination TEXT,
    start_date DATETIME,
    end_date DATETIME,
    status TEXT DEFAULT 'planned',
    distance REAL,
    fuel_cost REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (truck_id) REFERENCES trucks (id),
    FOREIGN KEY (trailer_id) REFERENCES trailers (id),
    FOREIGN KEY (driver_id) REFERENCES drivers (id)
  )`);

  // Insert sample data if tables are empty
  insertSampleData();
}

// Insert sample data
function insertSampleData() {
  // Check if companies table is empty
  db.get("SELECT COUNT(*) as count FROM companies", (err, row) => {
    if (err || row.count > 0) return;

    // Insert sample companies
    const companies = [
      ['Swift Logistics', 'John Smith', 'john@swiftlog.com', '555-0101', '123 Main St, City, State'],
      ['Haul Masters', 'Sarah Johnson', 'sarah@haulmasters.com', '555-0102', '456 Oak Ave, City, State'],
      ['Freight Warriors', 'Mike Davis', 'mike@freightwarriors.com', '555-0103', '789 Pine Rd, City, State']
    ];

    const companyStmt = db.prepare("INSERT INTO companies (name, contact_person, email, phone, address) VALUES (?, ?, ?, ?, ?)");
    companies.forEach(company => companyStmt.run(company));
    companyStmt.finalize();

    // Insert sample trucks after companies are added
    setTimeout(() => {
      const trucks = [
        [1, 'TRK-001', 'Volvo', 'VNL 860', 2022, 'active', 'Warehouse A', '2024-01-15', '2024-07-15', '2024-12-31'],
        [1, 'TRK-002', 'Freightliner', 'Cascadia', 2021, 'active', 'Route 66', '2024-02-01', '2024-08-01', '2024-11-30'],
        [2, 'TRK-003', 'Kenworth', 'T680', 2023, 'maintenance', 'Depot B', '2024-01-20', '2024-07-20', '2025-01-15'],
        [2, 'TRK-004', 'Peterbilt', '579', 2020, 'active', 'Highway 101', '2023-12-01', '2024-06-01', '2024-10-31'],
        [3, 'TRK-005', 'Mack', 'Anthem', 2022, 'active', 'Port Terminal', '2024-01-10', '2024-07-10', '2024-12-15']
      ];

      const truckStmt = db.prepare("INSERT INTO trucks (company_id, license_plate, make, model, year, status, location, last_maintenance, next_maintenance, insurance_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
      trucks.forEach(truck => truckStmt.run(truck));
      truckStmt.finalize();

      // Insert sample trailers
      const trailers = [
        [1, 'TRL-001', 'Dry Van', 53000, 'active', 'Warehouse A', '2024-01-15', '2024-07-15', '2024-12-31'],
        [1, 'TRL-002', 'Refrigerated', 45000, 'active', 'Route 66', '2024-02-01', '2024-08-01', '2024-11-30'],
        [2, 'TRL-003', 'Flatbed', 48000, 'active', 'Depot B', '2024-01-20', '2024-07-20', '2025-01-15'],
        [3, 'TRL-004', 'Tanker', 40000, 'maintenance', 'Port Terminal', '2023-12-01', '2024-06-01', '2024-10-31']
      ];

      const trailerStmt = db.prepare("INSERT INTO trailers (company_id, license_plate, type, capacity, status, location, last_inspection, next_inspection, insurance_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      trailers.forEach(trailer => trailerStmt.run(trailer));
      trailerStmt.finalize();

      // Insert sample drivers
      const drivers = [
        [1, 'Robert Wilson', 'DL-001', '555-0201', 'robert@email.com', '2025-06-30', 'active'],
        [1, 'James Brown', 'DL-002', '555-0202', 'james@email.com', '2024-12-31', 'active'],
        [2, 'Michael Taylor', 'DL-003', '555-0203', 'michael@email.com', '2025-03-31', 'active'],
        [3, 'David Anderson', 'DL-004', '555-0204', 'david@email.com', '2024-09-30', 'on_leave']
      ];

      const driverStmt = db.prepare("INSERT INTO drivers (company_id, name, license_number, phone, email, license_expiry, status) VALUES (?, ?, ?, ?, ?, ?, ?)");
      drivers.forEach(driver => driverStmt.run(driver));
      driverStmt.finalize();
    }, 1000);
  });
}

// API Routes

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }
  
  res.json({
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
    path: req.file.path
  });
});

// Dashboard statistics
app.get('/api/dashboard/stats', (req, res) => {
  const queries = {
    activeTrucks: "SELECT COUNT(*) as count FROM trucks WHERE status = 'active'",
    activeTrailers: "SELECT COUNT(*) as count FROM trailers WHERE status = 'active'",
    expiringSoon: `
      SELECT COUNT(*) as count FROM (
        SELECT insurance_expiry FROM trucks 
        WHERE insurance_expiry BETWEEN date('now') AND date('now', '+30 days')
        UNION
        SELECT insurance_expiry as insurance_expiry FROM trailers 
        WHERE insurance_expiry BETWEEN date('now') AND date('now', '+30 days')
        UNION
        SELECT license_expiry FROM drivers 
        WHERE license_expiry BETWEEN date('now') AND date('now', '+30 days')
      )
    `,
    memberCompanies: "SELECT COUNT(*) as count FROM companies WHERE status = 'active'",
    trucksThisMonth: `
      SELECT COUNT(*) as count FROM trucks 
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `,
    trailersThisMonth: `
      SELECT COUNT(*) as count FROM trailers 
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `
  };

  const stats = {};
  let completed = 0;
  const totalQueries = Object.keys(queries).length;

  Object.entries(queries).forEach(([key, query]) => {
    db.get(query, (err, row) => {
      if (err) {
        console.error(`Error in ${key} query:`, err);
        stats[key] = 0;
      } else {
        stats[key] = row.count;
      }
      
      completed++;
      if (completed === totalQueries) {
        res.json({
          activeTrucks: stats.activeTrucks,
          activeTrailers: stats.activeTrailers,
          expiringSoon: stats.expiringSoon,
          memberCompanies: stats.memberCompanies,
          trucksChange: stats.trucksThisMonth,
          trailersChange: stats.trailersThisMonth
        });
      }
    });
  });
});

// Get all trucks with company info
app.get('/api/trucks', (req, res) => {
  const query = `
    SELECT t.*, c.name as company_name 
    FROM trucks t 
    LEFT JOIN companies c ON t.company_id = c.id 
    ORDER BY t.created_at DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get all trailers with company info
app.get('/api/trailers', (req, res) => {
  const query = `
    SELECT t.*, c.name as company_name 
    FROM trailers t 
    LEFT JOIN companies c ON t.company_id = c.id 
    ORDER BY t.created_at DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get all companies
app.get('/api/companies', (req, res) => {
  const query = `
    SELECT c.*, 
           COUNT(DISTINCT t.id) as truck_count,
           COUNT(DISTINCT tr.id) as trailer_count
    FROM companies c
    LEFT JOIN trucks t ON c.id = t.company_id
    LEFT JOIN trailers tr ON c.id = tr.company_id
    GROUP BY c.id
    ORDER BY c.name
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get all drivers with company info
app.get('/api/drivers', (req, res) => {
  const query = `
    SELECT d.*, c.name as company_name 
    FROM drivers d 
    LEFT JOIN companies c ON d.company_id = c.id 
    ORDER BY d.created_at DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Get all trips with details
app.get('/api/trips', (req, res) => {
  const query = `
    SELECT tr.*, 
           t.license_plate as truck_plate,
           tl.license_plate as trailer_plate,
           d.name as driver_name,
           c.name as company_name
    FROM trips tr
    LEFT JOIN trucks t ON tr.truck_id = t.id
    LEFT JOIN trailers tl ON tr.trailer_id = tl.id
    LEFT JOIN drivers d ON tr.driver_id = d.id
    LEFT JOIN companies c ON t.company_id = c.id
    ORDER BY tr.created_at DESC
  `;
  
  db.all(query, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Add new truck
app.post('/api/trucks', (req, res) => {
  const { company_id, license_plate, make, model, year, location } = req.body;
  
  const query = `
    INSERT INTO trucks (company_id, license_plate, make, model, year, location)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [company_id, license_plate, make, model, year, location], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Truck added successfully' });
  });
});

// Add new trailer
app.post('/api/trailers', (req, res) => {
  const { company_id, license_plate, type, capacity, location } = req.body;
  
  const query = `
    INSERT INTO trailers (company_id, license_plate, type, capacity, location)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  db.run(query, [company_id, license_plate, type, capacity, location], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Trailer added successfully' });
  });
});

// Add new company
app.post('/api/companies', (req, res) => {
  const { name, contact_person, email, phone, address } = req.body;
  
  const query = `
    INSERT INTO companies (name, contact_person, email, phone, address)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  db.run(query, [name, contact_person, email, phone, address], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Company added successfully' });
  });
});

// Add new driver
app.post('/api/drivers', (req, res) => {
  const { company_id, name, license_number, phone, email, license_expiry } = req.body;
  
  const query = `
    INSERT INTO drivers (company_id, name, license_number, phone, email, license_expiry)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [company_id, name, license_number, phone, email, license_expiry], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ id: this.lastID, message: 'Driver added successfully' });
  });
});

// Serve the main HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Astra Transport server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed');
    }
    process.exit(0);
  });
});
