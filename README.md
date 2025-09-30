# Absensi QR - Backend

## Quick start

1. Copy `.env.example` to `.env` and fill values (MongoDB URI, Twilio credentials).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run server:
   ```bash
   npm start
   ```
4. API endpoints:
   - POST /api/siswa  -> add siswa { nis, nama, kelas, nama_orangtua, wa_orangtua }
   - POST /api/absensi -> record attendance { payload: 'NIS', status: 'HADIR' }
   - GET /api/siswa
   - GET /api/absensi

## Notes
- For WhatsApp, use Twilio WhatsApp sandbox or Twilio WhatsApp product. Set TWILIO_* vars in .env.
- When using Twilio sandbox, you must register the sandbox number with your phone during testing.
