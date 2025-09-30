require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/absensi_db';
mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err.message));

// Models
const Siswa = mongoose.model('Siswa', new mongoose.Schema({
  nis: { type: String, unique: true },
  nama: String,
  kelas: String,
  nama_orangtua: String,
  wa_orangtua: String,
  qr_payload: String,
}));

const Absensi = mongoose.model('Absensi', new mongoose.Schema({
  siswa: { type: mongoose.Schema.Types.ObjectId, ref: 'Siswa' },
  tanggal: { type: Date, default: Date.now },
  status: { type: String, enum: ['HADIR','TERLAMBAT','IZIN','SAKIT','ALFA'], default: 'HADIR' },
  keterangan: String
}));

// Simple route to add siswa (for admin)
app.post('/api/siswa', async (req, res) => {
  try {
    const { nis, nama, kelas, nama_orangtua, wa_orangtua } = req.body;
    const s = new Siswa({ nis, nama, kelas, nama_orangtua, wa_orangtua, qr_payload: nis });
    await s.save();
    res.json({ ok:true, siswa: s });
  } catch(err) {
    console.error(err);
    res.status(500).json({ ok:false, error: err.message });
  }
});

// Route to scan/record attendance: frontend sends { payload: 'NIS', status: 'HADIR' }
const { kirimWA } = require('./utils/wa');
app.post('/api/absensi', async (req, res) => {
  try {
    const { payload, status } = req.body;
    const siswa = await Siswa.findOne({ nis: payload });
    if (!siswa) return res.status(404).json({ ok:false, message:'Siswa tidak ditemukan' });
    const a = new Absensi({ siswa: siswa._id, status: status || 'HADIR' });
    await a.save();

    // send WA (non-blocking)
    const pesan = `Assalamu'alaikum Bapak/Ibu ${siswa.nama_orangtua || ''}\nPutra/Putri Anda ${siswa.nama} tercatat ${a.status} pada ${new Date().toLocaleString('id-ID')}`;
    kirimWA(siswa.wa_orangtua, pesan).catch(err => console.error('WA error', err.message));

    res.json({ ok:true, absensi: a });
  } catch(err) {
    console.error(err);
    res.status(500).json({ ok:false, error: err.message });
  }
});

// Simple listing endpoints
app.get('/api/siswa', async (req, res) => {
  const list = await Siswa.find().lean();
  res.json({ ok:true, data: list });
});

app.get('/api/absensi', async (req, res) => {
  const list = await Absensi.find().populate('siswa').sort({ tanggal:-1 }).limit(200).lean();
  res.json({ ok:true, data: list });
});

app.listen(port, () => console.log('Server listening on port', port));
