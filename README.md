# Astra Transport Fleet Management System

A complete fleet management system with real-time data integration using Node.js backend and SQLite database.

## Features

- **Real-time Dashboard**: Live statistics for trucks, trailers, companies, and expiring items
- **Fleet Management**: Complete truck and trailer tracking with add/edit functionality
- **Company Management**: Member company profiles and statistics
- **Driver Management**: Driver records and license tracking
- **Trip Management**: Route and trip tracking
- **File Upload System**: Drag-and-drop file upload for documents (PDF, JPG, PNG up to 10MB)
- **Dynamic Forms**: Smart forms that adapt based on record type
- **Modern UI**: Dark theme with responsive design
- **Real-time Updates**: Auto-refresh every 30 seconds

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Node.js, Express.js
- **Database**: SQLite3 (lightweight, file-based)
- **Styling**: Custom CSS with CSS variables
- **Icons**: Inline SVG icons

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```
   
   For development with auto-restart:
   ```bash
   npm run dev
   ```

3. **Access the Application**
   - Open your browser and navigate to: `http://localhost:3000`
   - The API endpoints are available at: `http://localhost:3000/api`

## Database

The system uses SQLite for data storage. The database file (`fleet.db`) is automatically created in the `database/` directory when you first start the server.

### Database Schema

- **companies**: Member company information
- **trucks**: Truck fleet details
- **trailers**: Trailer fleet details  
- **drivers**: Driver information and licenses
- **trips**: Trip and route records

### Sample Data

The system automatically populates with sample data on first run:
- 3 sample companies
- 5 trucks with various makes and models
- 4 trailers of different types
- 4 drivers with license information

## Usage

### Adding New Records

1. **Click "Add" buttons** on any page (Trucks, Trailers, Companies, etc.)
2. **Select Record Type** from the dropdown (Truck, Trailer, Company, Employee)
3. **Fill in the form fields** - forms dynamically update based on record type
4. **Upload documents** (optional):
   - Drag and drop files onto the upload zone
   - Click to browse and select files
   - Supported formats: PDF, JPG, PNG (max 10MB)
5. **Click "Save Record"** to add to the database

### File Upload Features

- **Drag & Drop**: Simply drag files onto the upload zone
- **Click to Browse**: Click the upload area to select files
- **File Validation**: Automatic validation for file type and size
- **Visual Feedback**: Upload zone changes color during drag operations
- **File Preview**: Shows uploaded filename and size

### Real-time Updates

- Dashboard statistics update automatically every 30 seconds
- Form submissions immediately refresh relevant data
- All pages show live data from the database

## API Endpoints

### Dashboard Statistics
- `GET /api/dashboard/stats` - Returns dashboard statistics

### File Upload
- `POST /api/upload` - Upload files (PDF, JPG, PNG, max 10MB)

### Fleet Management
- `GET /api/trucks` - Get all trucks with company info
- `POST /api/trucks` - Add new truck
- `GET /api/trailers` - Get all trailers with company info
- `POST /api/trailers` - Add new trailer

### Company Management
- `GET /api/companies` - Get all companies with fleet counts
- `POST /api/companies` - Add new company

### Driver Management
- `GET /api/drivers` - Get all drivers with company info
- `POST /api/drivers` - Add new driver

### Trip Management
- `GET /api/trips` - Get all trips with detailed info

## Real-time Features

- **Auto-refresh**: Data automatically refreshes every 30 seconds
- **Live Statistics**: Dashboard shows current fleet status
- **Dynamic Updates**: All pages load real data from the database

## Project Structure

```
├── index.html              # Main frontend application
├── server.js               # Node.js backend server
├── package.json            # Node.js dependencies
├── .env                   # Environment variables
├── database/
│   └── fleet.db          # SQLite database file
└── README.md             # This file
```

## Development

### Adding New Features

1. **Backend**: Add new API endpoints in `server.js`
2. **Frontend**: Update JavaScript functions in `index.html`
3. **Database**: Modify database schema in the `initializeDatabase()` function

### Database Reset

To reset the database and start fresh:
1. Stop the server
2. Delete the `database/fleet.db` file
3. Restart the server (it will recreate with fresh sample data)

## Configuration

Environment variables can be set in the `.env` file:
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (development/production)

## Browser Support

The application supports all modern browsers:
- Chrome/Chromium
- Firefox
- Safari
- Edge

## Security Notes

- CORS is enabled for development
- Input validation should be added for production
- Database uses parameterized queries to prevent SQL injection
- Static file serving is limited to the project directory

## License

MIT License - Feel free to use and modify for your own fleet management needs.
