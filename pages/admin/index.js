import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import AdminLayout from '../../components/admin/AdminLayout';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Button,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  People as PeopleIcon,
  Restaurant as RestaurantIcon,
  Category as CategoryIcon,
  Comment as CommentIcon
} from '@mui/icons-material';

export default function AdminDashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const router = useRouter();
  const [stats, setStats] = useState({
    users: 0,
    recipes: 0,
    programs: 0,
    activities: 0
  });

  // Simuler le chargement des statistiques
  useEffect(() => {
    // Ici, vous devriez faire un appel API pour récupérer les vraies statistiques
    const fetchStats = async () => {
      // Simuler un appel API
      setTimeout(() => {
        setStats({
          users: 1245,
          recipes: 89,
          programs: 24,
          activities: 156
        });
      }, 500);
    };

    fetchStats();
  }, []);

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <div>
            <Typography color="textSecondary" variant="subtitle2" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4">{value}</Typography>
          </div>
          <Box
            bgcolor={`${color}.light`}
            color={`${color}.contrastText`}
            p={2}
            borderRadius="50%"
          >
            <Icon />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <Head>
        <title>Tableau de bord - Admin</title>
      </Head>
      
      <Box p={isMobile ? 1 : 3}>
        <Typography variant="h4" gutterBottom>
          Tableau de bord
        </Typography>
        
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard 
              title="Utilisateurs" 
              value={stats.users} 
              icon={PeopleIcon} 
              color="primary" 
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard 
              title="Recettes" 
              value={stats.recipes} 
              icon={RestaurantIcon} 
              color="secondary" 
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard 
              title="Catégories" 
              value={stats.categories} 
              icon={CategoryIcon} 
              color="info" 
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <StatCard 
              title="Commentaires" 
              value={stats.comments} 
              icon={CommentIcon} 
              color="warning" 
            />
          </Grid>
        </Grid>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Vue d'ensemble
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {/* Ici vous pourriez ajouter un graphique avec une bibliothèque comme Chart.js ou Recharts */}
              <Box height={300} display="flex" alignItems="center" justifyContent="center">
                <Typography color="textSecondary">Graphique des statistiques</Typography>
              </Box>
            </Paper>
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Paper sx={{ p: 2, height: '100%' }}>
              <Typography variant="h6" gutterBottom>
                Actions rapides
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box display="flex" flexDirection="column" gap={2}>
                <Button 
                  variant="contained" 
                  color="primary"
                  onClick={() => router.push('/admin/users')}
                >
                  Gérer les utilisateurs
                </Button>
                <Button 
                  variant="contained" 
                  color="secondary"
                  onClick={() => router.push('/admin/recipes')}
                >
                  Gérer les recettes
                </Button>
                <Button 
                  variant="contained" 
                  color="success"
                  onClick={() => router.push('/admin/programs')}
                >
                  Gérer les programmes
                </Button>
                <Button 
                  variant="outlined" 
                  color="primary"
                  onClick={() => router.push('/admin/settings')}
                >
                  Paramètres
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </AdminLayout>
  );
}
