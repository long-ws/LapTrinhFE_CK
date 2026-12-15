import { Toaster } from 'react-hot-toast';
import AppRoutes from './app/routes/AppRoutes';

function App() {
  return (
    <>
      <AppRoutes />
      <Toaster
        position="top-center"
        toastOptions={{ duration: 3000 }}
        containerStyle={{ top: 70 }}
      />
    </>
  );
}

export default App;
