import { CacheProvider } from '@emotion/react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import createEmotionCache from '../utils/createEmotionCache';
import theme from '../theme';
import PrivateRoute from '../components/admin/PrivateRoute';
import '../styles/globals.css';

// Client-side cache, shared for the whole session of the user in the browser.
const clientSideEmotionCache = createEmotionCache();

function MyApp(props) {
  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props;
  const router = useRouter();
  const isAdminRoute = router.pathname.startsWith('/admin');

  // Suppression des marqueurs de focus MUI pour les interactions au clavier
  useEffect(() => {
    // Remove the server-side injected CSS.
    const jssStyles = document.querySelector('#jss-server-side');
    if (jssStyles) {
      jssStyles.parentElement.removeChild(jssStyles);
    }

    // Handle route changes
    const handleRouteChange = (url) => {
      // You can add analytics or other route change logic here
    };

    router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);

  // Si c'est la page de login admin, on ne met pas le PrivateRoute
  if (router.pathname === '/admin/login') {
    return (
      <CacheProvider value={emotionCache}>
        <Head>
          <title>Connexion Admin</title>
          <meta name="viewport" content="initial-scale=1, width=device-width" />
          <meta name="description" content="Connexion à l'administration" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Component {...pageProps} />
        </ThemeProvider>
      </CacheProvider>
    );
  }

  // Pour les autres pages admin, on utilise le PrivateRoute
  if (isAdminRoute) {
    return (
      <CacheProvider value={emotionCache}>
        <Head>
          <title>Tableau de bord Admin</title>
          <meta name="viewport" content="initial-scale=1, width=device-width" />
          <meta name="description" content="Tableau de bord d'administration" />
          <link rel="icon" href="/favicon.ico" />
        </Head>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <PrivateRoute>
            <Component {...pageProps} />
          </PrivateRoute>
        </ThemeProvider>
      </CacheProvider>
    );
  }

  // Pour les pages non-admin
  return (
    <CacheProvider value={emotionCache}>
      <Head>
        <title>Mon Application</title>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Component {...pageProps} />
      </ThemeProvider>
    </CacheProvider>
  );
}

MyApp.propTypes = {
  Component: PropTypes.elementType.isRequired,
  emotionCache: PropTypes.object,
  pageProps: PropTypes.object.isRequired,
};

// Suppression de getInitialProps pour éviter les avertissements
MyApp.getInitialProps = async (appContext) => {
  // Appel des getInitialProps des pages si elles en ont
  let pageProps = {};
  if (appContext.Component.getInitialProps) {
    pageProps = await appContext.Component.getInitialProps(appContext.ctx);
  }
  return { pageProps };
};

export default MyApp;
