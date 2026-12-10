// Configuració de Google per a l'app dels Pastorets (projecte de Google Cloud "Pastorets de Ribes").
// Aquests valors van al navegador i no són secrets: l'ID de client només identifica l'app,
// i la clau d'API està limitada a la web de l'app (i a localhost:8090) i a la Google Picker API.
window.GOOGLE_CONFIG = {
  clientId: '81233430713-3s5ldj5cskd3bhf52s1lrg4domn85mfu.apps.googleusercontent.com',
  numeroProjecte: '81233430713',
  clauApi: 'AIzaSyAAye7rPlgAoFaqG9TX5NsgHD5z3ODyfnA', // clau "Selector de fulls"
  abast: 'https://www.googleapis.com/auth/drive.file',
};
