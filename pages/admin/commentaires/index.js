import { useEffect, useState } from 'react';

export default function CommentairesAdmin() {
  const [commentaires, setCommentaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/admin/commentaires')
      .then((res) => res.json())
      .then((data) => {
        setCommentaires(data.commentaires || []);
        setLoading(false);
      })
      .catch((err) => {
        setError('Erreur lors du chargement des commentaires');
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Chargement...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div style={{ padding: 24 }}>
      <h1>Commentaires reçus</h1>
      {commentaires.length === 0 ? (
        <p>Aucun commentaire reçu.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Commentaire</th>
              <th>Date</th>
              <th>Statut</th>
            </tr>
          </thead>
          <tbody>
            {commentaires.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.nom_client}</td>
                <td>{c.email_client}</td>
                <td>{c.texte_commentaire}</td>
                <td>{c.date_commentaire}</td>
                <td>{c.statut}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
} 