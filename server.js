const express = require('express');
const cors = require('cors');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const playlistRoutes = require('./routes/playlistRoutes');
const songRoutes = require('./routes/songRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS untuk izinkan cookie
app.use(cors({
  origin: 'http://localhost:5000', // Ganti dengan origin frontend-mu, atau true untuk dev
  credentials: true // ← sangat penting!
}));

app.use(cookieParser());
app.use(express.json());

// Session setup (disimpan di memori — hanya untuk development!)
app.use(session({
  secret: process.env.SESSION_SECRET || 'your_strong_session_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // true jika pakai HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 jam
  }
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/playlists', playlistRoutes);
app.use('/api/songs', songRoutes);

app.get('/', (req, res) => {
  res.json({ message: '🎵 Playlist API is running with session auth!' });
});

// Hapus playlist
app.delete('/api/playlists/:playlistId', (req, res) => {
  const { playlistId } = req.params;
  const playlistIndex = playlists.findIndex(p => p.id == playlistId && p.userId === 1);
  if (playlistIndex === -1) {
    return res.status(404).json({ message: 'Playlist tidak ditemukan' });
  }
  playlists.splice(playlistIndex, 1);
  res.json({ message: 'Playlist dihapus' });
});

// Hapus lagu dari playlist
app.delete('/api/playlists/:playlistId/songs/:songId', (req, res) => {
  const { playlistId, songId } = req.params;
  const playlist = playlists.find(p => p.id == playlistId && p.userId === 1);
  if (!playlist) {
    return res.status(404).json({ message: 'Playlist tidak ditemukan' });
  }
  playlist.songs = playlist.songs.filter(id => id != songId);
  res.json({ message: 'Lagu dihapus dari playlist' });
});

// Update urutan lagu di playlist (drag & drop)
app.put('/api/playlists/:playlistId/order', (req, res) => {
  const { playlistId } = req.params;
  const { songIds } = req.body; // array urutan baru

  const playlist = playlists.find(p => p.id == playlistId && p.userId === 1);
  if (!playlist) {
    return res.status(404).json({ message: 'Playlist tidak ditemukan' });
  }

  // Validasi: pastikan semua songIds ada di playlist lama
  const valid = songIds.every(id => playlist.songs.includes(parseInt(id)));
  if (!valid) {
    return res.status(400).json({ message: 'Data tidak valid' });
  }

  playlist.songs = songIds.map(id => parseInt(id));
  res.json({ message: 'Urutan diperbarui', songs: playlist.songs });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// ... (bagian atas tetap sama)

// Buat playlist baru
app.post('/api/playlists', (req, res) => {
  const { name } = req.body;
  const newPlaylist = {
    id: playlists.length + 1,
    name,
    userId: 1,
    songs: []
  };
  playlists.push(newPlaylist);
  res.status(201).json(newPlaylist);
});

// Tambah lagu ke playlist
app.post('/api/playlists/:playlistId/songs', (req, res) => {
  const { playlistId } = req;
  const { songId } = req.body;
  const playlist = playlists.find(p => p.id == playlistId && p.userId === 1);
  if (!playlist) {
    return res.status(404).json({ message: 'Playlist tidak ditemukan' });
  }
  if (!playlist.songs.includes(songId)) {
    playlist.songs.push(songId);
  }
  res.json({ message: 'Lagu ditambahkan' });
});

