import fs from 'fs';
import path from 'path';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Méthode non autorisée' });
  }

  const formidable = (await import('formidable')).default;
  const form = new formidable.IncomingForm({
    multiples: false,
    uploadDir: path.join(process.cwd(), 'pfe-imset-main/public'),
    keepExtensions: true,
    maxFileSize: 5 * 1024 * 1024, // 5MB
  });

  form.parse(req, (err, fields, files) => {
    if (err) {
      return res.status(500).json({ error: 'Erreur lors de l\'upload', details: err.message });
    }
    const file = files.file;
    if (!file) {
      return res.status(400).json({ error: 'Aucun fichier reçu' });
    }
    // Nom du fichier public
    const fileName = path.basename(file.filepath);
    const publicUrl = `/` + fileName;
    return res.status(200).json({ url: publicUrl });
  });
} 